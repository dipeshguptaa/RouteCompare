import { RouteAnalysis } from "@shared/schema";

export interface ParsedRoute {
  method: string;
  path: string;
  controller: string;
  action: string;
  helper?: string;
  params?: string[];
  type: 'resource' | 'custom' | 'namespace' | 'member' | 'collection';
}

export function formatRouteForDisplay(route: RouteAnalysis): string {
  const methodPadded = route.method.padEnd(6);
  const pathPadded = route.path.padEnd(30);
  return `${methodPadded} ${pathPadded} → ${route.controller}`;
}

export function generateMockRoutes(): {
  desidimeRoutes: RouteAnalysis[];
  pepperRoutes: RouteAnalysis[];
} {
  const commonRoutes: RouteAnalysis[] = [
    {
      method: 'GET',
      path: '/api/v1/deals',
      controller: 'api/v1/deals#index',
      action: 'index',
      helper: 'api_v1_deals_path',
      type: 'resource',
    },
    {
      method: 'POST',
      path: '/auth/login',
      controller: 'sessions#create',
      action: 'create',
      helper: 'login_path',
      type: 'custom',
    },
    {
      method: 'GET',
      path: '/users/:id/profile',
      controller: 'users#profile',
      action: 'profile',
      helper: 'user_profile_path',
      params: ['id'],
      type: 'member',
    },
  ];

  const desidimeOnlyRoutes: RouteAnalysis[] = [
    {
      method: 'GET',
      path: '/indian-deals',
      controller: 'deals#indian_deals',
      action: 'indian_deals',
      helper: 'indian_deals_path',
      type: 'collection',
    },
    {
      method: 'POST',
      path: '/paytm-integration',
      controller: 'payments#paytm_callback',
      action: 'paytm_callback',
      helper: 'paytm_integration_path',
      type: 'custom',
    },
    {
      method: 'GET',
      path: '/festival-offers',
      controller: 'offers#festival_deals',
      action: 'festival_deals',
      helper: 'festival_offers_path',
      type: 'collection',
    },
  ];

  const pepperOnlyRoutes: RouteAnalysis[] = [
    {
      method: 'GET',
      path: '/hot-deals',
      controller: 'deals#hot_deals',
      action: 'hot_deals',
      helper: 'hot_deals_path',
      type: 'collection',
    },
    {
      method: 'POST',
      path: '/paypal-integration',
      controller: 'payments#paypal_callback',
      action: 'paypal_callback',
      helper: 'paypal_integration_path',
      type: 'custom',
    },
  ];

  return {
    desidimeRoutes: [...commonRoutes, ...desidimeOnlyRoutes],
    pepperRoutes: [...commonRoutes, ...pepperOnlyRoutes],
  };
}
