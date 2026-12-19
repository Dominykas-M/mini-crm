import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './auth/auth.guards';
import { LoginComponent } from './auth/login';
import { RegisterComponent } from './auth/register';
import { CrmComponent } from './crm/crm';

export const routes: Routes = [
  { path: 'login', component: LoginComponent, canActivate: [guestGuard] },
  { path: 'register', component: RegisterComponent, canActivate: [guestGuard] },
  { path: 'crm', component: CrmComponent, canActivate: [authGuard] },
  { path: '', redirectTo: 'crm', pathMatch: 'full' },
  { path: '**', redirectTo: 'crm' },
];
