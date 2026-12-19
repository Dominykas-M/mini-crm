import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CompanyFormComponent } from './company-form';

describe('CompanyFormComponent', () => {
  let fixture: ComponentFixture<CompanyFormComponent>;
  let c: CompanyFormComponent;

  const isValid = (path: string | (string | number)[], value: string) => {
    const ctrl = c.form.get(path)!;
    ctrl.setValue(value);
    return ctrl.valid;
  };

  const fillValid = () => {
    c.form.patchValue({ companyName: 'UAB Test', email: 'info@test.lt' });
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CompanyFormComponent] }).compileComponents();
    fixture = TestBed.createComponent(CompanyFormComponent);
    c = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => vi.restoreAllMocks());

  describe('company name', () => {
    it('is required', () => expect(isValid('companyName', '')).toBe(false));
    it('accepts 2 characters, rejects 1', () => {
      expect(isValid('companyName', 'AB')).toBe(true);
      expect(isValid('companyName', 'A')).toBe(false);
    });
    it('accepts 30 characters, rejects 31', () => {
      expect(isValid('companyName', 'a'.repeat(30))).toBe(true);
      expect(isValid('companyName', 'a'.repeat(31))).toBe(false);
    });
  });

  describe('company code', () => {
    it('is optional', () => expect(isValid('companyCode', '')).toBe(true));
    it('accepts digits only', () => {
      expect(isValid('companyCode', '123456789')).toBe(true);
      expect(isValid('companyCode', '12a34')).toBe(false);
      expect(isValid('companyCode', '12 34')).toBe(false);
    });
  });

  describe('VAT code', () => {
    it('is optional', () => expect(isValid('vatCode', '')).toBe(true));
    it('accepts digits or LT + digits', () => {
      expect(isValid('vatCode', '123456')).toBe(true);
      expect(isValid('vatCode', 'LT123')).toBe(true);
    });
    it('rejects other prefixes and bad formats', () => {
      expect(isValid('vatCode', 'LV123')).toBe(false);
      expect(isValid('vatCode', 'LT')).toBe(false);
      expect(isValid('vatCode', 'lt123')).toBe(false);
      expect(isValid('vatCode', '123LT')).toBe(false);
    });
  });

  describe('email', () => {
    it('is required', () => expect(isValid('email', '')).toBe(false));
    it('accepts a valid email', () => expect(isValid('email', 'jonas@imone.lt')).toBe(true));
    it('rejects invalid emails', () => {
      expect(isValid('email', 'jonas')).toBe(false);
      expect(isValid('email', 'jonas@imone')).toBe(false); // passes Validators.email, fails the pattern
      expect(isValid('email', 'jo nas@imone.lt')).toBe(false);
      expect(isValid('email', '@imone.lt')).toBe(false);
    });
  });

  describe.each([['phone'], [['contacts', 0, 'phone']]])('phone %j', (path) => {
    it('is optional', () => expect(isValid(path, '')).toBe(true));
    it('accepts +37065312345, rejects 865312345', () => {
      expect(isValid(path, '+37065312345')).toBe(true);
      expect(isValid(path, '865312345')).toBe(false);
    });
    it('accepts total length 10–12 only', () => {
      expect(isValid(path, '+123456789')).toBe(true); // 10
      expect(isValid(path, '+12345678901')).toBe(true); // 12
      expect(isValid(path, '+12345678')).toBe(false); // 9
      expect(isValid(path, '+123456789012')).toBe(false); // 13
      expect(isValid(path, '+3706531234a')).toBe(false);
    });
  });

  it('has no rules on address, first name, last name, position', () => {
    expect(isValid('address', '')).toBe(true);
    expect(isValid(['contacts', 0, 'firstName'], '')).toBe(true);
    expect(isValid(['contacts', 0, 'lastName'], '')).toBe(true);
    expect(isValid(['contacts', 0, 'position'], '')).toBe(true);
  });

  describe('contacts', () => {
    it('starts with one row, adds and removes rows, keeps at least one', () => {
      expect(c.contacts.length).toBe(1);
      c.addContact();
      c.addContact();
      expect(c.contacts.length).toBe(3);
      c.removeContact(1);
      expect(c.contacts.length).toBe(2);
      c.removeContact(0);
      c.removeContact(0);
      expect(c.contacts.length).toBe(1);
    });

    it('disables the only Remove button', () => {
      const remove = fixture.nativeElement.querySelector('fieldset button') as HTMLButtonElement;
      expect(remove.disabled).toBe(true);
    });
  });

  describe('register', () => {
    const submit = () => {
      (fixture.nativeElement.querySelector('button[type=submit]') as HTMLButtonElement).click();
      fixture.detectChanges();
    };

    it('when invalid: marks all touched, shows errors, logs nothing', () => {
      const log = vi.spyOn(console, 'log').mockImplementation(() => {});
      c.form.controls.contacts.at(0).controls.phone.setValue('865312345');
      submit();
      expect(log).not.toHaveBeenCalled();
      expect(c.form.controls.companyName.touched).toBe(true);
      expect(c.form.controls.contacts.at(0).controls.phone.touched).toBe(true);
      const errors = [...fixture.nativeElement.querySelectorAll('.error')].map((e: Element) => e.textContent!.trim());
      expect(errors).toContain('Company name must be 2–30 characters');
      expect(errors).toContain('Email address is required');
      expect(errors).toContain('Phone number must look like +37065312345 (10–12 characters)');
    });

    it('when valid: logs a Company object with the contacts array', () => {
      const log = vi.spyOn(console, 'log').mockImplementation(() => {});
      fillValid();
      c.form.patchValue({ companyCode: '123', vatCode: 'LT123', address: 'Vilnius', phone: '+37065312345' });
      c.addContact();
      c.contacts.at(0).patchValue({ firstName: 'Jonas', lastName: 'Jonaitis', position: 'CEO', phone: '+37065312345' });
      submit();
      expect(log).toHaveBeenCalledTimes(1);
      expect(log).toHaveBeenCalledWith({
        companyName: 'UAB Test',
        companyCode: '123',
        vatCode: 'LT123',
        address: 'Vilnius',
        email: 'info@test.lt',
        phone: '+37065312345',
        contacts: [
          { firstName: 'Jonas', lastName: 'Jonaitis', position: 'CEO', phone: '+37065312345' },
          { firstName: '', lastName: '', position: '', phone: '' },
        ],
      });
    });

    it('shows no errors before fields are touched', () => {
      expect(fixture.nativeElement.querySelectorAll('.error').length).toBe(0);
    });
  });
});
