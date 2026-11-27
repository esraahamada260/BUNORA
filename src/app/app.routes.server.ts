import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
{
path: 'admin/login',
renderMode: RenderMode.Client
},
{
path: 'admin/dashboard',
renderMode: RenderMode.Client
},
{
path: 'admin/products',
renderMode: RenderMode.Client
},
{ path: 'admin/categories',
  renderMode: RenderMode.Client
},
{ path: 'admin/homepage',
  renderMode: RenderMode.Client
},
{
path: 'admin',
renderMode: RenderMode.Client
},
{ path: 'admin/offers',
  renderMode: RenderMode.Client
},
{
path: '**',
renderMode: RenderMode.Prerender
},
];
