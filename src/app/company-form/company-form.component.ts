import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CompanyService } from '../services/company.service';
import { Company } from '../models/company';

export const PHONE_PATTERN = /^\+\d{9,11}$/;
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Component({
  selector: 'app-company-form',
  imports: [ReactiveFormsModule],
  templateUrl: './company-form.component.html',
  styleUrl: './company-form.component.scss',
})
export class CompanyFormComponent {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly companyService = inject(CompanyService);

  readonly saving = signal(false);
  readonly message = signal<{ type: 'success' | 'error'; text: string } | null>(null);

  readonly form = this.fb.group({
    companyName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(30)]],
    companyCode: ['', Validators.pattern(/^\d+$/)],
    vatCode: ['', Validators.pattern(/^(LT)?\d+$/)],
    address: [''],
    email: ['', [Validators.required, Validators.email, Validators.pattern(EMAIL_PATTERN)]],
    phone: ['', Validators.pattern(PHONE_PATTERN)],
    contacts: this.fb.array([this.newContact()]),
  });

  get contacts(): FormArray {
    return this.form.controls.contacts;
  }

  newContact() {
    return this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      position: [''],
      phone: ['', Validators.pattern(PHONE_PATTERN)],
    });
  }

  addContact(): void {
    this.contacts.push(this.newContact());
  }

  removeContact(index: number): void {
    if (this.contacts.length > 1) this.contacts.removeAt(index);
  }

  showError(control: AbstractControl | null): boolean {
    return !!control && control.invalid && control.touched;
  }

  async register(): Promise<void> {
    this.message.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const company: Company = this.form.getRawValue();
    console.log('Company form value:', company);

    this.saving.set(true);
    try {
      await this.companyService.addCompany(company);
      this.message.set({ type: 'success', text: `Company "${company.companyName}" registered.` });
      this.resetForm();
    } catch (err) {
      console.error('Failed to save company', err);
      this.message.set({ type: 'error', text: 'Could not save the company. Please try again.' });
    } finally {
      this.saving.set(false);
    }
  }

  private resetForm(): void {
    this.contacts.clear();
    this.contacts.push(this.newContact());
    this.form.reset();
  }
}
