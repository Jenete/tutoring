// Everything about the programme that can change lives here: prices, dates, schedule, contact.
// { en, xh } = the same words in English and isiXhosa.
// null or confirmed: false = not final. The site says "to be confirmed".
//
// This file is public. Bank details do NOT go here: type them in Settings on the admin page.

export const site = {
  name: 'STEMHub Tutoring',
  year: 2027,
  tutor: 'Lukhaya',
  degree: 'BSc Computer Science and Computer Engineering, UCT',
  whatsappNumber: '27818465724', // 27 and then the number without its first 0
  venue: null, // for example 'Harare Library, Khayelitsha'

  start: {
    en: '27 January 2027',
    xh: 'nge-27 Januwari 2027',
    firstMonth: '2027-02', // the first month that can be invoiced
  },

  dueDay: 5, // monthly fees are due on this day

  fees: {
    oneSubject: 400,
    bothSubjects: 550,
    joining: { amount: 80, confirmed: false },
  },

  tablet: {
    deposit: 350,
    monthly: 200,
    months: 8,
    oneSubjectConfirmed: false, // one subject with a tablet: R400 + R200 = R600 a month
    // Orders stay closed on the site until BOTH are decided.
    leavingPolicy: null, // what happens to the tablet and deposit if a learner leaves early
    firstBatchNote: null, // what to tell parents about the first batch; '' = say nothing
  },

  // day: 1 = Monday ... 6 = Saturday. subject: 'maths', 'science' or 'both'.
  classes: {
    12: [
      { day: 1, subject: 'maths', hours: 2 },
      { day: 3, subject: 'both', hours: 2 },
      { day: 6, subject: 'science', time: '10:00 - 12:00' },
    ],
    11: [
      { day: 2, subject: 'maths', hours: 2 },
      { day: 4, subject: 'both', hours: 2 },
      { day: 6, subject: 'science', time: '12:30 - 14:30' },
    ],
    // Same days as Grade 11. The Saturday time is not decided.
    10: [
      { day: 2, subject: 'maths', hours: 2 },
      { day: 4, subject: 'both', hours: 2 },
      { day: 6, subject: 'science', hours: 2 },
    ],
  },
  classTimesConfirmed: false,

  registration: {
    open: true, // false = closed, for example when classes are full
    // If the consent wording in src/lib/words.js changes, change this too.
    consentVersion: '2027-2',
  },

  privacy: {
    keepFor: null, // for example 'until the end of the 2027 school year'
    storedIn: 'Google Cloud, Johannesburg',
  },
};

// Highest first. firestore.rules has its own list: change both.
export const grades = [12, 11, 10];
