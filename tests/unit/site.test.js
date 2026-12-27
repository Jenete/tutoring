import { describe, expect, it } from 'vitest';
import { site } from '../../src/config/site.js';
import { addMonths, dateName, dayName, today } from '../../src/lib/dates.js';
import { halves, monthlyFee, rand, tabletOrdersOpen } from '../../src/lib/fees.js';
import { checkinMessage, receiptMessage, welcomeMessage } from '../../src/lib/messages.js';
import {
  accept, apply, attendanceOf, catchUpOpen, checkinDue, classList, concerns, dueDate, firstMonth, makeInvoices, markDrop,
  owed, owedBy, pay, reference, removeLearner, saveClass, sharedPage, shortName, splitMissed, stillToCome, total, withPages,
} from '../../src/lib/records.js';
import { normalisePhone, toRecord, validate, whatsapp } from '../../src/lib/registration.js';
import { fill, words } from '../../src/lib/words.js';

const form = { parentName: ' Nomsa Test ', phone: '082 000 0000', learnerName: 'Sipho Test', school: 'Test School', grade: 12, subjects: 'both', tablet: false, consent: true };
const empty = { learners: [], invoices: [], payments: [], attendance: [], checkins: [], settings: { bank: 'Bank', account: '1', cell: '' } };
const join = (state, id, change = {}, options = {}) => apply(state, accept(state, { id, ...toRecord({ ...form, ...change }) },
  { month: '2027-02', joining: 80, lang: 'en', shareId: `share-${id}`, now: '2027-01-20', ...options }));
const inv = (state, id) => state.invoices.find((i) => i.id === id);
const payNow = (state, id, amount, n = 1) => apply(state, [pay(state, state.learners.find((l) => l.id === id), { id: `p${n}`, amount, method: 'EFT', paidBy: 'Nomsa', paidOn: '2027-02-04' })]);

describe('website', () => {
  it('uses the agreed prices', () => {
    expect([monthlyFee('both'), monthlyFee('maths'), monthlyFee('physical_sciences')]).toEqual([550, 400, 400]);
    expect(rand(site.tablet.deposit + site.tablet.monthly * site.tablet.months)).toBe('R1,950');
    expect(halves(400)).toEqual([200, 200]);
    expect(halves(75)).toEqual([38, 37]);
  });
  it('keeps tablet orders closed until both terms are settled', () => {
    const open = (leavingPolicy, firstBatchNote) => tabletOrdersOpen({ tablet: { leavingPolicy, firstBatchNote } });
    expect([open(null, null), open('x', null), open(null, ''), open('x', '')]).toEqual([false, false, false, true]);
  });
  it('has every phrase in both languages, with the same blanks', () => {
    expect(Object.keys(words.xh).sort()).toEqual(Object.keys(words.en).sort());
    const blanks = (t) => [...String(t).matchAll(/\{\d\}/g)].map(String).sort();
    for (const key of Object.keys(words.en)) expect(blanks(words.xh[key]), key).toEqual(blanks(words.en[key]));
    expect(fill('{0} of {1}', 1, 2)).toBe('1 of 2');
  });
});

describe('registration', () => {
  it('accepts the usual ways of writing a number', () => {
    for (const n of ['0820000000', '082 000 0000', '+27 82 000 0000', '27820000000']) expect(normalisePhone(n)).toBe('+27820000000');
    for (const n of ['', '082000000', '08200000000', '+44 7700 900000']) expect(normalisePhone(n)).toBeNull();
  });
  it('points out what is missing', () => {
    expect(validate(form)).toEqual({});
    expect(validate({ ...form, parentName: ' ', phone: '12', consent: false })).toEqual({ parentName: 'empty', phone: 'phone', consent: 'consent' });
  });
  it('builds links', () => {
    expect(whatsapp('+27820000000', 'a & b')).toBe('https://wa.me/27820000000?text=a%20%26%20b');
  });
});

describe('dates', () => {
  it('uses South African time and plain months', () => {
    expect(today(new Date('2027-02-28T22:30:00Z'))).toBe('2027-03-01');
    expect(addMonths('2027-11', 2)).toBe('2028-01');
    expect(dateName('2027-03-05')).toBe('5 March 2027');
    expect(dateName('2027-03-05', 'xh')).toBe('5 Matshi 2027');
    expect(dayName('2027-03-03')).toBe('Wednesday 3 March');
  });
  it('makes fees due on the 5th, never in the past', () => {
    expect(dueDate('2027-02', '2027-01-20')).toBe('2027-02-05');
    expect(dueDate('2027-02', '2027-02-05')).toBe('2027-02-05');
    expect(dueDate('2027-02', '2027-02-20')).toBe('2027-02-20');
    expect([firstMonth('2027-01-20'), firstMonth('2027-04-02')]).toEqual(['2027-02', '2027-04']);
  });
});

describe('money', () => {
  it('accepting makes a learner and a first invoice', () => {
    const s = join(join(empty, 'a'), 'b', { subjects: 'maths' }, { joining: 0 });
    expect(s.learners.map((l) => l.number)).toEqual([1, 2]);
    expect(inv(s, 'a_2027-02')).toMatchObject({ number: 'STH-001-2702', due: '2027-02-05' });
    expect([total(inv(s, 'a_2027-02')), total(inv(s, 'b_2027-02'))]).toEqual([630, 400]);
  });
  it('makes each monthly invoice once, for active learners only', () => {
    let s = join(join(empty, 'a'), 'b');
    s = apply(s, [['update', 'learners', 'b', { active: false }]]);
    expect(makeInvoices(s, '2027-01', '2027-01-20')).toEqual([]);
    s = apply(s, makeInvoices(s, '2027-03', '2027-02-25'));
    expect(s.invoices.map((i) => i.id).sort()).toEqual(['a_2027-02', 'a_2027-03', 'b_2027-02']);
    expect(total(inv(s, 'a_2027-03'))).toBe(550);
    expect(makeInvoices(s, '2027-03', '2027-02-25')).toEqual([]);
  });
  it('pays the oldest invoice first and refuses bad amounts', () => {
    let s = join(empty, 'a');
    s = apply(s, makeInvoices(s, '2027-03', '2027-02-25'));
    s = payNow(s, 'a', 700);
    expect([owed(inv(s, 'a_2027-02'), s.payments), owed(inv(s, 'a_2027-03'), s.payments)]).toEqual([0, 480]);
    for (const bad of [0, -5, 1.5, NaN, 481]) expect(() => payNow(s, 'a', bad, 2)).toThrow();
    s = apply(s, [['update', 'payments', 'p1', { cancelled: true }]]);
    expect(owedBy(s, 'a')).toBe(1180);
    expect(pay(s, s.learners[0], { id: 'x', amount: 10 })[3].number).toBe('STH-001-R2');
  });
  it('splits a missed R400 as R600, then R600, then R400', () => {
    let s = payNow(join(empty, 'a', { subjects: 'maths' }), 'a', 80);
    s = apply(s, [splitMissed(s, inv(s, 'a_2027-02'))]);
    expect(owedBy(s, 'a')).toBe(0);
    for (const m of ['2027-03', '2027-04', '2027-05']) s = apply(s, makeInvoices(s, m, '2027-02-25'));
    expect(['03', '04', '05'].map((m) => total(inv(s, `a_2027-${m}`)))).toEqual([600, 600, 400]);
  });
  it('allows one catch-up at a time', () => {
    let s = join(empty, 'a');
    s = apply(s, [splitMissed(s, inv(s, 'a_2027-02'))]);
    s = apply(s, makeInvoices(s, '2027-03', '2027-02-25'));
    expect(() => splitMissed(s, inv(s, 'a_2027-03'))).toThrow('One catch-up');
    s = apply(s, makeInvoices(s, '2027-04', '2027-03-25'));
    s = payNow(s, 'a', owedBy(s, 'a'));
    expect(catchUpOpen(s, 'a')).toBe(false);
  });
});

describe('classes', () => {
  const s = join(join(join(empty, 'a'), 'm', { subjects: 'maths' }), 'e', { grade: 11 });
  it('lists who should be there', () => {
    const ids = (date, grade) => classList(s, date, grade).learners.map((l) => l.id).sort();
    expect(ids('2027-02-01', 12)).toEqual(['a', 'm']); // Monday, Maths
    expect(ids('2027-02-06', 12)).toEqual(['a']); // Saturday, Science
    expect(ids('2027-02-02', 11)).toEqual(['e']);
  });
  it('counts nobody as away from an extra class', () => {
    const extra = classList(s, '2027-02-07', 12);
    expect(extra).toMatchObject({ planned: null, marks: { a: false, m: false } });
    expect(saveClass('2027-02-07', 12, { a: true, m: false }, extra.planned)[3].marks).toEqual({ a: true });
  });
  it('remembers a saved class', () => {
    const next = apply(s, [saveClass('2027-02-01', 12, { a: true, m: false }, {})]);
    expect(classList(next, '2027-02-01', 12)).toMatchObject({ saved: true, marks: { a: true, m: false } });
    expect(attendanceOf(next, 'm', '2027-02')).toEqual([{ date: '2027-02-01', here: false }]);
  });
});

describe('check-ins', () => {
  const add = (state, id, date, data) => apply(state, [['set', 'checkins', id, { learnerId: 'a', date, feeling: 'good', ...data }]]);
  it('asks for one after four weeks, or in the week of a test', () => {
    let s = join(empty, 'a');
    const due = (now) => checkinDue(s, s.learners[0], now)?.reason ?? null;
    expect([due('2027-01-25'), due('2027-02-17')]).toEqual([null, 'first']);
    s = add(s, 'c1', '2027-02-17', { test: { subject: 'maths', date: '2027-03-05' } });
    expect([due('2027-02-20'), due('2027-03-01'), due('2027-03-06'), due('2027-03-17')]).toEqual([null, 'test', null, 'time']);
  });
  it('notices a drop of 10 or more in the same subject', () => {
    let s = add(join(empty, 'a'), 'c1', '2027-02-17', { mark: { subject: 'maths', percent: 65 } });
    s = add(s, 'c2', '2027-03-01', { mark: { subject: 'science', percent: 40 } });
    expect(markDrop(s, 'a')).toBeNull();
    s = add(s, 'c3', '2027-03-20', { mark: { subject: 'maths', percent: 55 }, feeling: 'hard' });
    expect(markDrop(s, 'a')).toEqual({ subject: 'maths', from: 65, to: 55 });
    expect(concerns(s, s.learners[0], '2027-03-20').map((c) => c.kind)).toEqual(['late', 'drop', 'hard']);
    expect(concerns(s, s.learners[0], '2027-02-05').some((c) => c.kind === 'late')).toBe(false); // not late on the due day
  });
  it('never sends the private note', () => {
    const c = { date: '2027-03-01', feeling: 'ok', goal: '60%', plan: 'Past papers', note: 'SECRET' };
    for (const lang of ['en', 'xh']) {
      const text = checkinMessage({ ...form, lang }, c);
      expect(text).toContain('Past papers');
      expect(text).not.toContain('SECRET');
    }
  });
});

describe('deleting', () => {
  it('leaves nothing about the learner behind', () => {
    let s = payNow(join(join(empty, 'a'), 'b'), 'a', 100);
    s = apply(s, [saveClass('2027-02-01', 12, { a: true, b: false }, {}), ['set', 'checkins', 'c', { learnerId: 'a', date: '2027-02-02', feeling: 'ok' }]]);
    const ops = removeLearner(s, s.learners.find((l) => l.id === 'a'));
    const after = apply(s, ops);
    expect(after.learners.map((l) => l.id)).toEqual(['b']);
    expect([after.payments, after.checkins, after.invoices.map((i) => i.learnerId), after.attendance[0].marks]).toEqual([[], [], ['b'], { b: false }]);
    expect(ops).toEqual(expect.arrayContaining([['delete', 'shared', 'share-a'], ['delete', 'registrations', 'a']]));
  });
  it('remembers a catch-up that is not on an invoice yet', () => {
    let s = join(empty, 'a');
    s = apply(s, [splitMissed(s, inv(s, 'a_2027-02'))]);
    expect(stillToCome(s, 'a')).toBe(630);
    expect(stillToCome(apply(s, makeInvoices(s, '2027-03', '2027-02-25')), 'a')).toBe(315);
  });
});

describe('what a parent can open', () => {
  it('leaves out private details', () => {
    let s = payNow(join(empty, 'a'), 'a', 100);
    s = apply(s, [['set', 'checkins', 'c', { learnerId: 'a', date: '2027-02-02', feeling: 'hard', note: 'SECRET' }], saveClass('2027-02-01', 12, { a: true }, {})]);
    const page = sharedPage(s, s.learners[0]);
    expect(page).toMatchObject({ learner: 'Sipho T.', reference: 'Sipho Test tutoring', payTo: empty.settings, payments: [{ amount: 100 }], attendance: [{ month: '2027-02', classes: [{ here: true }] }] });
    expect(page.invoices[0]).toMatchObject({ paid: 100, owed: 530 });
    expect(JSON.stringify(page)).not.toMatch(/SECRET|2782|Test School|Nomsa/);
  });
  it('is updated together with the change', () => {
    const s = join(empty, 'a');
    const ops = withPages(s, [pay(s, s.learners[0], { id: 'p', amount: 630, method: 'EFT', paidBy: 'N', paidOn: '2027-02-01' })], ['a']);
    expect(ops.at(-1)[2]).toBe('share-a');
    expect(ops.at(-1)[3].invoices[0].owed).toBe(0);
  });
  it('shortens names and writes messages in the parent’s language', () => {
    expect([shortName('Sipho van der Merwe'), shortName('Sipho'), reference(' Sipho  Test ')]).toEqual(['Sipho M.', 'Sipho', 'Sipho Test tutoring']);
    const l = { ...form, lang: 'xh' };
    expect(welcomeMessage(l, 630, '2027-02-05', 'LINK')).toMatch(/^Molo Nomsa\.[^]*R630[^]*LINK/);
    expect(receiptMessage({ ...l, lang: 'en' }, { amount: 550, paidOn: '2027-03-03', number: 'X' }, 'LINK')).toContain('We got R550 on 3 March 2027.');
  });
});
