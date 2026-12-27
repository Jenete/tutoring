// Words parents see, in both languages. Keep them short.
import { useState } from 'react';
import { site } from '../config/site.js';

const en = {
  h1: 'Maths and Science. Grade 10, 11 and 12.', sub: `Khayelitsha. We start on ${site.start.en}.`, reg: 'Register',
  price: 'What you pay', month: 'every month', join: 'once, to join', tbc: 'to be confirmed',
  s1: '1 subject', s2: '2 subjects', t0: 'No tablet', t1: 'With a tablet',
  tablet: 'Tablet: {0} deposit, then {1} a month for {2} months. Then it is yours.', closed: 'Orders are not open yet. Please do not pay a deposit.',
  when: 'Class days', grade: 'Grade', hours: '{0} hours', timesTbc: 'Class times are to be confirmed.', venue: 'Venue', sunday: 'Test on Monday? Book.',
  days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  maths: 'Maths', science: 'Science', both: 'Science and Maths',
  see: 'You see everything', invoice: 'Invoice', invoiceB: 'every month', receipt: 'Receipt', receiptB: 'when you pay',
  attendance: 'Attendance', attendanceB: 'every class', example: 'See an example',
  miss: 'Missed a payment?', missA: 'Your child still comes to class. Pay it over 2 months.', missed: 'Missed', monthN: 'Month {0}',
  tutor: 'Your tutor', privacy: 'Privacy',
  regH: 'Register your child', child: 'Child: name and surname', school: 'School', gradeIn: `Grade in ${site.year}`, subjects: 'Subjects', bothShort: 'Both',
  tabQ: 'Want to hear about a tablet?', no: 'No', yes: 'Yes', you: 'Your name', phone: 'Your phone number',
  consent: 'I am the parent or guardian. STEMHub may keep these details and records of my child’s classes, progress and payments, and contact me about them.',
  send: 'Send', sending: 'Sending…', empty: 'Please fill this in.', badPhone: 'Please check the number. It has 10 digits.', tick: 'Please tick this box.',
  failed: 'It did not send. Try again, or use WhatsApp.', notOpen: 'Registration is closed for now. Please ask on WhatsApp.',
  got: 'We got it. Thank you.', steps: ['We contact you.', 'You get an invoice link.', 'You pay. Classes start.'], tell: 'Tell us on WhatsApp', again: 'Register another child',
  toPay: 'To pay', by: 'By {0}', late: 'It was due on {0}', paidAll: 'Paid. Thank you.', how: 'How to pay', bank: 'Bank', account: 'Account', cell: 'Or pay to cell number', ref: 'Reference', copy: 'Copy', copied: 'Copied', iPaid: 'I have paid',
  item: 'For', amount: 'Amount', fee: 'Classes', joining: 'Joining fee', catchup: 'From {0}', moved: 'Moved to {0}', youPaid: 'You paid', still: 'Still to pay',
  receipts: 'Receipts', classes: '{0}: {1} of {2} classes', came: 'came', away: 'away', and: 'and',
  loading: 'Loading…', gone: 'This link does not work any more. Ask us for a new one.', offline: 'We could not open this. Check your internet and try again.', retry: 'Try again', isExample: 'This is an example.',
};
const xh = {
  h1: 'IMaths neSayensi. IBanga 10, 11 no-12.', sub: `EKhayelitsha. Siqala ${site.start.xh}.`, reg: 'Bhalisa',
  price: 'Uhlawula malini', month: 'ngenyanga', join: 'kanye, xa ujoyina', tbc: 'isaza kuqinisekiswa',
  s1: 'Isifundo esi-1', s2: 'Izifundo ezi-2', t0: 'Ngaphandle kwethebhulethi', t1: 'Nethebhulethi',
  tablet: 'Ithebhulethi: idiphozithi yi-{0}, uze uhlawule i-{1} ngenyanga, iinyanga ezi-{2}. Emva koko yeyakho.', closed: 'Asikazivuli ii-odolo. Nceda ungahlawuli diphozithi okwangoku.',
  when: 'Iintsuku zeklasi', grade: 'IBanga', hours: 'iiyure {0}', timesTbc: 'Amaxesha eeklasi asaza kuqinisekiswa.', venue: 'Indawo', sunday: 'Uvavanyo ngoMvulo? Bhukisha.',
  days: ['NgeCawe', 'NgoMvulo', 'NgoLwesibini', 'NgoLwesithathu', 'NgoLwesine', 'NgoLwesihlanu', 'NgoMgqibelo'],
  maths: 'Maths', science: 'ISayensi', both: 'ISayensi neMaths',
  see: 'Ubona yonke into', invoice: 'I-invoyisi', invoiceB: 'nyanga nganye', receipt: 'Irisithi', receiptB: 'xa uhlawula',
  attendance: 'Ukuya eklasini', attendanceB: 'iklasi nganye', example: 'Jonga umzekelo',
  miss: 'Uphosile intlawulo?', missA: 'Umntwana wakho usaza eklasini. Yihlawule kwiinyanga ezi-2.', missed: 'Uphosile', monthN: 'Inyanga {0}',
  tutor: 'Utitshala wakho', privacy: 'Ubumfihlo',
  regH: 'Bhalisa umntwana wakho', child: 'Umntwana: igama nefani', school: 'Isikolo', gradeIn: `IBanga ngo-${site.year}`, subjects: 'Izifundo', bothShort: 'Zombini',
  tabQ: 'Ufuna ukuva ngethebhulethi?', no: 'Hayi', yes: 'Ewe', you: 'Igama lakho', phone: 'Inombolo yakho yefowuni',
  consent: 'Ndingumzali okanye umgcini. I-STEMHub ingazigcina ezi nkcukacha neerekhodi zeeklasi, inkqubela neentlawulo zomntwana wam, iqhagamshelane nam ngazo.',
  send: 'Thumela', sending: 'Iyathunyelwa…', empty: 'Nceda ugcwalise apha.', badPhone: 'Nceda ujonge inombolo. Inamanani ali-10.', tick: 'Nceda uphawule le bhokisi.',
  failed: 'Ayithunyelwanga. Zama kwakhona, okanye usebenzise uWhatsApp.', notOpen: 'Ubhaliso luvaliwe okwangoku. Nceda ubuze kuWhatsApp.',
  got: 'Siyifumene. Enkosi.', steps: ['Siza kuqhagamshelana nawe.', 'Ufumana ilinki ye-invoyisi.', 'Uyahlawula. Iiklasi ziyaqala.'], tell: 'Sazise kuWhatsApp', again: 'Bhalisa omnye umntwana',
  toPay: 'Ekufuneka uyihlawule', by: 'Umhla: {0}', late: 'Bekufanele ihlawulwe: {0}', paidAll: 'Uhlawulile. Enkosi.', how: 'Uhlawula njani', bank: 'Ibhanki', account: 'I-akhawunti', cell: 'Okanye hlawula kwinombolo yefowuni', ref: 'Ireferensi', copy: 'Kopa', copied: 'Ikopiwe', iPaid: 'Ndihlawulile',
  item: 'Yintoni', amount: 'Imali', fee: 'Iiklasi', joining: 'Ukujoyina', catchup: 'Esuka ku-{0}', moved: 'Isiwe ku-{0}', youPaid: 'Uhlawule', still: 'Eseleyo',
  receipts: 'Iirisithi', classes: '{0}: iiklasi ezi-{1} kwezi-{2}', came: 'ubekho', away: 'akabikho', and: 'no-',
  loading: 'Iyavuleka…', gone: 'Le linki ayisasebenzi. Sicele entsha.', offline: 'Asikwazanga ukuyivula. Jonga i-intanethi yakho, uzame kwakhona.', retry: 'Zama kwakhona', isExample: 'Lo ngumzekelo.',
};
export const words = { en, xh };
export const fill = (text, ...values) => text.replace(/\{(\d)\}/g, (_, i) => values[i]);

const KEY = 'stemhub-lang';
const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
export function useLang(fallback = 'en') {
  const [chosen, setChosen] = useState(read);
  const lang = chosen === 'xh' || chosen === 'en' ? chosen : fallback;
  const setLang = (next) => {
    setChosen(next);
    try { localStorage.setItem(KEY, next); } catch { /* private browsing: just this visit */ }
  };
  return [lang, setLang, words[lang]];
}
