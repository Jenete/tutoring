// Registrations, learners, classes and check-ins.
import { useState } from 'react';
import { site } from '../config/site.js';
import { addMonths, dateName, dayName, monthName, shortDate } from '../lib/dates.js';
import { rand } from '../lib/fees.js';
import { FEELING, checkinMessage, invoiceMessage, welcomeMessage } from '../lib/messages.js';
import {
  accept, attendanceOf, canRemove, catchUpOpen, checkinsOf, classList, concerns, firstMonth, of, owed, owedBy,
  removeLearner, saveClass, splitMissed, stillToCome, total,
} from '../lib/records.js';
import { SUBJECTS, normalisePhone, whatsapp } from '../lib/registration.js';
import { Icon, Pick } from '../ui.jsx';
import { SUBJECT, byName, concernText, isOpen } from './Overview.jsx';
import { Head, Message, Row, go, parentLink, useAction, useStore } from './parts.jsx';

const LANGS = [['en', 'English'], ['xh', 'isiXhosa']];
const Missing = ({ back }) => <main><Head title="Not found" back={back} /><p>This record is not here any more.</p></main>;

export function Learners() {
  const { state } = useStore();
  const list = (title, learners) => learners.length > 0 && (
    <section><h2>{title}</h2><ul className="lines">{learners.sort(byName).map((l) => (
      <Row key={l.id} href={`learner/${l.id}`} title={l.learnerName} detail={`Grade ${l.grade}, ${SUBJECTS[l.subjects]}`}
        end={owedBy(state, l.id) > 0 && <span className="red">Owes {rand(owedBy(state, l.id))}</span>} />
    ))}</ul></section>
  );
  const registrations = (title, items) => items.length > 0 && (
    <section><h2>{title}</h2><ul className="lines">{items.map((r) => (
      <Row key={r.id} href={`registration/${r.id}`} title={r.learnerName} detail={`Grade ${r.grade}, ${r.school}`} end="Open" />
    ))}</ul></section>
  );
  const fresh = state.registrations.filter((r) => isOpen(r, state));
  return (
    <main>
      <Head title="Learners" />
      {!state.learners.length && !state.registrations.length && <p className="lead">Nobody has registered yet.</p>}
      {registrations('New registrations', fresh)}
      {list('Grade 12', state.learners.filter((l) => l.active && l.grade === 12))}
      {list('Grade 11', state.learners.filter((l) => l.active && l.grade === 11))}
      {list('Left', state.learners.filter((l) => !l.active))}
      {registrations('Said no to', state.registrations.filter((r) => !fresh.includes(r) && !state.learners.some((l) => l.id === r.id)))}
    </main>
  );
}

const Facts = ({ r, children }) => (
  <ul className="lines">
    <li className="static"><span><strong>{r.parentName}</strong>{r.phone}</span>
      <a className="round" href={whatsapp(r.phone)} target="_blank" rel="noopener" aria-label={`WhatsApp ${r.parentName}`}><Icon name="chat" /></a>
      <a className="round" href={`tel:${r.phone}`} aria-label={`Call ${r.parentName}`}>Call</a></li>
    <li className="static"><span><strong>Grade {r.grade}, {SUBJECTS[r.subjects]}</strong>{r.school}</span></li>
    {r.tabletInterest && <li className="static"><span>Wants to hear about a tablet</span></li>}
    {children}
  </ul>
);

export function Registration({ ids: [id] }) {
  const { state, now, save, newId } = useStore();
  const { busy, run, problem } = useAction();
  const months = [firstMonth(now), addMonths(firstMonth(now), 1)];
  const [lang, setLang] = useState('en');
  const [month, setMonth] = useState(months[0]);
  const [joining, setJoining] = useState(String(site.fees.joining.amount));
  const [message, setMessage] = useState(null); // { learner, text }
  const r = state.registrations.find((x) => x.id === id);
  if (message) return <main><Head title="Accepted" /><Message {...message} onDone={() => go(`learner/${id}`)} /></main>;
  if (!r) return <Missing back="learners" />;
  if (state.learners.some((l) => l.id === id)) return <main><Head title={r.learnerName} back="learners" /><a className="btn" href={`#learner/${id}`}>Already accepted. Open</a></main>;

  async function yes(event) {
    event.preventDefault();
    let operations;
    const ok = await run(() => {
      operations = accept(state, r, { month, joining: Number(joining || 0), lang, shareId: newId(), now });
      return save([...operations, ['update', 'registrations', id, { status: 'confirmed' }]], [id]);
    });
    if (!ok) return;
    const [learner, invoice] = operations.map((o) => o[3]);
    setMessage({ learner, text: welcomeMessage(learner, total(invoice), invoice.due, parentLink(learner)) });
  }
  const no = () => run(() => save([['update', 'registrations', id, { status: 'declined' }]])).then((ok) => ok && go('learners'));
  const remove = () => window.confirm(`Delete ${r.learnerName}’s registration for good?`)
    && run(() => save([['delete', 'registrations', id]])).then((ok) => ok && go('learners'));
  return (
    <main>
      <Head title={r.learnerName} back="learners" />
      <Facts r={r}>
        {r.note && <li className="static"><span>{r.note}</span></li>}
        <li className="static"><span>Parent agreed on {r.consentAt?.toDate().toLocaleDateString('en-ZA', { dateStyle: 'long', timeZone: 'Africa/Johannesburg' })}</span></li>
      </Facts>
      <form className="stack" onSubmit={yes}>
        <div><b>First month</b><Pick label="First month" value={month} options={months.map((m) => [m, monthName(m).slice(0, -5)])} onChange={setMonth} /></div>
        <label>Joining fee in rand (0 for none)<input inputMode="numeric" pattern="[0-9]*" value={joining} onChange={(e) => setJoining(e.target.value)} /></label>
        <div><b>Message in</b><Pick label="Message in" value={lang} options={LANGS} onChange={setLang} /></div>
        {problem}
        <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Accept and make invoice'}</button>
        <div className="duo">
          {r.status !== 'declined' && <button type="button" className="btn line" disabled={busy} onClick={no}>Say no</button>}
          <button type="button" className="btn line red" disabled={busy} onClick={remove}>Delete</button>
        </div>
      </form>
    </main>
  );
}

function history(state, learner) {
  const events = [
    ...of(state.invoices, learner.id).map((i) => ({ id: i.id, date: i.madeOn, title: `Invoice, ${monthName(i.month)}`, detail: i.moved ? `${rand(i.moved.amount)} moved to later months` : `Due ${dateName(i.due)}`, end: rand(total(i)), invoice: i })),
    ...of(state.payments, learner.id).map((p) => ({ id: p.id, date: p.paidOn, title: p.cancelled ? 'Payment cancelled' : `Paid, ${p.method}`, detail: `${p.number}, by ${p.paidBy}`, end: rand(p.amount), payment: p })),
    ...attendanceOf(state, learner.id).filter((a) => !a.here).map((a) => ({ id: a.date, date: a.date, title: 'Missed class', detail: '' })),
    ...checkinsOf(state, learner.id).map((c) => ({
      id: c.id, date: c.date, title: `Check-in: ${FEELING[c.feeling].toLowerCase()}`, note: c.note, checkin: c,
      detail: [c.mark && `${SUBJECT[c.mark.subject]} ${c.mark.percent}%`, c.test && `${SUBJECT[c.test.subject]} test on ${dateName(c.test.date)}`, c.goal && `Goal: ${c.goal}`, c.plan && `Agreed: ${c.plan}`].filter(Boolean).join('. '),
    })),
  ];
  return events.sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function Learner({ ids: [id] }) {
  const { state, now, save, newId } = useStore();
  const { busy, run, problem } = useAction();
  const [editing, setEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  const l = state.learners.find((x) => x.id === id);
  if (!l) return <Missing back="learners" />;
  if (editing) return <Edit learner={l} onDone={() => setEditing(false)} />;

  const owes = owedBy(state, id);
  const classes = attendanceOf(state, id);
  const open = of(state.invoices, id).filter((i) => owed(i, state.payments) > 0).sort((a, b) => (a.month < b.month ? -1 : 1));
  const later = stillToCome(state, id);
  const events = history(state, l);
  const ask = (question, operations, pages = [id]) => window.confirm(question) && run(() => save(operations(), pages));
  // Everything on record, to show a parent. Private notes are left out.
  const copy = () => navigator.clipboard.writeText([
    `${l.learnerName}, Grade ${l.grade}. ${dateName(now)}`, `Classes: ${classes.filter((c) => c.here).length} of ${classes.length}`, '',
    ...events.map((e) => [dateName(e.date), e.title, e.detail, e.end].filter(Boolean).join(', ')),
  ].join('\n')).then(() => setCopied(true), () => {});
  return (
    <main>
      <Head title={l.learnerName} back="learners"><button className="btn line" onClick={() => setEditing(true)}>Edit</button></Head>
      {!l.active && <p className="notice">Left STEMHub. No new invoices are made.</p>}
      <div className="boxes">
        <div className={owes ? 'box owes' : 'box'}>Owes<strong>{rand(owes)}</strong></div>
        <div className="box">Came to<strong>{classes.filter((c) => c.here).length} of {classes.length}</strong></div>
      </div>
      {concerns(state, l, now).map((c) => <p key={c.kind + (c.subject ?? '')} className="red"><strong>{concernText(c)}</strong></p>)}
      {later > 0 && <p>{rand(later)} of a missed payment goes on later invoices.</p>}
      <div className="stack">
        <div className="duo">
          <a className="btn" href={`#checkin/${id}`}>Check in</a>
          {owes > 0 && <a className="btn" href={`#payment/${id}`}>Add payment</a>}
          <a className="btn line" target="_blank" rel="noopener" href={whatsapp(l.phone, open[0] ? invoiceMessage(l, owes, open[0].due, parentLink(l)) : parentLink(l))}>Send link</a>
          <a className="btn line" target="_blank" rel="noopener" href={parentLink(l)}>See their page</a>
        </div>
        {problem}
      </div>
      {open.length > 0 && <section><h2>To pay</h2><ul className="lines">{open.map((i) => (
        <li className="static" key={i.id}><span><strong>{monthName(i.month)}: {rand(owed(i, state.payments))}</strong>Due {dateName(i.due)}</span>
          {i.due < now && !catchUpOpen(state, id) && l.active && <button className="btn line" disabled={busy} onClick={() => ask(`Move ${rand(owed(i, state.payments))} to the next two invoices?`, () => [splitMissed(state, i)])}>Split over 2 months</button>}
          {canRemove(state, i) && <button className="btn red" disabled={busy} onClick={() => ask(`Remove the ${monthName(i.month)} invoice?${i.items.some((x) => x.kind === 'joining') ? ' The joining fee goes with it.' : ''}`, () => [['delete', 'invoices', i.id]])}>Remove</button>}
        </li>
      ))}</ul>
        {catchUpOpen(state, id) && open.some((i) => i.due < now) && <p>They are already catching up on one payment. Talk to {l.parentName}.</p>}
      </section>}
      <section><h2>Parent</h2><Facts r={l} /></section>
      <section><h2>Record</h2>
        {events.length > 0 && <button className="btn line copy" onClick={copy}>{copied ? 'Copied' : 'Copy for the parent'}</button>}
        <ul className="lines">{events.map((e) => (
          <li className="static" key={e.title + e.id}>
            <span><strong>{e.title}</strong>{shortDate(e.date)}{e.detail && `. ${e.detail}`}{e.note && <em> Private: {e.note}</em>}</span>
            {e.end && <strong>{e.end}</strong>}
            {e.payment && !e.payment.cancelled && <button className="btn red" disabled={busy} onClick={() => ask(`Cancel this ${rand(e.payment.amount)} payment? It stays on record as cancelled.`, () => [['update', 'payments', e.id, { cancelled: true }]])}>Cancel</button>}
            {e.checkin && <a className="round" target="_blank" rel="noopener" aria-label="Send to the parent" href={whatsapp(l.phone, checkinMessage(l, e.checkin))}><Icon name="chat" /></a>}
          </li>
        ))}</ul>
      </section>
      <section className="stack">
        <h2>More</h2>
        <button className="btn line" disabled={busy} onClick={() => ask('Make a new link? The old one stops working.', () => [['delete', 'shared', l.shareId], ['update', 'learners', id, { shareId: newId() }]])}>Replace their link</button>
        <button className="btn line" disabled={busy} onClick={() => ask(l.active ? `${l.learnerName} left? ${owes + later ? `${rand(owes + later)} is still unpaid.` : ''}` : `${l.learnerName} is back?`, () => [['update', 'learners', id, { active: !l.active }]])}>{l.active ? 'Mark as left' : 'Mark as back'}</button>
        <button className="btn line red" disabled={busy} onClick={() => window.confirm(`Delete ${l.learnerName} and every record about them, including payments? This cannot be undone.`) && run(() => save(removeLearner(state, l))).then((ok) => ok && go('learners'))}>Delete everything</button>
      </section>
    </main>
  );
}

function Edit({ learner, onDone }) {
  const { save } = useStore();
  const { busy, run, problem } = useAction();
  const { parentName, phone, learnerName, school, grade, subjects, lang } = learner;
  const [form, setForm] = useState({ parentName, phone, learnerName, school, grade, subjects, lang });
  const set = (change) => setForm((f) => ({ ...f, ...change }));
  const input = (key, label, max) => <label>{label}<input required maxLength={max} value={form[key]} onChange={(e) => set({ [key]: e.target.value })} /></label>;
  async function submit(event) {
    event.preventDefault();
    const ok = await run(async () => {
      const number = normalisePhone(form.phone);
      if (!number) throw new Error('Check the phone number. It has 10 digits.');
      await save([['update', 'learners', learner.id, { ...form, phone: number, learnerName: form.learnerName.trim(), parentName: form.parentName.trim() }]], [learner.id]);
    });
    if (ok) onDone();
  }
  return (
    <main>
      <Head title="Edit" />
      <form className="stack" onSubmit={submit}>
        {input('learnerName', 'Learner', 100)}
        {input('school', 'School', 120)}
        <div><b>Grade</b><Pick label="Grade" value={form.grade} options={[[12, '12'], [11, '11']]} onChange={(v) => set({ grade: v })} /></div>
        <div><b>Subjects, from the next invoice</b><Pick label="Subjects" value={form.subjects} options={[['both', 'Both'], ['maths', 'Maths'], ['physical_sciences', 'Science']]} onChange={(v) => set({ subjects: v })} /></div>
        {input('parentName', 'Parent', 100)}
        {input('phone', 'Phone', 20)}
        <div><b>Messages in</b><Pick label="Messages in" value={form.lang} options={LANGS} onChange={(v) => set({ lang: v })} /></div>
        {problem}
        <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
        <button type="button" className="btn line" onClick={onDone}>Back</button>
      </form>
    </main>
  );
}

export function Classes({ ids: [chosenDate, chosenGrade] }) {
  const { state, now, save } = useStore();
  const { busy, run, problem } = useAction();
  const date = /^\d{4}-\d\d-\d\d$/.test(chosenDate) && chosenDate <= now ? chosenDate : now;
  const grade = Number(chosenGrade) || (classList(state, date, 12).planned || !classList(state, date, 11).planned ? 12 : 11);
  const { planned, saved, learners, marks } = classList(state, date, grade);
  const [changes, setChanges] = useState({});
  const [done, setDone] = useState(false);
  const current = Object.fromEntries(learners.map((l) => [l.id, changes[l.id] ?? marks[l.id]]));
  const here = Object.values(current).filter(Boolean).length;
  const everyone = learners.map((l) => l.id);
  const store = () => run(() => save([saveClass(date, grade, current, planned)], everyone)).then(setDone);
  const remove = () => window.confirm('Remove this class? Nobody is marked for it.')
    && run(() => save([['delete', 'attendance', `${date}_${grade}`]], everyone)).then(() => { setChanges({}); setDone(false); });
  return (
    <main>
      <Head title="Attendance" />
      <label>Day<input type="date" max={now} value={date} onChange={(e) => e.target.value && go(`classes/${e.target.value}/${grade}`)} /></label>
      <Pick label="Grade" value={grade} options={[[12, 'Grade 12'], [11, 'Grade 11']]} onChange={(g) => go(`classes/${date}/${g}`)} />
      <p className="small">{dayName(date)}. {planned ? 'Tap who is away.' : 'No class is planned. For an extra class, tap who came.'}</p>
      {learners.length === 0 ? <p className="lead">No learners for this class yet.</p> : (
        <>
          <div className="roll">{learners.map((l) => (
            <button key={l.id} aria-pressed={current[l.id]} onClick={() => { setChanges({ ...changes, [l.id]: !current[l.id] }); setDone(false); }}>
              {l.learnerName}<span>{current[l.id] ? 'Here' : planned ? 'Away' : 'Not here'}</span>
            </button>
          ))}</div>
          {problem}
          <div className="stack">
            <button className="btn" disabled={busy || done || (!planned && here === 0)} onClick={store}>{busy ? 'Saving…' : done ? `Saved. ${here} here` : `Save, ${here} of ${learners.length} here`}</button>
            {saved && <button className="btn line" disabled={busy} onClick={remove}>Remove this class</button>}
          </div>
        </>
      )}
    </main>
  );
}

export function CheckIn({ ids: [id] }) {
  const { state, now, save, newId } = useStore();
  const { busy, run, problem } = useAction();
  const learner = state.learners.find((l) => l.id === id);
  const last = checkinsOf(state, id)[0];
  const only = learner?.subjects === 'physical_sciences' ? 'science' : 'maths';
  const [form, setForm] = useState({ feeling: '', markSubject: only, percent: '', testSubject: only, testDate: '', goal: last?.goal ?? '', plan: '', note: '' });
  const [checkinId] = useState(newId);
  const [message, setMessage] = useState('');
  const set = (change) => setForm((f) => ({ ...f, ...change }));
  if (!learner) return <Missing back="learners" />;
  if (message) return <main><Head title="Check-in saved" /><Message learner={learner} text={message} onDone={() => go(`learner/${id}`)} /></main>;

  async function submit(event) {
    event.preventDefault();
    const record = {
      learnerId: id, date: now, feeling: form.feeling, goal: form.goal.trim(), plan: form.plan.trim(), note: form.note.trim(),
      mark: form.percent === '' ? null : { subject: form.markSubject, percent: Number(form.percent) },
      test: form.testDate ? { subject: form.testSubject, date: form.testDate } : null,
    };
    const ok = await run(async () => {
      if (!form.feeling) throw new Error('Choose how it is going.');
      await save([['set', 'checkins', checkinId, record]]);
    });
    if (ok) setMessage(checkinMessage(learner, record));
  }
  const subject = (key, label) => learner.subjects === 'both'
    && <Pick label={label} value={form[key]} options={Object.entries(SUBJECT)} onChange={(v) => set({ [key]: v })} />;
  const text = (key, label, props) => <label>{label}<textarea rows={2} maxLength={500} value={form[key]} onChange={(e) => set({ [key]: e.target.value })} {...props} /></label>;
  return (
    <main>
      <Head title={`Check in: ${learner.learnerName.split(' ')[0]}`} back={`learner/${id}`} />
      {last && <p>Last time, {dateName(last.date)}: {FEELING[last.feeling].toLowerCase()}.{last.plan && ` Agreed: ${last.plan}`}</p>}
      <form className="stack" onSubmit={submit}>
        <div><b>How is it going?</b><Pick label="How is it going?" value={form.feeling} options={[['good', 'Well'], ['ok', 'Okay'], ['hard', 'Hard']]} onChange={(feeling) => set({ feeling })} /></div>
        <div><b>Last mark</b>{subject('markSubject', 'Mark subject')}<label className="gap">{SUBJECT[form.markSubject]}, %<input type="number" inputMode="numeric" min="0" max="100" step="1" value={form.percent} onChange={(e) => set({ percent: e.target.value })} /></label></div>
        <div><b>Next test or exam</b>{subject('testSubject', 'Test subject')}<label className="gap">{SUBJECT[form.testSubject]}, date<input type="date" min={now} value={form.testDate} onChange={(e) => set({ testDate: e.target.value })} /></label></div>
        {text('goal', 'Their goal', { placeholder: '60% in June' })}
        {text('plan', 'What we agreed')}
        {text('note', 'Private note (not sent)')}
        {problem}
        <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
      </form>
    </main>
  );
}
