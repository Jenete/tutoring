import { useEffect, useRef, useState } from 'react';
import { firebaseReady, useEmulator } from '../config/firebase.js';
import { site } from '../config/site.js';
import { tabletOrdersOpen } from '../lib/fees.js';
import { LIMITS, SUBJECTS, buildMessage, toRecord, validate, whatsappLink } from '../lib/registration.js';
import { Tbc } from '../Tbc.jsx';
import NextSteps from './NextSteps.jsx';

const EMPTY = { parentName: '', phone: '', learnerName: '', school: '', note: '', consent: false };
const FIELDS = ['parentName', 'phone', 'learnerName', 'school', 'consent'];

// Closed until details can be saved and parents have a number for privacy requests.
const isOpen = site.registration.open && firebaseReady && Boolean(site.whatsappNumber || useEmulator);

const loadSaver = () => import('../lib/saveRegistration.js');

export default function Register({ choice, choose }) {
  const [details, setDetails] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState('editing'); // editing | saving | failed | saved
  const formRef = useRef(null);
  const form = { ...details, ...choice };

  function set(field, value) {
    const next = { ...details, [field]: value };
    setDetails(next);
    // Once a mistake has been pointed out, clear it as soon as it is fixed.
    if (errors[field]) setErrors({ ...errors, [field]: validate({ ...next, ...choice })[field] });
  }

  async function submit(event) {
    event.preventDefault();
    if (state === 'saving') return;
    const found = validate(form);
    setErrors(found);
    const first = FIELDS.find((field) => found[field]);
    if (first) {
      formRef.current.elements[first].focus();
      return;
    }
    setState('saving');
    try {
      const { saveRegistration } = await loadSaver();
      await saveRegistration(toRecord(form));
      setState('saved');
    } catch (error) {
      console.error('Registration was not saved:', error);
      setState('failed');
    }
  }

  const input = (field, label, props) => (
    <label>
      {label}
      <input
        name={field} value={details[field]} maxLength={LIMITS[field]} required
        onChange={(e) => set(field, e.target.value)}
        aria-invalid={Boolean(errors[field])} aria-describedby={`${field}-error`} {...props}
      />
      <span className="err" id={`${field}-error`}>{errors[field]}</span>
    </label>
  );

  return (
    <section className="band sun" id="register">
      <div className="in">
        {!isOpen && (
          <>
            <h2>Register a learner</h2>
            <p>Online registration is not open yet. Please check this page again soon.</p>
          </>
        )}
        {isOpen && state === 'saved' && <Saved form={form} />}
        {isOpen && state !== 'saved' && (
          <>
            <h2>Register a learner</h2>
            <p>This does not commit you to pay anything. We will contact you first.</p>
            <form ref={formRef} noValidate onSubmit={submit} onFocus={() => loadSaver().catch(() => {})}>
              {input('parentName', 'Parent or guardian name', { autoComplete: 'name' })}
              {input('phone', 'Cellphone or WhatsApp number', { type: 'tel', autoComplete: 'tel' })}
              {input('learnerName', 'Learner’s name and surname', { autoComplete: 'off' })}
              {input('school', 'School', { autoComplete: 'off' })}
              <label>
                Grade in {site.year}
                <select name="grade" value={choice.grade} onChange={(e) => choose({ grade: e.target.value })}>
                  <option value="12">Grade 12</option>
                  <option value="11">Grade 11</option>
                </select>
              </label>
              <label>
                Subjects
                <select name="subjects" value={choice.subjects} onChange={(e) => choose({ subjects: e.target.value })}>
                  {Object.entries(SUBJECTS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                </select>
              </label>
              <label className="wide">
                Tablet
                <select
                  name="tablet" value={choice.tablet ? 'yes' : 'no'} aria-describedby="tablet-hint"
                  onChange={(e) => choose({ tablet: e.target.value === 'yes' })}
                >
                  <option value="no">No tablet</option>
                  <option value="yes">We are interested in a tablet</option>
                </select>
                <span className="hint" id="tablet-hint">
                  This only tells us you are interested. It is not an order
                  {tabletOrdersOpen() ? '.' : ', and tablet orders are not open yet.'}
                </span>
              </label>
              <label className="wide">
                Anything we should know? (optional)
                <textarea
                  name="note" rows="3" value={details.note} maxLength={LIMITS.note} aria-describedby="note-hint"
                  placeholder="For example, topics your child finds difficult"
                  onChange={(e) => set('note', e.target.value)}
                />
                <span className="hint" id="note-hint">Please do not include ID numbers or medical details.</span>
              </label>
              <div className="wide">
                <label className="ok">
                  <input
                    type="checkbox" name="consent" checked={details.consent} required
                    aria-invalid={Boolean(errors.consent)} aria-describedby="consent-error"
                    onChange={(e) => set('consent', e.target.checked)}
                  />
                  <span>{site.registration.consentText}</span>
                </label>
                <span className="err" id="consent-error">{errors.consent}</span>
                <p className="hint">
                  Only {site.tutor} can see these details. Read the{' '}
                  <a href="privacy/" target="_blank" rel="noopener">privacy notice</a>.
                </p>
              </div>
              <div className="wide">
                <button className="btn" disabled={state === 'saving'}>
                  {state === 'saving' ? 'Sending…' : 'Send my registration'}
                </button>
              </div>
              {state === 'failed' && <Failed form={form} />}
            </form>
          </>
        )}
      </div>
    </section>
  );
}

function Failed({ form }) {
  return (
    <div className="wide notice" role="alert">
      <h3>We could not confirm that your registration was saved</h3>
      <p>Your details are still here. Check your internet connection and try again, or send them on WhatsApp instead.</p>
      <SendOnWhatsApp form={form} ghost />
    </div>
  );
}

function Saved({ form }) {
  const heading = useRef(null);
  useEffect(() => heading.current.focus(), []);
  return (
    <div className="saved">
      <h2 ref={heading} tabIndex={-1}>We have received your registration</h2>
      <p>
        Thank you, {form.parentName.trim()}. {form.learnerName.trim()} is registered for Grade {form.grade},{' '}
        {SUBJECTS[form.subjects]}. A place is confirmed once we have spoken to you.
      </p>
      <h3>Let {site.tutor} know on WhatsApp</h3>
      <p>This is optional. It sends the same details as a message, so you have a copy too.</p>
      <SendOnWhatsApp form={form} />
      <h3>What happens next</h3>
      <NextSteps />
    </div>
  );
}

function SendOnWhatsApp({ form, ghost }) {
  const [copied, setCopied] = useState('');
  const message = buildMessage(form);
  async function copy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied('Copied');
    } catch {
      setCopied('Your phone blocked copying. Use the WhatsApp button instead.');
    }
  }
  return (
    <>
      <div className="pick send">
        <a className={ghost ? 'btn ghost' : 'btn'} href={whatsappLink(site.whatsappNumber, message)} target="_blank" rel="noopener">
          Send on WhatsApp
        </a>
        <button className="btn ghost" type="button" onClick={copy}>Copy message</button>
        <b role="status">{copied}</b>
      </div>
      {!site.whatsappNumber && (
        <p className="hint">WhatsApp number <Tbc />. Choose {site.tutor} from your contacts when WhatsApp opens.</p>
      )}
    </>
  );
}
