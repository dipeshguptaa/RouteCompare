import { useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RouteAnalysis, ComparisonResult } from "@shared/schema";

interface ComparisonResultsProps {
  data: ComparisonResult & { id: string };
  searchQuery: string;
  methodFilter: string;
  typeFilter: string;
}

export default function ComparisonResults({ data, searchQuery, methodFilter, typeFilter }: ComparisonResultsProps) {
  const [activeTab, setActiveTab] = useState("common");

  // Filter routes based on search and filters
  const filterRoutes = (routes: RouteAnalysis[]) => {
    return routes.filter(route => {
      // Search filter
      if (searchQuery && !route.path.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !route.controller.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }

      // Method filter
      if (methodFilter !== "all" && route.method !== methodFilter) {
        return false;
      }

      // Type filter
      if (typeFilter !== "all" && route.type !== typeFilter) {
        return false;
      }

      return true;
    });
  };

  const filteredData = useMemo(() => ({
    commonRoutes: filterRoutes(data.commonRoutes),
    desidimeOnlyRoutes: filterRoutes(data.desidimeOnlyRoutes),
    pepperOnlyRoutes: filterRoutes(data.pepperOnlyRoutes),
  }), [data, searchQuery, methodFilter, typeFilter]);

  const getMethodBadgeVariant = (method: string) => {
    switch (method) {
      case 'GET': return 'default';
      case 'POST': return 'secondary';
      case 'PATCH': return 'outline';
      case 'DELETE': return 'destructive';
      default: return 'default';
    }
  };

  const RouteCard = ({ route, status }: { route: RouteAnalysis; status: 'common' | 'desidime' | 'pepper' }) => {
    const statusConfig = {
      common: { badge: '✅ Both', variant: 'default' as const, bgColor: 'bg-green-50', borderColor: 'border-green-200' },
      desidime: { badge: '🚫 Desidime Only', variant: 'secondary' as const, bgColor: 'bg-orange-50', borderColor: 'border-orange-200' },
      pepper: { badge: '🚫 Pepper Only', variant: 'outline' as const, bgColor: 'bg-purple-50', borderColor: 'border-purple-200' },
    };

    const config = statusConfig[status];

    return (
      <div className={`border ${config.borderColor} ${config.bgColor} rounded-lg p-4`} data-testid={`route-${status}-${route.path.replace(/[^a-zA-Z0-9]/g, '-')}`}>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-3">
            <Badge variant={getMethodBadgeVariant(route.method)} data-testid={`badge-method-${route.method}`}>
              {route.method}
            </Badge>
            <span className="font-mono text-sm text-slate-900" data-testid={`text-path-${route.path}`}>
              {route.path}
            </span>
            <span className="text-sm text-slate-600" data-testid={`text-controller-${route.controller}`}>
              → {route.controller}
            </span>
          </div>
          <Badge variant={config.variant} data-testid={`badge-status-${status}`}>
            {config.badge}
          </Badge>
        </div>
        <div className="text-sm text-slate-600">
          {route.params && (
            <>
              <span className="font-medium">Parameters:</span>
              <span className="ml-1" data-testid={`text-params-${route.params.join('-')}`}>
                {route.params.map(p => `:${p}`).join(', ')}
              </span>
            </>
          )}
          {route.helper && (
            <>
              <span className={`${route.params ? 'ml-4' : ''} font-medium`}>Helper:</span>
              <span className="ml-1" data-testid={`text-helper-${route.helper}`}>
                {route.helper}
              </span>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <Card data-testid="card-summary">
        <CardContent className="pt-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Comparison Summary</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 rounded-lg p-4" data-testid="stat-total">
              <div className="text-2xl font-bold text-blue-700">{data.stats.totalRoutes}</div>
              <div className="text-sm text-blue-600">Total Routes</div>
            </div>
            <div className="bg-green-50 rounded-lg p-4" data-testid="stat-common">
              <div className="text-2xl font-bold text-green-700">{data.stats.commonRoutes}</div>
              <div className="text-sm text-green-600">Common Routes</div>
            </div>
            <div className="bg-orange-50 rounded-lg p-4" data-testid="stat-desidime">
              <div className="text-2xl font-bold text-orange-700">{data.stats.desidimeOnly}</div>
              <div className="text-sm text-orange-600">Desidime Only</div>
            </div>
            <div className="bg-purple-50 rounded-lg p-4" data-testid="stat-pepper">
              <div className="text-2xl font-bold text-purple-700">{data.stats.pepperOnly}</div>
              <div className="text-sm text-purple-600">Pepper Only</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabbed Results */}
      <Card data-testid="card-results">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="common" data-testid="tab-common">
              ✅ Common ({filteredData.commonRoutes.length})
            </TabsTrigger>
            <TabsTrigger value="desidime" data-testid="tab-desidime">
              🚫 Desidime ({filteredData.desidimeOnlyRoutes.length})
            </TabsTrigger>
            <TabsTrigger value="pepper" data-testid="tab-pepper">
              🚫 Pepper ({filteredData.pepperOnlyRoutes.length})
            </TabsTrigger>
            <TabsTrigger value="side-by-side" data-testid="tab-side-by-side">
              Side-by-Side
            </TabsTrigger>
          </TabsList>

          <CardContent className="pt-6">
            <TabsContent value="common" className="space-y-4" data-testid="content-common">
              {filteredData.commonRoutes.length > 0 ? (
                filteredData.commonRoutes.map((route, index) => (
                  <RouteCard key={index} route={route} status="common" />
                ))
              ) : (
                <div className="text-center py-8 text-slate-500" data-testid="empty-common">
                  No common routes found with current filters
                </div>
              )}
            </TabsContent>

            <TabsContent value="desidime" className="space-y-4" data-testid="content-desidime">
              {filteredData.desidimeOnlyRoutes.length > 0 ? (
                filteredData.desidimeOnlyRoutes.map((route, index) => (
                  <RouteCard key={index} route={route} status="desidime" />
                ))
              ) : (
                <div className="text-center py-8 text-slate-500" data-testid="empty-desidime">
                  No Desidime-only routes found with current filters
                </div>
              )}
            </TabsContent>

            <TabsContent value="pepper" className="space-y-4" data-testid="content-pepper">
              {filteredData.pepperOnlyRoutes.length > 0 ? (
                filteredData.pepperOnlyRoutes.map((route, index) => (
                  <RouteCard key={index} route={route} status="pepper" />
                ))
              ) : (
                <div className="text-center py-8 text-slate-500" data-testid="empty-pepper">
                  No Pepper-only routes found with current filters
                </div>
              )}
            </TabsContent>

            <TabsContent value="side-by-side" data-testid="content-side-by-side">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center">
                    <div className="w-4 h-4 bg-blue-500 rounded mr-2"></div>
                    Desidime Routes ({data.desidimeOnlyRoutes.length + data.commonRoutes.length})
                  </h3>
                  <div className="bg-slate-900 rounded-lg p-4 overflow-x-auto max-h-96">
                    <pre className="text-green-400 text-sm font-mono" data-testid="code-desidime">
                      {`# Desidime Routes Analysis
# Total routes: ${data.desidimeOnlyRoutes.length + data.commonRoutes.length}

${[...data.commonRoutes, ...data.desidimeOnlyRoutes]
  .map(route => `${route.method.padEnd(6)} ${route.path.padEnd(30)} → ${route.controller}`)
  .join('\n')}`}
                    </pre>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center">
                    <div className="w-4 h-4 bg-orange-500 rounded mr-2"></div>
                    Pepper Routes ({data.pepperOnlyRoutes.length + data.commonRoutes.length})
                  </h3>
                  <div className="bg-slate-900 rounded-lg p-4 overflow-x-auto max-h-96">
                    <pre className="text-green-400 text-sm font-mono" data-testid="code-pepper">
                      {`# Pepper Routes Analysis
# Total routes: ${data.pepperOnlyRoutes.length + data.commonRoutes.length}

${[...data.commonRoutes, ...data.pepperOnlyRoutes]
  .map(route => `${route.method.padEnd(6)} ${route.path.padEnd(30)} → ${route.controller}`)
  .join('\n')}`}
                    </pre>
                  </div>
                </div>
              </div>
            </TabsContent>
          </CardContent>
        </Tabs>
      </Card>
    </div>
  );
}
