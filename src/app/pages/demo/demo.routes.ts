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
    title: 'Scroll layout v1 | StyleBase',
    component: ScrollV1,
    data: { sidebar: true },
  },
  {
    path: 'scroll-v2',
    title: 'Scroll layout v2 | StyleBase',
    component: ScrollV2,
    data: { sidebar: true },
  },
  {
    path: 'scroll-v3',
    title: 'Scroll layout v3 | StyleBase',
    component: ScrollV3,
    data: { sidebar: true },
  },
  {
    path: 'layout-grid',
    title: 'Layout grid | StyleBase',
    component: LayoutGrid,
  },
  {
    path: 'icon-system',
    title: 'Icon system | StyleBase',
    component: IconSystem,
  },
  {
    path: 'components',
    title: 'Components | StyleBase',
    component: Components,
  },
];
