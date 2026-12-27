import { site } from '../config/site.js';

export const rand = (n) => 'R' + String(n).replace(/\B(?=(\d{3})+$)/g, ',');
export const monthlyFee = (subjects, { fees } = site) => (subjects === 'both' ? fees.bothSubjects : fees.oneSubject);
export const tabletOrdersOpen = ({ tablet } = site) => tablet.leavingPolicy !== null && tablet.firstBatchNote !== null;

// Two whole-rand halves that always add up to the amount.
export const halves = (amount) => [Math.ceil(amount / 2), Math.floor(amount / 2)];
