import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { CompanyService } from '../services/company.service';

@Component({
  selector: 'app-company-list',
  imports: [AsyncPipe],
  templateUrl: './company-list.component.html',
  styleUrl: './company-list.component.scss',
})
export class CompanyListComponent {
  readonly companies$ = inject(CompanyService).getCompanies();
}
