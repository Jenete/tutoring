import { site } from '../config/site.js';

// Keep these limits the same as firestore.rules.
export const LIMITS = { parentName: 100, phone: 20, learnerName: 100, school: 120 };
export const SUBJECTS = { both: 'Maths and Science', maths: 'Maths', physical_sciences: 'Science' };

// Returns +27 and nine digits, or null if it is not a South African number.
export function normalisePhone(input) {
  const match = /^(?:0|\+?27)(\d{9})$/.exec(input.replace(/[\s()-]/g, ''));
  return match ? `+27${match[1]}` : null;
}

// Returns { field: 'empty' | 'phone' | 'consent' }.
export function validate(form) {
  const errors = {};
  for (const field of ['learnerName', 'school', 'parentName', 'phone']) if (!form[field].trim()) errors[field] = 'empty';
  if (!errors.phone && !normalisePhone(form.phone)) errors.phone = 'phone';
  if (!form.consent) errors.consent = 'consent';
  return errors;
}

// The database record, without the two timestamps, which the database server fills in.
export const toRecord = (form) => ({
  parentName: form.parentName.trim(),
  phone: normalisePhone(form.phone),
  learnerName: form.learnerName.trim(),
  school: form.school.trim(),
  grade: form.grade,
  subjects: form.subjects,
  tabletInterest: form.tablet,
  note: '',
  consent: true,
  consentVersion: site.registration.consentVersion,
  status: 'new',
});

export const registrationMessage = (form) => [
  `${site.name} ${site.year}`,
  `${form.learnerName.trim()}, Grade ${form.grade}, ${form.school.trim()}`,
  SUBJECTS[form.subjects] + (form.tablet ? ', interested in a tablet' : ''),
  `Parent: ${form.parentName.trim()}, ${form.phone.trim()}`,
].join('\n');

export const whatsapp = (number, text = '') =>
  `https://wa.me/${number.replace(/\D/g, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
