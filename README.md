# STEMHub Tutoring website

Parent information and registration site for STEMHub Tutoring, Khayelitsha.

| Page | What it is |
| --- | --- |
| `/` | Public page in English and isiXhosa: prices, class days, registration form |
| `/privacy/` | Privacy notice |
| `/invoice/#…` | A parent's private page: what to pay, invoices, receipts, attendance |
| `/admin/` | Sign-in only: registrations, learners, attendance, money, check-ins, stats |

React and Firebase, built with Vite, hosted on GitHub Pages. Every push to `main` runs the tests and then deploys.

## Changing prices, dates, schedule, venue or WhatsApp number

Edit [`src/config/site.js`](src/config/site.js) and push. Nothing else needs to change.
`null` shows as "to be confirmed". `confirmed: false` shows the value, marked "to be confirmed".

Words parents see are in [`src/lib/words.js`](src/lib/words.js), and WhatsApp messages in
[`src/lib/messages.js`](src/lib/messages.js).

This repository is public. Never put parent details, **bank details**, passwords or private planning notes in it.
Bank details go in Settings on the admin page.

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

## How the records work

- Accepting a registration makes a learner and a first invoice, and a private link for the parent.
- Monthly invoices are made with one tap on the Money screen. Fees are due on `dueDay` in `site.js`.
- A payment covers the oldest invoice first. It is never edited: cancel it and add it again, and both stay on record.
- A missed payment can be split over the next two invoices, one catch-up at a time.
- Check-ins cannot be edited, and carry the database server's time. The private note is never sent.
- The parent's page is a copy with only what they need. It is updated in the same save as each change.
  Anyone with the link can open it. "Replace their link" stops the old one.
- "Delete everything" on a learner removes the registration, invoices, payments, check-ins, attendance and link.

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
only the admin can read records (parents see their own page through a private link), and a Delete button that removes a record permanently.

Check these with a professional before sharing the link. This is not legal advice:

- registering an Information Officer with the Information Regulator;
- whether the consent wording is enough for children's information, and how to be sure the person is the parent or guardian;
- whether the privacy notice covers everything section 18 requires, including Google processing the data and any transfer
  outside South Africa;
- how long invoices and payment records must be kept for tax, before using "Delete everything";
- whether check-in notes about how a child is doing need more than the consent on the form;
- how long to keep records, including those of learners who do not join;
- what to do, and whom to tell, if there is a data breach;
- whether the tablet plan (deposit, instalments, ownership after 8 months) falls under the National Credit Act or the
  Consumer Protection Act, and what the leaving policy may say.

Deleting a record here does not delete a WhatsApp message a parent sent. Delete that separately.

## Known limits

Anyone can submit the form, so spam is possible. Rules limit the size and shape of each record. If spam appears, turn on
Firebase App Check.
