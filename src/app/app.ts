import { Component } from '@angular/core';
import { CompanyFormComponent } from './company-form/company-form';

@Component({
  selector: 'app-root',
  imports: [CompanyFormComponent],
  template: '<app-company-form />',
})
export class App {}
