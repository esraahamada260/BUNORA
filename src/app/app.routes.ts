import { Routes } from '@angular/router';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [

  {
    path: '',
    loadComponent: () =>
      import('./layouts/public-layout/public-layout')
        .then(m => m.PublicLayout),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/home/home')
            .then(m => m.Home)
      },
      {
        path: 'menu',
        loadComponent: () =>
          import('./features/menu/menu')
            .then(m => m.Menu)
      }
    ]
  },

  {
    path: 'admin/login',
    loadComponent: () =>
      import('./features/admin/auth/login/login')
        .then(m => m.Login)
  },

  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./layouts/admin-layout/admin-layout')
        .then(m => m.AdminLayout),
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/admin/dashboard/dashboard')
            .then(m => m.Dashboard)
      },
      {
        path: 'products',
        loadComponent: () =>
        import('./features/admin/products/products')
        .then(m => m.Products)
      },
      {
        path: 'categories',
        loadComponent: () =>
        import('./features/admin/categories/categories')
        .then(m => m.Categories)
      },
      {
        path: 'homepage',
        loadComponent: () =>
        import('./features/admin/homepage/homepage')
        .then(m => m.Homepage)
      },
      {
        path: 'offers',
        loadComponent: () =>
        import('./features/admin/offers/offers')
        .then(m => m.Offers)
      }
    ]
  },

  {
    path: '**',
    redirectTo: ''
  }

];
