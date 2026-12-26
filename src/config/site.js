// Everything about the programme that can change lives here: prices, dates, schedule, venue, contact.
//
// null               = not decided yet. The site shows "to be confirmed".
// confirmed: false   = shown on the site, but marked "to be confirmed". Change to true once it is final.
//
// This file is public (it is part of the website). Do not put private notes in it.

export const site = {
  name: 'STEMHub Tutoring',
  year: 2027,
  area: 'Khayelitsha, Cape Town',
  tutor: 'Lukhaya',

  // International format, digits only: 27 and then the number without its first 0.
  // Online registration stays closed until this is filled in, because parents also need it
  // to ask for their details to be corrected or deleted.
  whatsappNumber: null,
  venue: null,

  start: {
    period: 'late January or early February 2027',
    exactDate: null, // for example 'Monday 1 February 2027'
  },

  payment: {
    method: null, // for example 'EFT or cash'
    monthlyDueDate: null, // for example 'the 1st of each month'
  },

  fees: {
    oneSubject: 400,
    bothSubjects: 550,
    joining: { amount: 80, confirmed: false },
  },

  tablet: {
    deposit: 350,
    monthly: 200,
    months: 8,
    handOver: 'around 15 March 2027',
    paymentsBeforeHandOver: 'two',
    oneSubjectConfirmed: false, // one subject with a tablet: R400 + R200 = R600 a month
    // The site says "tablet orders are not open yet" until BOTH of these are filled in.
    leavingPolicy: null, // what happens to the tablet and deposit if a learner leaves early
    firstBatchNote: null, // what to tell parents about the first batch; '' = decided to say nothing
  },

  weekday: {
    startTimes: { 12: null, 11: null }, // for example '16:00'
    classes: {
      12: [
        { day: 'Monday', subject: 'Maths', length: '2 hours' },
        { day: 'Wednesday', subject: 'Physical Sciences and Maths', length: '1 hour each' },
      ],
      11: [
        { day: 'Tuesday', subject: 'Maths', length: '2 hours' },
        { day: 'Thursday', subject: 'Physical Sciences and Maths', length: '1 hour each' },
      ],
    },
  },

  saturday: {
    overall: 'About 10:00 to 15:00, both grades',
    subject: 'Mostly Physical Sciences',
    times: { 12: '10:00 to 12:00', 11: '12:30 to 14:30' },
    confirmed: false,
  },

  registration: {
    // Set to false to close registration, for example when classes are full.
    open: true,
    // If you change this wording, change the version too: each registration stores the version agreed to.
    consentVersion: '2027-1',
    consentText:
      'I am the parent or guardian, and I agree that STEMHub may use these details to register my child and contact me about classes.',
  },

  privacy: {
    keepFor: null, // for example 'until the end of the 2027 school year'
    storedIn: null, // for example 'Google Cloud, Johannesburg'
  },
};
