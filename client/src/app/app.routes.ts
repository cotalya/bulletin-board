import { Routes } from '@angular/router';
import { AdListComponent } from './components/ad-list/ad-list.component';
import { AdFormComponent } from './components/ad-form/ad-form.component';
import { AdDetailComponent } from './components/ad-detail/ad-detail.component';

export const routes: Routes = [
  { path: '', component: AdListComponent },
  { path: 'new', component: AdFormComponent },
  { path: 'ads/:id', component: AdDetailComponent },
  { path: 'edit/:id', component: AdFormComponent },
];