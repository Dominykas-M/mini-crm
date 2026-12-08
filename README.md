# Mini CRM

Angular 21 (standalone components) + Firebase Firestore (AngularFire). Register companies with their contacts and see them in a live list.

## Setup

1. **Install** (Node 22.22+/24.x):
   ```bash
   npm install
   ```
2. **Firebase config.** In the [Firebase console](https://console.firebase.google.com):
   - Create a project → **Build → Firestore Database → Create database** (any region).
   - **Project settings (⚙) → General → Your apps → Add app → Web (`</>`)**, register it, then copy the `firebaseConfig` object.
   - Paste its values into `src/environments/environment.ts`, replacing the `YOUR_...` placeholders.
3. **Firestore rules for development** (Firestore → Rules → Publish). Open access — do not use in production:
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /companies/{id} {
         allow read, write: if true;
       }
     }
   }
   ```
4. **Run:**
   ```bash
   ng serve
   ```
   Open http://localhost:4200 — `/register` is the form, `/companies` is the live list.

## Other commands

- `ng build` – production build to `dist/`
- `ng test` – unit tests for the form validation and register flow

## Data

Each registration becomes a document in the `companies` collection:
`{ companyName, companyCode, vatCode, address, email, phone, contacts: [{ firstName, lastName, position, phone }], createdAt }`
