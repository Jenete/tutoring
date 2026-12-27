// The rules for money, attendance and check-ins. No database code here, so all of it can be tested.
//
// `state` holds lists of records, each with an id:
//   learners, invoices, payments, attendance, checkins, and settings (bank details, or null).
// Functions that change something return a list of operations: [action, collection, id, data].
import { site } from '../config/site.js';
import { addMonths, daysBetween, monthOf, weekday } from './dates.js';
import { halves, monthlyFee } from './fees.js';

const sum = (numbers) => numbers.reduce((a, b) => a + b, 0);
const byDate = (key) => (a, b) => (a[key] < b[key] ? 1 : a[key] > b[key] ? -1 : 0);
export const of = (list, learnerId) => list.filter((x) => x.learnerId === learnerId);

// ---------- Money
export const learnerNumber = (n) => `STH-${String(n).padStart(3, '0')}`;
export const invoiceId = (learnerId, month) => `${learnerId}_${month}`;
export const invoiceNumber = (n, month) => `${learnerNumber(n)}-${month.slice(2).replace('-', '')}`;
export const total = (invoice) => sum(invoice.items.map((item) => item.amount));
export const paid = (invoice, payments) =>
  sum(payments.filter((p) => !p.cancelled).map((p) => p.parts[invoice.id] ?? 0));
export const owed = (invoice, payments) => total(invoice) - paid(invoice, payments) - (invoice.moved?.amount ?? 0);
export const owedBy = (state, learnerId) => sum(of(state.invoices, learnerId).map((i) => owed(i, state.payments)));

export const dueDate = (month, now) => {
  const due = `${month}-${String(site.dueDay).padStart(2, '0')}`;
  return due < now ? now : due; // an invoice made late is due the day it is made
};
export const firstMonth = (now) => (monthOf(now) > site.start.firstMonth ? monthOf(now) : site.start.firstMonth);

function buildInvoice(state, learner, month, now, extra = []) {
  const catchUps = of(state.invoices, learner.id).flatMap((i) =>
    (i.moved?.parts ?? []).filter((p) => p.month === month).map((p) => ({ kind: 'catchup', month: i.month, amount: p.amount })));
  return {
    learnerId: learner.id,
    number: invoiceNumber(learner.number, month),
    month,
    due: dueDate(month, now),
    madeOn: now,
    items: [{ kind: 'fee', subjects: learner.subjects, amount: monthlyFee(learner.subjects) }, ...extra, ...catchUps],
  };
}

export function accept(state, registration, { month, joining, lang, shareId, now }) {
  const { id, parentName, phone, learnerName, school, grade, subjects, tabletInterest } = registration;
  const learner = {
    parentName, phone, learnerName, school, grade, subjects, tabletInterest, lang, shareId,
    number: Math.max(0, ...state.learners.map((l) => l.number)) + 1,
    active: true, joinedOn: now, firstMonth: month,
  };
  const extra = joining > 0 ? [{ kind: 'joining', amount: joining }] : [];
  // The learner keeps the registration's id, so accepting twice cannot make two learners.
  return [
    ['set', 'learners', id, learner],
    ['set', 'invoices', invoiceId(id, month), buildInvoice(state, { id, ...learner }, month, now, extra)],
  ];
}

export const needInvoice = (state, month) =>
  state.learners.filter((l) => l.active && l.firstMonth <= month && !state.invoices.some((i) => i.id === invoiceId(l.id, month)));
export const makeInvoices = (state, month, now) =>
  needInvoice(state, month).map((l) => ['set', 'invoices', invoiceId(l.id, month), buildInvoice(state, l, month, now)]);

// One payment can cover several invoices. The oldest is paid first.
export function pay(state, learner, { id, amount, method, paidBy, paidOn }) {
  if (!Number.isInteger(amount) || amount <= 0) throw new Error('Type an amount in whole rands.');
  if (amount > owedBy(state, learner.id)) throw new Error('That is more than they owe.');
  let left = amount;
  const parts = {};
  for (const invoice of of(state.invoices, learner.id).sort(byDate('month')).reverse()) {
    const part = Math.min(left, owed(invoice, state.payments));
    if (part > 0) parts[invoice.id] = part;
    left -= Math.max(0, part);
  }
  const count = of(state.payments, learner.id).length + 1;
  return ['set', 'payments', id, {
    learnerId: learner.id, number: `${learnerNumber(learner.number)}-R${count}`,
    amount, method, paidBy, paidOn, parts, cancelled: false,
  }];
}

// A catch-up is finished once both later invoices exist and are paid.
export const catchUpOpen = (state, learnerId) =>
  of(state.invoices, learnerId).some((i) => (i.moved?.parts ?? []).some((part) => {
    const later = state.invoices.find((x) => x.id === invoiceId(learnerId, part.month));
    return !later || owed(later, state.payments) > 0;
  }));

export function splitMissed(state, invoice) {
  if (catchUpOpen(state, invoice.learnerId)) throw new Error('One catch-up at a time. Talk to the parent.');
  const amount = owed(invoice, state.payments);
  if (amount <= 0) throw new Error('Nothing is owed on this invoice.');
  const last = of(state.invoices, invoice.learnerId).map((i) => i.month).sort().at(-1);
  const parts = halves(amount).map((half, i) => ({ month: addMonths(last, i + 1), amount: half })).filter((p) => p.amount);
  return ['update', 'invoices', invoice.id, { moved: { amount, parts } }];
}

// ---------- Classes
export const classOn = (date, grade) => site.classes[grade].find((c) => c.day === weekday(date)) ?? null;
const takes = (learner, subject) => subject === 'both' || learner.subjects === 'both'
  || learner.subjects === (subject === 'science' ? 'physical_sciences' : 'maths');

// Learners to show for a class. On a day with no planned class everyone is listed, starting as "away".
export function classList(state, date, grade) {
  const planned = classOn(date, grade);
  const saved = state.attendance.find((a) => a.id === `${date}_${grade}`);
  const learners = state.learners
    .filter((l) => (saved && l.id in saved.marks) || (l.active && l.grade === grade && (!planned || takes(l, planned.subject))))
    .sort((a, b) => a.learnerName.localeCompare(b.learnerName));
  const marks = Object.fromEntries(learners.map((l) => [l.id, saved ? saved.marks[l.id] === true : Boolean(planned)]));
  return { planned, saved: Boolean(saved), learners, marks };
}
export function saveClass(date, grade, marks, planned) {
  // Nobody is "away" from an extra class: record only who came.
  const kept = planned ? marks : Object.fromEntries(Object.entries(marks).filter(([, here]) => here));
  return ['set', 'attendance', `${date}_${grade}`, { date, grade, marks: kept }];
}
export const attendanceOf = (state, learnerId, month = '') =>
  state.attendance.filter((a) => a.date.startsWith(month) && learnerId in a.marks)
    .map((a) => ({ date: a.date, here: a.marks[learnerId] })).sort(byDate('date')).reverse();

// ---------- Check-ins
export const checkinsOf = (state, learnerId) => of(state.checkins, learnerId).sort((a, b) =>
  byDate('date')(a, b) || (b.createdAt?.seconds ?? Infinity) - (a.createdAt?.seconds ?? Infinity) || 0);

// Compares the newest mark in each subject with the one before it.
export function markDrop(state, learnerId) {
  const marks = checkinsOf(state, learnerId).filter((c) => c.mark).map((c) => c.mark);
  for (const subject of ['maths', 'science']) {
    const [newest, before] = marks.filter((m) => m.subject === subject);
    if (before && before.percent - newest.percent >= 10) return { subject, from: before.percent, to: newest.percent };
  }
  return null;
}

// Why this learner needs a check-in now, or null.
export function checkinDue(state, learner, now) {
  const all = checkinsOf(state, learner.id);
  const since = daysBetween(all[0]?.date ?? learner.joinedOn, now);
  const test = all.map((c) => c.test).find((t) => t && t.date >= now && daysBetween(now, t.date) <= 7);
  if (test && since > 2) return { reason: 'test', test };
  return since >= 28 ? { reason: all.length ? 'time' : 'first' } : null;
}

// Learners whose parent should hear from you, with the reasons.
export function concerns(state, learner, now) {
  const out = [];
  const late = sum(of(state.invoices, learner.id).filter((i) => i.due < now).map((i) => Math.max(0, owed(i, state.payments))));
  if (late) out.push({ kind: 'late', amount: late });
  const recent = attendanceOf(state, learner.id).filter((a) => daysBetween(a.date, now) <= 31);
  const missed = recent.filter((a) => !a.here).length;
  if (recent.length >= 4 && missed / recent.length > 0.2) out.push({ kind: 'missed', missed, of: recent.length });
  const drop = markDrop(state, learner.id);
  if (drop) out.push({ kind: 'drop', ...drop });
  if (checkinsOf(state, learner.id)[0]?.feeling === 'hard') out.push({ kind: 'hard' });
  return out;
}

// ---------- The parent's page
export const shortName = (name) => {
  const [first, ...rest] = name.trim().split(/\s+/);
  return rest.length ? `${first} ${rest.at(-1)[0]}.` : first;
};
export const reference = (learnerName) => `${learnerName.trim().replace(/\s+/g, ' ')} tutoring`;

// The only record a parent can open. Check-ins, phone numbers and school are deliberately left out.
export function sharedPage(state, learner) {
  const months = [...new Set(attendanceOf(state, learner.id).map((a) => monthOf(a.date)))].slice(-2);
  return {
    learner: shortName(learner.learnerName), grade: learner.grade, lang: learner.lang,
    reference: reference(learner.learnerName), payTo: state.settings,
    invoices: of(state.invoices, learner.id).sort(byDate('month')).map((i) => ({
      number: i.number, month: i.month, due: i.due, items: i.items, moved: i.moved ?? null,
      paid: paid(i, state.payments), owed: owed(i, state.payments),
    })),
    payments: of(state.payments, learner.id).filter((p) => !p.cancelled).sort(byDate('paidOn'))
      .map(({ number, amount, method, paidOn }) => ({ number, amount, method, paidOn })),
    attendance: months.map((month) => ({ month, classes: attendanceOf(state, learner.id, month) })),
  };
}

export function apply(state, operations) {
  const next = { ...state };
  for (const [action, name, id, data] of operations) {
    if (!Array.isArray(next[name])) continue;
    const old = next[name].find((x) => x.id === id);
    next[name] = next[name].filter((x) => x.id !== id);
    if (action !== 'delete') next[name] = [...next[name], { ...(action === 'update' ? old : {}), ...data, id }];
  }
  return next;
}

// Adds an update of each affected parent's page, so it is saved together with the change itself.
export function withPages(state, operations, learnerIds) {
  const next = apply(state, operations);
  const pages = next.learners.filter((l) => learnerIds.includes(l.id))
    .map((l) => ['set', 'shared', l.shareId, sharedPage(next, l)]);
  return [...operations, ...pages];
}

// Catch-up amounts not on an invoice yet. Check this before a learner leaves.
export const stillToCome = (state, learnerId) =>
  sum(of(state.invoices, learnerId).flatMap((i) => i.moved?.parts ?? [])
    .filter((p) => !state.invoices.some((i) => i.id === invoiceId(learnerId, p.month))).map((p) => p.amount));

export const canRemove = (state, invoice) => !invoice.moved && paid(invoice, state.payments) === 0;

// Deletes every record about a learner, including the registration and the parent's page.
export const removeLearner = (state, learner) => [
  ...['invoices', 'payments', 'checkins'].flatMap((name) => of(state[name], learner.id).map((x) => ['delete', name, x.id])),
  ...state.attendance.filter((a) => learner.id in a.marks).map((a) => {
    const { [learner.id]: gone, ...marks } = a.marks;
    return ['set', 'attendance', a.id, { date: a.date, grade: a.grade, marks }];
  }),
  ['delete', 'shared', learner.shareId],
  ['delete', 'learners', learner.id],
  ['delete', 'registrations', learner.id],
];
