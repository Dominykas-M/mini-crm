import { Component, inject } from '@angular/core';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Company } from '../models/company';

const PHONE = /^\+\d{9,11}$/;

@Component({
  selector: 'app-company-form',
  imports: [ReactiveFormsModule],
  templateUrl: './company-form.html',
  styleUrl: './company-form.scss',
})
export class CompanyFormComponent {
  private fb = inject(FormBuilder).nonNullable;

  form = this.fb.group({
    companyName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(30)]],
    companyCode: ['', Validators.pattern(/^\d+$/)],
    vatCode: ['', Validators.pattern(/^(LT)?\d+$/)],
    address: [''],
    email: ['', [Validators.required, Validators.email, Validators.pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)]],
    phone: ['', Validators.pattern(PHONE)],
    contacts: this.fb.array([this.newContact()]),
  });

  get contacts(): FormArray {
    return this.form.controls.contacts;
  }

  newContact() {
    return this.fb.group({
      firstName: [''],
      lastName: [''],
      position: [''],
      phone: ['', Validators.pattern(PHONE)],
    });
  }

  addContact(): void {
    this.contacts.push(this.newContact());
  }

  removeContact(i: number): void {
    if (this.contacts.length > 1) this.contacts.removeAt(i);
  }

  /** True when the control at `path` is invalid and touched, so its error should show. */
  showError(path: string | (string | number)[]): boolean {
    const c = this.form.get(path);
    return !!c && c.invalid && c.touched;
  }

  register(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const company: Company = this.form.getRawValue();
    console.log(company);
  }
}
