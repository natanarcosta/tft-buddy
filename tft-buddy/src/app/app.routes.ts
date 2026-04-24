import { Routes } from '@angular/router';

import { PlayPageComponent } from './modules/play/pages/play-page/play-page.component';
import { SetupPageComponent } from './modules/setup/pages/setup-page/setup-page.component';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'play'
  },
  {
    path: 'setup',
    component: SetupPageComponent
  },
  {
    path: 'play',
    component: PlayPageComponent
  }
];
