import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  it('shows the company form', async () => {
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-company-form form')).toBeTruthy();
  });
});
