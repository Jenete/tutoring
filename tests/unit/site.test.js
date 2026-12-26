import { describe, expect, it } from 'vitest';
import { site } from '../../src/config/site.js';
import { catchUp, quote, rand, tabletOrdersOpen, tabletTotal } from '../../src/lib/fees.js';
import { buildMessage, normalisePhone, toRecord, validate, whatsappLink } from '../../src/lib/registration.js';

const form = {
  parentName: ' Test Parent ', phone: '082 000 0000', learnerName: 'Test Learner', school: 'Test School',
  grade: '12', subjects: 'both', tablet: false, note: '', consent: true,
};

describe('fees', () => {
  it('matches the agreed prices', () => {
    expect(quote({ both: false, tablet: false }).monthly).toBe(400);
    expect(quote({ both: true, tablet: false }).monthly).toBe(550);
    expect(quote({ both: true, tablet: true }).monthly).toBe(750);
    expect(rand(tabletTotal())).toBe('R1,950');
  });
  it('marks only the one-subject tablet price as unconfirmed', () => {
    expect(quote({ both: false, tablet: true })).toMatchObject({ monthly: 600, monthlyConfirmed: false });
    expect(quote({ both: true, tablet: true }).monthlyConfirmed).toBe(true);
    expect(quote({ both: false, tablet: false }).monthlyConfirmed).toBe(true);
  });
  it('splits a missed month over the next two', () => {
    expect(catchUp(400).map(([, amount]) => amount)).toEqual([0, 600, 600, 400]);
  });
  it('keeps tablet orders closed until both terms are settled', () => {
    const orders = (leavingPolicy, firstBatchNote) => tabletOrdersOpen({ tablet: { leavingPolicy, firstBatchNote } });
    expect(orders(null, null)).toBe(false);
    expect(orders('x', null)).toBe(false);
    expect(orders(null, '')).toBe(false);
    expect(orders('x', '')).toBe(true);
  });
});

describe('registration', () => {
  it('accepts the usual ways of writing a South African number', () => {
    for (const n of ['0820000000', '082 000 0000', '+27 82 000 0000', '27820000000', '(082) 000-0000']) {
      expect(normalisePhone(n)).toBe('+27820000000');
    }
    for (const n of ['', '082000000', '08200000000', '+44 7700 900000', 'phone']) expect(normalisePhone(n)).toBeNull();
  });
  it('requires the main fields and consent', () => {
    expect(validate(form)).toEqual({});
    expect(Object.keys(validate({ ...form, parentName: ' ', phone: '12', learnerName: '', school: '', consent: false })))
      .toEqual(['parentName', 'learnerName', 'school', 'phone', 'consent']);
  });
  it('builds a clean record', () => {
    expect(toRecord(form)).toEqual({
      parentName: 'Test Parent', phone: '+27820000000', learnerName: 'Test Learner', school: 'Test School',
      grade: 12, subjects: 'both', tabletInterest: false, note: '', consent: true,
      consentVersion: site.registration.consentVersion, status: 'new',
    });
  });
  it('builds the WhatsApp message and link', () => {
    const message = buildMessage({ ...form, tablet: true, note: 'Trig & more' });
    expect(message).toContain('Interested in a tablet: Yes');
    expect(message).toContain('Tutoring fee: R550 a month');
    expect(message).toContain('Note: Trig & more');
    expect(whatsappLink(null, 'a & b')).toBe('https://wa.me/?text=a%20%26%20b');
    expect(whatsappLink('+27820000000')).toBe('https://wa.me/27820000000?text=');
  });
});
