# STEMHub Tutoring website

Parent information and registration site for STEMHub Tutoring, Khayelitsha.

| Page | What it is |
| --- | --- |
| `/` | Public page: schedule, fees, registration form |
| `/privacy/` | Privacy notice |
| `/admin/` | Sign-in-only list of registrations |

React and Firebase, built with Vite, hosted on GitHub Pages. Every push to `main` runs the tests and then deploys.

## Changing prices, dates, schedule, venue or WhatsApp number

Edit [`src/config/site.js`](src/config/site.js) and push. Nothing else needs to change.
`null` shows as "to be confirmed". `confirmed: false` shows the value, marked "to be confirmed".

This repository is public. Never put parent details, passwords or private planning notes in it.

## First-time setup

Until steps 1 to 5 are done, the site shows everything except the form, which says registration is not open yet.

1. **Create a new Firebase project.** Do not reuse the Study Acumen one: each project has one set of database rules, and
   these records need their own.
2. **Create the database.** Firestore Database > Create, production mode, location `africa-south1` (Johannesburg).
   The location cannot be changed later. Put it in `privacy.storedIn` in `site.js`.
3. **Publish the rules.** Paste [`firestore.rules`](firestore.rules) into Firestore > Rules > Publish, or run
   `npx firebase login` and then `npx firebase deploy --only firestore:rules --project YOUR_PROJECT_ID`.
   Do this again whenever that file changes: a push to GitHub does not publish rules.
4. **Connect the site.** Project settings > Your apps > add a web app, and copy its config into
   [`src/config/firebase.js`](src/config/firebase.js). These values are meant to be public.
5. **Fill in `whatsappNumber`** in `site.js`. Parents need it for privacy requests, so the form stays closed without it.
6. **Make yourself the admin.**
   - Authentication > Sign-in method: turn on Google.
   - Authentication > Settings > Authorized domains: add the site's domain, for example `jenete.github.io`.
   - Open `/admin/`, sign in, and copy the user ID it shows you.
   - Firestore > Data: create a collection called `admins`, with that user ID as the document ID and any field, such as
     `name`. Refresh `/admin/`.
   - Turn on 2-step verification for that Google account. It protects every record.
7. Send a test registration, check that it arrives, then delete it.

In GitHub, Settings > Pages > Source must be **GitHub Actions**.

## Working on it

```bash
npm install
npm run dev            # the site
npm run dev:emulator   # the site with a local throw-away database (needs Java 21)
npm test               # prices, form checks, message
npm run test:rules     # who may read and write what (needs Java 21)
```

## Privacy (POPIA)

Built in: only the needed fields, no ID numbers, consent required and stored with a server timestamp and wording version,
only the admin can read records, and a Delete button that removes a record permanently.

Check these with a professional before sharing the link. This is not legal advice:

- registering an Information Officer with the Information Regulator;
- whether the consent wording is enough for children's information, and how to be sure the person is the parent or guardian;
- whether the privacy notice covers everything section 18 requires, including Google processing the data and any transfer
  outside South Africa;
- how long to keep records, including those of learners who do not join;
- what to do, and whom to tell, if there is a data breach;
- whether the tablet plan (deposit, instalments, ownership after 8 months) falls under the National Credit Act or the
  Consumer Protection Act, and what the leaving policy may say.

Deleting a record here does not delete a WhatsApp message a parent sent. Delete that separately.

## Known limits

Anyone can submit the form, so spam is possible. Rules limit the size and shape of each record. If spam appears, turn on
Firebase App Check.
