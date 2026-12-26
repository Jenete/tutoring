import { site } from '../config/site.js';

export const rand = (n) => 'R' + String(n).replace(/\B(?=(\d{3})+$)/g, ',');

export function quote({ both, tablet }, { fees, tablet: tab } = site) {
  const tutoring = both ? fees.bothSubjects : fees.oneSubject;
  return {
    tutoring,
    monthly: tutoring + (tablet ? tab.monthly : 0),
    monthlyConfirmed: !tablet || both || tab.oneSubjectConfirmed,
    toStart: tutoring + fees.joining.amount,
  };
}

export const tabletTotal = ({ tablet } = site) => tablet.deposit + tablet.monthly * tablet.months;

// A missed month is split over the next two months.
export const catchUp = (fee) => [
  ['Missed month', 0],
  ['Next month', fee * 1.5],
  ['Month after', fee * 1.5],
  ['Then back to', fee],
];

export const tabletOrdersOpen = ({ tablet } = site) =>
  tablet.leavingPolicy !== null && tablet.firstBatchNote !== null;
