// Today, money, payments, stats and settings.
import { useState } from 'react';
import { grades } from '../config/site.js';
import { addMonths, dayName, monthName, monthOf, shortDate } from '../lib/dates.js';
import { rand } from '../lib/fees.js';
import { invoiceMessage, receiptMessage, reminderMessage } from '../lib/messages.js';
import {
  attendanceOf, checkinDue, checkinsOf, classOn, concerns, makeInvoices, needInvoice, owed, owedBy, paid, pay, total,
} from '../lib/records.js';
import { Icon, Pick } from '../ui.jsx';
import { Head, Message, Row, Send, go, parentLink, useAction, useStore } from './parts.jsx';

const byName = (a, b) => a.learnerName.localeCompare(b.learnerName);
const sum = (numbers) => numbers.reduce((a, b) => a + b, 0);
const percent = (part, whole) => (whole ? `${Math.round((part / whole) * 100)}%` : 'None yet');
const SUBJECT = { maths: 'Maths', science: 'Science' };
export const isOpen = (r, state) => !['confirmed', 'declined'].includes(r.status) && !state.learners.some((l) => l.id === r.id);

export const concernText = (c) => ({
  late: () => `${rand(c.amount)} is late`,
  missed: () => `Missed ${c.missed} of the last ${c.of} classes`,
  drop: () => `${SUBJECT[c.subject]} went from ${c.from}% to ${c.to}%`,
  hard: () => 'Is finding it hard',
}[c.kind]());
const dueText = (d) => ({ first: 'First check-in', time: 'Four weeks since the last one', test: d.test && `${SUBJECT[d.test.subject]} test on ${shortDate(d.test.date)}` }[d.reason]);

const Calls = ({ state, now }) => {
  const calls = state.learners.filter((l) => l.active).sort(byName).map((l) => [l, concerns(state, l, now)]).filter(([, c]) => c.length);
  return calls.length > 0 && (
    <section><h2>Parents to call</h2><ul className="lines">{calls.map(([l, c]) => (
      <Row key={l.id} href={`learner/${l.id}`} title={l.learnerName} detail={c.map(concernText).join('. ')}>
        <a className="round" href={`tel:${l.phone}`} aria-label={`Call ${l.parentName}`}>Call</a>
      </Row>
    ))}</ul></section>
  );
};

export function Today() {
  const { state, now } = useStore();
  const classes = grades.map((grade) => [grade, classOn(now, grade)]).filter(([, c]) => c);
  const fresh = state.registrations.filter((r) => isOpen(r, state));
  const active = state.learners.filter((l) => l.active).sort(byName);
  const checks = active.map((l) => [l, checkinDue(state, l, now)]).filter(([, d]) => d);
  // From a week before the month starts, remind that invoices are needed.
  const next = addMonths(monthOf(now), 1);
  const month = [monthOf(now), ...(Number(now.slice(8)) >= 24 ? [next] : [])].find((m) => needInvoice(state, m).length);
  const nothing = !classes.length && !fresh.length && !checks.length && !month;
  return (
    <main>
      <Head title="Today"><a className="plain" href="#settings">Settings</a></Head>
      <p>{dayName(now)}</p>
      <div className="stack">
        {!state.settings && <div className="notice"><p>Parents cannot see how to pay yet.</p><a className="btn" href="#settings">Add bank details</a></div>}
        <div>
          {classes.map(([grade, c]) => {
            const done = state.attendance.some((a) => a.id === `${now}_${grade}`);
            return (
              <div className="card" key={grade}>
                <strong>Grade {grade}</strong>{c.subject === 'both' ? 'Science and Maths' : SUBJECT[c.subject]}, {c.time ?? `${c.hours} hours`}
                <a className="btn" href={`#classes/${now}/${grade}`}>{done ? <><Icon name="check" />Attendance saved</> : 'Mark attendance'}</a>
              </div>
            );
          })}
        </div>
        {month && <a className="btn line" href={`#money/${month}`}>Make {monthName(month)} invoices</a>}
      </div>
      {nothing && <p className="lead">Nothing waiting.</p>}
      {fresh.length > 0 && <section><h2>New registrations</h2><ul className="lines">{fresh.map((r) => (
        <Row key={r.id} href={`registration/${r.id}`} title={r.learnerName} detail={`Grade ${r.grade}, ${r.school}`} end="Open" />
      ))}</ul></section>}
      {checks.length > 0 && <section><h2>Check in with</h2><ul className="lines">{checks.map(([l, d]) => (
        <Row key={l.id} href={`checkin/${l.id}`} title={l.learnerName} detail={dueText(d)} end="Check in" />
      ))}</ul></section>}
      <Calls state={state} now={now} />
    </main>
  );
}

const MonthNav = ({ screen, month, last }) => (
  <div className="duo">
    <a className="btn line" href={`#${screen}/${addMonths(month, -1)}`}>{monthName(addMonths(month, -1)).slice(0, -5)}</a>
    {month < last && <a className="btn line" href={`#${screen}/${addMonths(month, 1)}`}>{monthName(addMonths(month, 1)).slice(0, -5)}</a>}
  </div>
);

export function Money({ ids: [chosen] }) {
  const { state, now, save } = useStore();
  const { busy, run, problem } = useAction();
  const month = /^\d{4}-\d\d$/.test(chosen) ? chosen : monthOf(now);
  const name = (id) => state.learners.find((l) => l.id === id);
  const rows = state.invoices.filter((i) => i.month === month && name(i.learnerId))
    .map((i) => ({ i, l: name(i.learnerId), left: owed(i, state.payments), got: paid(i, state.payments) })).sort((a, b) => byName(a.l, b.l));
  const [got, left] = [sum(rows.map((r) => r.got)), sum(rows.map((r) => r.left))];
  const need = needInvoice(state, month);
  const make = () => run(() => save(makeInvoices(state, month, now), need.map((l) => l.id)));
  return (
    <main className="full">
      <Head title={monthName(month)}><a className="btn" href="#payment">Add payment</a></Head>
      <MonthNav screen="money" month={month} last={addMonths(monthOf(now), 1)} />
      {problem}
      {need.length > 0 && <div className="stack"><button className="btn" disabled={busy} onClick={make}>{busy ? 'Saving…' : `Make ${need.length} invoice${need.length > 1 ? 's' : ''}`}</button></div>}
      {rows.length === 0 ? <p className="lead stack">No invoices for this month.</p> : (
        <>
          <div className="split stack"><span><strong>{rand(got)}</strong> paid</span><span className="red"><strong>{rand(left)}</strong> owed</span></div>
          <div className="meter"><div style={{ width: `${got + left ? (got / (got + left)) * 100 : 0}%` }} /></div>
          <ul className="lines">{rows.map(({ i, l, left: owes, got: has }) => {
            const last = state.payments.filter((p) => !p.cancelled && p.parts[i.id]).sort((a, b) => (a.paidOn < b.paidOn ? 1 : -1))[0];
            const text = owes === 0 && last ? receiptMessage(l, last, parentLink(l))
              : i.due < now ? reminderMessage(l, owes, parentLink(l)) : invoiceMessage(l, owes, i.due, parentLink(l));
            return (
              <Row key={i.id} href={`learner/${l.id}`} title={l.learnerName}
                detail={`${rand(total(i))}. ${last ? `${rand(has)} on ${shortDate(last.paidOn)}, ${last.method}` : i.moved ? 'Moved to later months' : `Due ${shortDate(i.due)}`}`}
                end={owes ? <span className="red">Owes {rand(owes)}</span> : i.moved ? 'Moved' : 'Paid'}>
                <Send to={l.phone} text={text} className="round"><span className="sr">Send {l.parentName} a message</span></Send>
              </Row>
            );
          })}</ul>
        </>
      )}
    </main>
  );
}

export function Payment({ ids: [chosen] }) {
  const { state, now, save, newId } = useStore();
  const { busy, run, problem } = useAction();
  const owing = state.learners.filter((l) => owedBy(state, l.id) > 0).sort(byName);
  const [id, setId] = useState(owing.some((l) => l.id === chosen) ? chosen : '');
  const learner = state.learners.find((l) => l.id === id);
  const [form, setForm] = useState({ method: 'EFT', paidOn: now });
  const [saved, setSaved] = useState(null); // the text of the receipt message
  const [paymentId] = useState(newId);
  const set = (change) => setForm((f) => ({ ...f, ...change }));
  const amount = form.amount ?? (learner ? String(owedBy(state, id)) : '');
  const paidBy = form.paidBy ?? learner?.parentName ?? '';

  async function submit(event) {
    event.preventDefault();
    let operation;
    const ok = await run(async () => {
      operation = pay(state, learner, { id: paymentId, amount: Number(amount), method: form.method, paidBy: paidBy.trim(), paidOn: form.paidOn });
      await save([operation], [id]);
    });
    if (ok) setSaved(receiptMessage(learner, operation[3], parentLink(learner)));
  }
  if (saved) return <main><Head title="Payment saved" /><Message learner={learner} text={saved} onDone={() => go(`learner/${id}`)} /></main>;
  if (!owing.length) return <main><Head title="Add a payment" back="money" /><p className="lead">Nobody owes anything. To take a payment early, make next month’s invoices first.</p></main>;
  return (
    <main>
      <Head title="Add a payment" back={chosen ? `learner/${chosen}` : 'money'} />
      <form className="stack" onSubmit={submit}>
        <label>Learner
          <select required value={id} onChange={(e) => { setId(e.target.value); set({ amount: undefined, paidBy: undefined }); }}>
            <option value="" disabled>Choose</option>
            {owing.map((l) => <option key={l.id} value={l.id}>{l.learnerName}, owes {rand(owedBy(state, l.id))}</option>)}
          </select>
        </label>
        <label>Amount in rand<input required inputMode="numeric" pattern="[0-9]+" value={amount} onChange={(e) => set({ amount: e.target.value })} /></label>
        <div><b>How</b><Pick label="How" value={form.method} options={[['EFT', 'EFT'], ['Cash', 'Cash'], ['Capitec Pay', 'Cell number']]} onChange={(method) => set({ method })} /></div>
        <label>Who paid<input required maxLength={100} value={paidBy} onChange={(e) => set({ paidBy: e.target.value })} /></label>
        <label>When<input required type="date" max={now} value={form.paidOn} onChange={(e) => set({ paidOn: e.target.value })} /></label>
        {problem}
        <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save payment'}</button>
      </form>
    </main>
  );
}

export function Stats({ ids: [chosen] }) {
  const { state, now } = useStore();
  const month = /^\d{4}-\d\d$/.test(chosen) ? chosen : monthOf(now);
  const active = state.learners.filter((l) => l.active).sort(byName);
  const invoices = state.invoices.filter((i) => i.month === month);
  const [got, left] = [sum(invoices.map((i) => paid(i, state.payments))), sum(invoices.map((i) => owed(i, state.payments)))];
  const rows = active.map((l) => {
    const all = attendanceOf(state, l.id, month);
    return { l, all: all.length, here: all.filter((a) => a.here).length };
  }).filter((r) => r.all);
  const checked = active.filter((l) => checkinsOf(state, l.id).some((c) => monthOf(c.date) === month)).length;
  const marks = active.flatMap((l) => ['maths', 'science'].map((subject) => {
    const list = checkinsOf(state, l.id).filter((c) => c.mark?.subject === subject).map((c) => c.mark.percent);
    return { l, subject, to: list[0], from: list.at(-1), n: list.length };
  })).filter((m) => m.n);
  return (
    <main className="full">
      <Head title={`Stats: ${monthName(month)}`} />
      <MonthNav screen="stats" month={month} last={monthOf(now)} />
      <div className="boxes">
        <div className="box"><strong>{active.length}</strong>learners now</div>
        <div className="box gold"><strong>{percent(got, got + left)}</strong>of fees paid</div>
        <div className="box gold"><strong>{percent(sum(rows.map((r) => r.here)), sum(rows.map((r) => r.all)))}</strong>came to class</div>
        <div className="box"><strong>{checked} of {active.length}</strong>checked in</div>
      </div>
      <div className="side">
        <div>
          <section><h2>Classes attended</h2>
            {rows.length ? <ul className="graph">{rows.map(({ l, all, here }) => (
              <li key={l.id} className={here / all < 0.8 ? 'low' : ''}><span>{l.learnerName.split(' ')[0]}</span><div><i style={{ width: `${(here / all) * 100}%` }} /></div><strong>{here} of {all}</strong></li>
            ))}</ul> : <p>No classes marked this month.</p>}
          </section>
          <section><h2>Marks, first to latest</h2>
            {marks.length ? <ul className="lines">{marks.map((m) => (
              <Row key={m.l.id + m.subject} href={`learner/${m.l.id}`} title={m.l.learnerName} detail={SUBJECT[m.subject]}
                end={m.n > 1 ? <span className={m.to < m.from ? 'red' : ''}>{m.from}% to {m.to}%</span> : `${m.to}%`} />
            ))}</ul> : <p>Marks you add in check-ins show here.</p>}
          </section>
        </div>
        <Calls state={state} now={now} />
      </div>
    </main>
  );
}

export function Settings() {
  const { state, save, leave } = useStore();
  const { busy, run, problem } = useAction();
  const [form, setForm] = useState({ bank: '', account: '', cell: '', ...state.settings });
  const [done, setDone] = useState(false);
  const input = (key, label, props) => (
    <label>{label}<input maxLength={60} value={form[key]} onChange={(e) => { setForm({ ...form, [key]: e.target.value }); setDone(false); }} {...props} /></label>
  );
  async function submit(event) {
    event.preventDefault();
    const payTo = { bank: form.bank.trim(), account: form.account.trim(), cell: form.cell.trim() };
    // Every parent's page shows these, so all of them are updated.
    if (await run(() => save([['set', 'settings', 'payTo', payTo]], state.learners.map((l) => l.id)))) setDone(true);
  }
  return (
    <main>
      <Head title="Settings" back="today" />
      <p>Parents see this on their invoice link, and nowhere else.</p>
      <form className="stack" onSubmit={submit}>
        {input('bank', 'Bank and account type', { required: true, placeholder: 'Capitec savings' })}
        {input('account', 'Account number', { required: true, inputMode: 'numeric' })}
        {input('cell', 'Cell number linked to the account (optional)', { type: 'tel' })}
        {problem}
        {done && <p role="status"><strong>Saved.</strong></p>}
        <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
      </form>
      <div className="stack"><button className="btn line" onClick={leave}>Sign out</button></div>
    </main>
  );
}
export { SUBJECT, byName };
