import { Routes } from '@angular/router';
import { ScrollV1 } from './scroll-v1/scroll-v1';
import { ScrollV2 } from './scroll-v2/scroll-v2';
import { ScrollV3 } from './scroll-v3/scroll-v3';
import { LayoutGrid } from './layout-grid/layout-grid';
import { IconSystem } from './icon-system/icon-system';
import { Components } from './components/components';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'components',
    pathMatch: 'full',
  },
  {
    path: 'scroll-v1',
    component: ScrollV1,
    data: { sidebar: true },
  },
  {
    path: 'scroll-v2',
    component: ScrollV2,
    data: { sidebar: true },
  },
  {
    path: 'scroll-v3',
    component: ScrollV3,
    data: { sidebar: true },
  },
  {
    path: 'layout-grid',
    component: LayoutGrid,
  },
  {
    path: 'icon-system',
    component: IconSystem,
  },
  {
    path: 'components',
    component: Components,
  },
];
