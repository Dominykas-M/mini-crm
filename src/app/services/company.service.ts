import { Injectable, inject } from '@angular/core';
import {
  Firestore,
  addDoc,
  collection,
  collectionData,
  orderBy,
  query,
  serverTimestamp,
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { Company } from '../models/company';

@Injectable({ providedIn: 'root' })
export class CompanyService {
  private readonly firestore = inject(Firestore);
  private readonly companies = collection(this.firestore, 'companies');

  addCompany(company: Company) {
    return addDoc(this.companies, { ...company, createdAt: serverTimestamp() });
  }

  getCompanies(): Observable<Company[]> {
    return collectionData(query(this.companies, orderBy('createdAt', 'desc')), {
      idField: 'id',
    }) as Observable<Company[]>;
  }
}
