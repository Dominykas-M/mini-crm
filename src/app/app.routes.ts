import { Routes } from '@angular/router';
import { CompanyFormComponent } from './company-form/company-form.component';
import { CompanyListComponent } from './company-list/company-list.component';

export const routes: Routes = [
  { path: '', redirectTo: 'register', pathMatch: 'full' },
  { path: 'register', component: CompanyFormComponent },
  { path: 'companies', component: CompanyListComponent },
  { path: '**', redirectTo: 'register' },
];
