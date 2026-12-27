// WhatsApp messages you send to parents. You always see the message before you send it.
import { site } from '../config/site.js';
import { dateName } from './dates.js';
import { rand } from './fees.js';

const first = (name) => name.trim().split(/\s+/)[0];
const make = (learner, en, xh) =>
  [learner.lang === 'xh' ? `Molo ${first(learner.parentName)}.` : `Hello ${first(learner.parentName)}.`,
    ...(learner.lang === 'xh' ? xh : en), '', `${site.tutor}, STEMHub`].join('\n');

export const welcomeMessage = (l, amount, due, link) => make(l,
  [`${first(l.learnerName)} has a place at STEMHub.`, '', `Invoice: ${rand(amount)}, due ${dateName(due)}`, link],
  [`U-${first(l.learnerName)} unendawo eSTEMHub.`, '', `I-invoyisi: ${rand(amount)}, umhla: ${dateName(due, 'xh')}`, link]);
export const invoiceMessage = (l, amount, due, link) => make(l,
  [`STEMHub invoice for ${first(l.learnerName)}: ${rand(amount)}, due ${dateName(due)}`, link],
  [`I-invoyisi yeSTEMHub ka-${first(l.learnerName)}: ${rand(amount)}, umhla: ${dateName(due, 'xh')}`, link]);
export const reminderMessage = (l, amount, link) => make(l,
  [`${rand(amount)} for ${first(l.learnerName)} is still to be paid. If this month is hard, please talk to me.`, link],
  [`Kusafuneka i-${rand(amount)} ka-${first(l.learnerName)}. Ukuba le nyanga inzima, nceda uthethe nam.`, link]);
export const receiptMessage = (l, payment, link) => make(l,
  [`Thank you. We got ${rand(payment.amount)} on ${dateName(payment.paidOn)}.`, `Receipt ${payment.number}:`, link],
  [`Enkosi. Siyifumene i-${rand(payment.amount)} ngomhla ka-${dateName(payment.paidOn, 'xh')}.`, `Irisithi ${payment.number}:`, link]);

const SUBJECT = { maths: 'Maths', science: 'Science' };
export const FEELING = { good: 'Going well', ok: 'Okay', hard: 'Finding it hard' };
// What was typed in the private note is never included.
export const checkinMessage = (l, c) => make(l, [
  `I spoke to ${first(l.learnerName)} on ${dateName(c.date)}.`,
  `How it is going: ${FEELING[c.feeling].toLowerCase()}`,
  ...(c.mark ? [`Last mark: ${SUBJECT[c.mark.subject]} ${c.mark.percent}%`] : []),
  ...(c.test ? [`Next test: ${SUBJECT[c.test.subject]}, ${dateName(c.test.date)}`] : []),
  ...(c.goal ? [`Goal: ${c.goal}`] : []),
  ...(c.plan ? [`What we agreed: ${c.plan}`] : []),
], [
  `Ndithethe no-${first(l.learnerName)} ngomhla ka-${dateName(c.date, 'xh')}.`,
  `Kuhamba njani: ${{ good: 'kakuhle', ok: 'kulungile', hard: 'kunzima' }[c.feeling]}`,
  ...(c.mark ? [`Amanqaku okugqibela: ${SUBJECT[c.mark.subject]} ${c.mark.percent}%`] : []),
  ...(c.test ? [`Uvavanyo olulandelayo: ${SUBJECT[c.test.subject]}, ${dateName(c.test.date, 'xh')}`] : []),
  ...(c.goal ? [`Injongo: ${c.goal}`] : []),
  ...(c.plan ? [`Esivumelene ngako: ${c.plan}`] : []),
]);
