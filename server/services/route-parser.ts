import { RouteAnalysis } from "@shared/schema";

export class RubyRouteParser {
  static parseRoutesFile(content: string): RouteAnalysis[] {
    const routes: RouteAnalysis[] = [];
    const lines = content.split('\n');
    
    let currentNamespace = '';
    let namespaceStack: string[] = [];
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      // Skip comments and empty lines
      if (line.startsWith('#') || line === '') continue;
      
      // Handle namespace declarations
      if (line.includes('namespace') && line.includes('do')) {
        const namespaceMatch = line.match(/namespace\s+[:'"]?(\w+)[:'"]?\s+do/);
        if (namespaceMatch) {
          namespaceStack.push(namespaceMatch[1]);
          currentNamespace = namespaceStack.join('/');
        }
        continue;
      }
      
      // Handle scope declarations
      if (line.includes('scope') && line.includes('do')) {
        const scopeMatch = line.match(/scope\s+[:'"]?([^'"]+)[:'"]?\s+do/);
        if (scopeMatch) {
          namespaceStack.push(scopeMatch[1]);
          currentNamespace = namespaceStack.join('/');
        }
        continue;
      }
      
      // Handle end statements
      if (line === 'end' && namespaceStack.length > 0) {
        namespaceStack.pop();
        currentNamespace = namespaceStack.join('/');
        continue;
      }
      
      // Parse resource routes
      const resourceMatch = line.match(/resources\s+[:'"]?(\w+)[:'"]?(?:\s*,\s*(.+))?/);
      if (resourceMatch) {
        const resourceName = resourceMatch[1];
        const options = resourceMatch[2] || '';
        
        // Parse options for only/except
        const onlyMatch = options.match(/only:\s*\[([^\]]+)\]/);
        const exceptMatch = options.match(/except:\s*\[([^\]]+)\]/);
        
        let actions = ['index', 'show', 'new', 'create', 'edit', 'update', 'destroy'];
        
        if (onlyMatch) {
          actions = onlyMatch[1].split(',').map(a => a.trim().replace(/['"]/g, ''));
        } else if (exceptMatch) {
          const excluded = exceptMatch[1].split(',').map(a => a.trim().replace(/['"]/g, ''));
          actions = actions.filter(a => !excluded.includes(a));
        }
        
        // Generate routes for each action
        actions.forEach(action => {
          const route = this.generateResourceRoute(resourceName, action, currentNamespace);
          if (route) routes.push(route);
        });
        continue;
      }
      
      // Parse member routes
      const memberMatch = line.match(/(\w+)\s+[:'"]([^'"]+)[:'"](?:\s*,\s*on:\s*:member)?/);
      if (memberMatch && (line.includes('on: :member') || line.includes('member do'))) {
        const method = memberMatch[1];
        const path = memberMatch[2];
        
        routes.push({
          method: method.toUpperCase(),
          path: this.buildPath(currentNamespace, path),
          controller: this.extractController(currentNamespace, path),
          action: path.replace(/-/g, '_'),
          helper: `${path.replace(/-/g, '_')}_path`,
          type: 'member',
        });
        continue;
      }
      
      // Parse collection routes
      const collectionMatch = line.match(/(\w+)\s+[:'"]([^'"]+)[:'"](?:\s*,\s*on:\s*:collection)?/);
      if (collectionMatch && (line.includes('on: :collection') || line.includes('collection do'))) {
        const method = collectionMatch[1];
        const path = collectionMatch[2];
        
        routes.push({
          method: method.toUpperCase(),
          path: this.buildPath(currentNamespace, path),
          controller: this.extractController(currentNamespace, path),
          action: path.replace(/-/g, '_'),
          helper: `${path.replace(/-/g, '_')}_path`,
          type: 'collection',
        });
        continue;
      }
      
      // Parse custom routes
      const customRouteMatch = line.match(/(\w+)\s+[:'"]([^'"]+)[:'"](?:\s*,\s*to:\s*[:'"]([^'"]+)[:'"])?/);
      if (customRouteMatch) {
        const method = customRouteMatch[1];
        const path = customRouteMatch[2];
        const controller = customRouteMatch[3];
        
        if (['get', 'post', 'patch', 'put', 'delete'].includes(method)) {
          routes.push({
            method: method.toUpperCase(),
            path: this.buildPath(currentNamespace, path),
            controller: controller || this.extractController(currentNamespace, path),
            action: controller ? controller.split('#')[1] : 'index',
            helper: `${path.replace(/[\/:-]/g, '_')}_path`,
            type: 'custom',
          });
        }
        continue;
      }
      
      // Parse root route
      if (line.includes('root')) {
        const rootMatch = line.match(/root\s+[:'"]([^'"]+)[:'"](?:#(\w+))?/);
        if (rootMatch) {
          routes.push({
            method: 'GET',
            path: '/',
            controller: rootMatch[1],
            action: rootMatch[2] || 'index',
            helper: 'root_path',
            type: 'custom',
          });
        }
      }
    }
    
    return routes;
  }
  
  private static generateResourceRoute(resourceName: string, action: string, namespace: string): RouteAnalysis | null {
    const methodMap: Record<string, string> = {
      index: 'GET',
      show: 'GET',
      new: 'GET',
      create: 'POST',
      edit: 'GET',
      update: 'PATCH',
      destroy: 'DELETE',
    };
    
    const pathMap: Record<string, string> = {
      index: `/${resourceName}`,
      show: `/${resourceName}/:id`,
      new: `/${resourceName}/new`,
      create: `/${resourceName}`,
      edit: `/${resourceName}/:id/edit`,
      update: `/${resourceName}/:id`,
      destroy: `/${resourceName}/:id`,
    };
    
    const method = methodMap[action];
    const path = pathMap[action];
    
    if (!method || !path) return null;
    
    return {
      method,
      path: this.buildPath(namespace, path),
      controller: `${namespace ? namespace + '/' : ''}${resourceName}#${action}`,
      action,
      helper: `${action === 'index' ? resourceName : action + '_' + resourceName.slice(0, -1)}_path`,
      params: path.includes(':id') ? ['id'] : undefined,
      type: 'resource',
    };
  }
  
  private static buildPath(namespace: string, path: string): string {
    if (namespace) {
      return `/${namespace}${path.startsWith('/') ? path : '/' + path}`;
    }
    return path.startsWith('/') ? path : '/' + path;
  }
  
  private static extractController(namespace: string, path: string): string {
    const controllerName = path.split('/').pop() || 'home';
    return `${namespace ? namespace + '/' : ''}${controllerName}#index`;
  }
}

export function compareRoutes(projectARoutes: RouteAnalysis[], projectBRoutes: RouteAnalysis[], projectAName: string, projectBName: string) {
  const commonRoutes: RouteAnalysis[] = [];
  const projectAOnlyRoutes: RouteAnalysis[] = [];
  const projectBOnlyRoutes: RouteAnalysis[] = [];
  
  // Find common routes
  projectARoutes.forEach(projectARoute => {
    const matchingProjectBRoute = projectBRoutes.find(projectBRoute => 
      projectBRoute.method === projectARoute.method && 
      projectBRoute.path === projectARoute.path
    );
    
    if (matchingProjectBRoute) {
      commonRoutes.push(projectARoute);
    } else {
      projectAOnlyRoutes.push(projectARoute);
    }
  });
  
  // Find Project B-only routes
  projectBRoutes.forEach(projectBRoute => {
    const matchingProjectARoute = projectARoutes.find(projectARoute => 
      projectARoute.method === projectBRoute.method && 
      projectARoute.path === projectBRoute.path
    );
    
    if (!matchingProjectARoute) {
      projectBOnlyRoutes.push(projectBRoute);
    }
  });
  
  return {
    commonRoutes,
    projectAOnlyRoutes,
    projectBOnlyRoutes,
    projectAName,
    projectBName,
    stats: {
      totalRoutes: projectARoutes.length + projectBRoutes.length - commonRoutes.length,
      commonRoutes: commonRoutes.length,
      projectAOnly: projectAOnlyRoutes.length,
      projectBOnly: projectBOnlyRoutes.length,
    }
  };
}
