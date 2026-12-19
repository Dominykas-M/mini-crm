import { Contact } from './contact';

export interface Company {
  companyName: string;
  companyCode: string;
  vatCode: string;
  address: string;
  email: string;
  phone: string;
  contacts: Contact[];
}
