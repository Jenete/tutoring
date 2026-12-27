import { useEffect, useRef, useState } from 'react';
import { firebaseReady } from '../config/firebase.js';
import { grades, site } from '../config/site.js';
import { LIMITS, registrationMessage, toRecord, validate, whatsapp } from '../lib/registration.js';
import { Icon, Pick } from '../ui.jsx';

const EMPTY = { parentName: '', phone: '', learnerName: '', school: '', consent: false };
const isOpen = site.registration.open && firebaseReady;
const loadSaver = () => import('../lib/saveRegistration.js');

export default function Register({ choice, choose, t }) {
  const [details, setDetails] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState('editing'); // editing | saving | failed | saved
  const form = useRef(null);
  const thanks = useRef(null);
  const all = { ...details, ...choice };
  const wa = <><Icon name="chat" />{t.tell}</>;
  const link = whatsapp(site.whatsappNumber, registrationMessage(all));
  useEffect(() => { if (state === 'saved') thanks.current.focus(); }, [state]);

  function set(field, value) {
    const next = { ...details, [field]: value };
    setDetails(next);
    if (errors[field]) setErrors({ ...errors, [field]: validate({ ...next, ...choice })[field] });
  }
  async function submit(event) {
    event.preventDefault();
    if (state === 'saving') return;
    const found = validate(all);
    setErrors(found);
    const first = ['learnerName', 'school', 'parentName', 'phone', 'consent'].find((f) => found[f]);
    if (first) { form.current.elements[first].focus(); return; }
    setState('saving');
    try {
      const { saveRegistration } = await loadSaver();
      await saveRegistration(toRecord(all));
      setState('saved');
    } catch (error) {
      console.error('Registration was not saved:', error);
      setState('failed');
    }
  }

  const message = { empty: t.empty, phone: t.badPhone, consent: t.tick };
  const error = (field) => <span className="err" id={`${field}-error`}>{message[errors[field]]}</span>;
  const input = (field, label, props) => (
    <div>
      <label>
        {label}
        <input name={field} value={details[field]} maxLength={LIMITS[field]} onChange={(e) => set(field, e.target.value)}
          aria-invalid={Boolean(errors[field])} aria-describedby={`${field}-error`} {...props} />
      </label>
      {error(field)}
    </div>
  );

  let body;
  if (!isOpen) {
    body = <><h2>{t.regH}</h2><p className="lead">{t.notOpen}</p><a className="btn" href={whatsapp(site.whatsappNumber)}><Icon name="chat" />WhatsApp</a></>;
  } else if (state === 'saved') {
    body = (
      <>
        <span className="done"><Icon name="check" size={46} /></span>
        <h2 ref={thanks} tabIndex={-1}>{t.got}</h2>
        <ol className="steps">{t.steps.map((s) => <li key={s}>{s}</li>)}</ol>
        <div className="stack">
          <a className="btn" href={link} target="_blank" rel="noopener">{wa}</a>
          <button className="btn line" type="button" onClick={() => { setDetails({ ...details, learnerName: '', school: '' }); setState('editing'); }}>{t.again}</button>
        </div>
      </>
    );
  } else {
    body = (
      <>
        <h2>{t.regH}</h2>
        <form ref={form} className="stack" noValidate onSubmit={submit} onFocus={() => loadSaver().catch(() => {})}>
          {input('learnerName', t.child, { autoComplete: 'off' })}
          {input('school', t.school, { autoComplete: 'off' })}
          <div><b>{t.gradeIn}</b><Pick label={t.gradeIn} value={choice.grade} options={grades.map((g) => [g, `${t.grade} ${g}`])} onChange={(grade) => choose({ grade })} /></div>
          <div><b>{t.subjects}</b><Pick label={t.subjects} value={choice.subjects} options={[['both', t.bothShort], ['maths', t.maths], ['physical_sciences', t.science]]} onChange={(subjects) => choose({ subjects })} /></div>
          <div><b>{t.tabQ}</b><Pick label={t.tabQ} value={choice.tablet} options={[[false, t.no], [true, t.yes]]} onChange={(tablet) => choose({ tablet })} /></div>
          {input('parentName', t.you, { autoComplete: 'name' })}
          {input('phone', t.phone, { type: 'tel', autoComplete: 'tel' })}
          <div>
            <label className="tick"><input type="checkbox" name="consent" checked={details.consent} aria-invalid={Boolean(errors.consent)} aria-describedby="consent-error" onChange={(e) => set('consent', e.target.checked)} /><span>{t.consent}</span></label>
            {error('consent')}
            <a className="plain" href="privacy/" target="_blank" rel="noopener">{t.privacy}</a>
          </div>
          {state === 'failed' && <div className="notice" role="alert"><p>{t.failed}</p><a className="btn line" href={link} target="_blank" rel="noopener">{wa}</a></div>}
          <button className="btn" disabled={state === 'saving'}>{state === 'saving' ? t.sending : t.send}</button>
        </form>
      </>
    );
  }
  return <section className="band sun" id="register"><div className="narrow">{body}</div></section>;
}
