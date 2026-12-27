import { site } from '../config/site.js';
import { whatsapp } from '../lib/registration.js';

const orTbc = (value) => value ?? <strong>to be confirmed</strong>;

export default function Privacy() {
  const contact = site.whatsappNumber
    ? <a href={whatsapp(site.whatsappNumber)}>WhatsApp (+{site.whatsappNumber})</a>
    : null;
  return (
    <main className="band prose">
      <div className="narrow">
        <p><a href="../">Back to {site.name}</a></p>
        <h1>Privacy notice</h1>
        <p>
          This explains what happens to the details you give us when you register a learner. South Africa’s
          Protection of Personal Information Act (POPIA) protects them.
        </p>
        <h2>Who is responsible</h2>
        <p>{site.tutor}, who runs {site.name} in Khayelitsha, Cape Town. Contact: {orTbc(contact)}</p>
        <h2>What we ask for</h2>
        <p>
          Your name and phone number, the learner’s name, school, grade and subjects, whether you are
          interested in a tablet. We also store when you gave consent. We do not ask for ID numbers.
        </p>
        <h2>What we record during the year</h2>
        <p>
          Invoices and payments, which classes the learner came to, and short notes from check-ins: how school is
          going, test dates, marks, goals and what we agreed. We use them to support the learner and to keep you
          informed. You can ask to see them.
        </p>
        <h2>Why</h2>
        <p>
          To register your child, run the classes, keep a record of payments, and contact you. We do not sell these details or use them for
          advertising. Giving them is your choice, but we cannot register your child online without them.
        </p>
        <h2>Who can see them</h2>
        <p>
          Only {site.tutor}, after signing in. They are stored with Google’s Firebase service, which holds
          them for us. Storage location: {orTbc(site.privacy.storedIn)}
        </p>
        <p>
          We send you a private link to your invoices, receipts and attendance. Anyone who has the link can open
          it, so please do not forward it. We can replace it if you ask.
        </p>
        <p>
          If you choose to send your registration on WhatsApp, WhatsApp handles that message under its own
          privacy policy.
        </p>
        <h2>How long we keep them</h2>
        <p>{orTbc(site.privacy.keepFor)}. Payment records may have to be kept longer by law.</p>
        <h2>Your rights</h2>
        <p>
          You can ask to see the details we hold, have them corrected or deleted, or withdraw your consent at
          any time. Contact us as shown above.
        </p>
        <p>
          If you are not happy with how we handle your details, you can complain to the{' '}
          <a href="https://inforegulator.org.za/" rel="noopener">Information Regulator</a>.
        </p>
      </div>
    </main>
  );
}
