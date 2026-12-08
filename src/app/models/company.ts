import { Contact } from './contact';

export interface Company {
  id?: string;
  companyName: string;
  companyCode?: string;
  vatCode?: string;
  address: string;
  email: string;
  phone?: string;
  contacts: Contact[];
}
