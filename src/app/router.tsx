import { createBrowserRouter, type RouteObject } from 'react-router';
import { SignInPage } from '@/features/auth/sign-in-page';
import { Booting, NotFound, RouteError } from './fallbacks';
import { RequireAdmin } from './require-admin';
import { Shell } from './shell';

/** Every screen is a chunk of its own, so that signing in does not load the whole site. */
export const routes: RouteObject[] = [
  {
    ErrorBoundary: RouteError,
    HydrateFallback: Booting,
    children: [
      { path: '/login', Component: SignInPage },
      {
        Component: RequireAdmin,
        children: [
          {
            Component: Shell,
            children: [
              {
                // Inside the shell: when one screen breaks, the way to the others stays.
                ErrorBoundary: RouteError,
                children: [
                  {
                    index: true,
                    lazy: async () => ({
                      Component: (await import('@/features/dashboard/dashboard-page'))
                        .DashboardPage,
                    }),
                  },
                  {
                    path: 'orders',
                    lazy: async () => ({
                      Component: (await import('@/features/orders/orders-page')).OrdersPage,
                    }),
                  },
                  {
                    path: 'orders/:id',
                    lazy: async () => ({
                      Component: (await import('@/features/orders/order-page')).OrderPage,
                    }),
                  },
                  {
                    path: 'products',
                    lazy: async () => ({
                      Component: (await import('@/features/products/products-page')).ProductsPage,
                    }),
                  },
                  {
                    path: 'products/new',
                    lazy: async () => ({
                      Component: (await import('@/features/products/new-product-page'))
                        .NewProductPage,
                    }),
                  },
                  {
                    path: 'products/:id',
                    lazy: async () => ({
                      Component: (await import('@/features/products/product-page')).ProductPage,
                    }),
                  },
                  {
                    path: 'customers',
                    lazy: async () => ({
                      Component: (await import('@/features/customers/customers-page'))
                        .CustomersPage,
                    }),
                  },
                  {
                    path: 'customers/:id',
                    lazy: async () => ({
                      Component: (await import('@/features/customers/customer-page')).CustomerPage,
                    }),
                  },
                  {
                    path: 'discounts',
                    lazy: async () => ({
                      Component: (await import('@/features/discounts/discounts-page'))
                        .DiscountsPage,
                    }),
                  },
                  {
                    path: 'reviews',
                    lazy: async () => ({
                      Component: (await import('@/features/reviews/reviews-page')).ReviewsPage,
                    }),
                  },
                  { path: '*', Component: NotFound },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
];

export const createAppRouter = () => createBrowserRouter(routes);
