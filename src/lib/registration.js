import { site } from '../config/site.js';
import { quote, rand } from './fees.js';

export const SUBJECTS = {
  both: 'Maths and Physical Sciences',
  maths: 'Maths only',
  physical_sciences: 'Physical Sciences only',
};
export const STATUSES = ['new', 'contacted', 'confirmed', 'declined'];

// Keep these limits the same as firestore.rules.
export const LIMITS = { parentName: 100, phone: 20, learnerName: 100, school: 120, note: 500 };

// Returns +27 and nine digits, or null if it is not a South African number.
export function normalisePhone(input) {
  const match = /^(?:0|\+?27)(\d{9})$/.exec(input.replace(/[\s()-]/g, ''));
  return match ? `+27${match[1]}` : null;
}

export function validate(form) {
  const errors = {};
  for (const field of ['parentName', 'phone', 'learnerName', 'school']) {
    if (!form[field].trim()) errors[field] = 'Please fill this in.';
  }
  if (!errors.phone && !normalisePhone(form.phone)) {
    errors.phone = 'Enter a South African number with 10 digits, starting with 0.';
  }
  if (!form.consent) errors.consent = 'Please tick this box so we may contact you.';
  return errors;
}

// The database record, without the two timestamps, which the database server fills in.
export const toRecord = (form) => ({
  parentName: form.parentName.trim(),
  phone: normalisePhone(form.phone),
  learnerName: form.learnerName.trim(),
  school: form.school.trim(),
  grade: Number(form.grade),
  subjects: form.subjects,
  tabletInterest: form.tablet,
  note: form.note.trim(),
  consent: true,
  consentVersion: site.registration.consentVersion,
  status: 'new',
});

export function buildMessage(form, config = site) {
  const q = quote({ both: form.subjects === 'both', tablet: form.tablet }, config);
  const { joining } = config.fees;
  const tbc = (confirmed) => (confirmed ? '' : ' (to be confirmed)');
  return [
    `${config.name} registration ${config.year}`,
    '',
    `Parent or guardian: ${form.parentName.trim()}`,
    `Phone: ${form.phone.trim()}`,
    `Learner: ${form.learnerName.trim()}`,
    `School: ${form.school.trim()}`,
    `Grade: ${form.grade}`,
    `Subjects: ${SUBJECTS[form.subjects]}`,
    `Interested in a tablet: ${form.tablet ? 'Yes' : 'No'}`,
    `Tutoring fee: ${rand(q.tutoring)} a month, plus ${rand(joining.amount)} joining fee once${tbc(joining.confirmed)}`,
    ...(form.note.trim() ? [`Note: ${form.note.trim()}`] : []),
  ].join('\n');
}

// Without a number, WhatsApp opens and asks the parent to pick a contact.
export const whatsappLink = (number, text = '') =>
  `https://wa.me/${(number ?? '').replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
