import { TestBed } from '@angular/core/testing';
import { CompanyFormComponent } from './company-form.component';
import { CompanyService } from '../services/company.service';

describe('CompanyFormComponent', () => {
  let component: CompanyFormComponent;
  const addCompany = vi.fn().mockResolvedValue({});

  beforeEach(() => {
    addCompany.mockClear();
    TestBed.configureTestingModule({
      imports: [CompanyFormComponent],
      providers: [{ provide: CompanyService, useValue: { addCompany } }],
    });
    component = TestBed.createComponent(CompanyFormComponent).componentInstance;
  });

  it('validates fields per the rules', () => {
    const c = component.form.controls;
    const check = (ctrl: { setValue(v: string): void; valid: boolean }, v: string) => (ctrl.setValue(v), ctrl.valid);
    expect(check(c.companyName, 'A')).toBe(false);
    expect(check(c.companyName, 'AB')).toBe(true);
    expect(check(c.companyName, 'x'.repeat(31))).toBe(false);
    expect(check(c.companyCode, '12a')).toBe(false);
    expect(check(c.companyCode, '')).toBe(true);
    expect(check(c.vatCode, 'LT123')).toBe(true);
    expect(check(c.vatCode, 'XX123')).toBe(false);
    expect(check(c.email, 'a@b')).toBe(false);
    expect(check(c.email, 'a@b.lt')).toBe(true);
    expect(check(c.phone, '+37065312345')).toBe(true);
    expect(check(c.phone, '+37065')).toBe(false);
    expect(check(c.phone, '37065312345')).toBe(false);
  });

  it('keeps at least one contact', () => {
    component.removeContact(0);
    expect(component.contacts.length).toBe(1);
    component.addContact();
    component.removeContact(0);
    expect(component.contacts.length).toBe(1);
  });

  it('does not submit an invalid form and marks fields touched', async () => {
    await component.register();
    expect(addCompany).not.toHaveBeenCalled();
    expect(component.form.controls.companyName.touched).toBe(true);
  });

  it('logs, saves and resets a valid form', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    component.addContact();
    component.form.patchValue({ companyName: 'UAB Test', email: 'a@b.lt' });
    component.contacts.controls.forEach((g) => g.patchValue({ firstName: 'Jo', lastName: 'Do' }));
    await component.register();
    expect(log).toHaveBeenCalled();
    expect(addCompany).toHaveBeenCalledWith(expect.objectContaining({ companyName: 'UAB Test' }));
    expect(component.contacts.length).toBe(1);
    expect(component.form.controls.companyName.value).toBe('');
    expect(component.message()?.type).toBe('success');
  });
});
