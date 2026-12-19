import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { CompanyFormComponent } from '../company-form/company-form';

@Component({
  selector: 'app-crm',
  imports: [CompanyFormComponent],
  template: `
    <header class="topbar">
      <span>Logged in as <strong>{{ user()?.email }}</strong></span>
      <button type="button" class="secondary" (click)="logout()">Log out</button>
    </header>
    <app-company-form />
  `,
})
export class CrmComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  user = toSignal(this.auth.user$);

  async logout(): Promise<void> {
    await this.auth.logout();
    await this.router.navigate(['/login']);
  }
}
