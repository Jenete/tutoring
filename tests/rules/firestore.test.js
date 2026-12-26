import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import {
  Timestamp, collection, deleteDoc, deleteField, doc, getDoc, getDocs, serverTimestamp, setDoc, updateDoc,
} from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import { LIMITS, toRecord } from '../../src/lib/registration.js';

const ID = 'abcdefghij0123456789';
const NEW_ID = 'ABCDEFGHIJ0123456789';
let env;
let visitor, stranger, admin;

// Built by the same function the website uses, so the site and the rules cannot drift apart unnoticed.
const record = (change = {}) => ({
  ...toRecord({
    parentName: 'Test Parent', phone: '0820000000', learnerName: 'Test Learner', school: 'Test School',
    grade: '12', subjects: 'both', tablet: true, note: '', consent: true,
  }),
  consentAt: serverTimestamp(),
  createdAt: serverTimestamp(),
  ...change,
});
const at = (db, id = ID) => doc(db, 'registrations', id);

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-stemhub',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
  visitor = env.unauthenticatedContext().firestore();
  stranger = env.authenticatedContext('stranger', { email: 'stranger@example.com' }).firestore();
  admin = env.authenticatedContext('admin').firestore();
});
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(ctx.firestore(), 'admins', 'admin'), { name: 'Admin' });
    await setDoc(at(ctx.firestore()), record());
  });
});
afterAll(() => env.cleanup());

describe('a visitor who is not signed in', () => {
  it('can create a valid registration', () => assertSucceeds(setDoc(at(visitor, NEW_ID), record())));
  it('can create one with every field at its limit', () =>
    assertSucceeds(setDoc(at(visitor, NEW_ID), record({
      parentName: 'p'.repeat(LIMITS.parentName), learnerName: 'l'.repeat(LIMITS.learnerName),
      school: 's'.repeat(LIMITS.school), note: 'n'.repeat(LIMITS.note),
    }))));
  it('cannot read one', () => assertFails(getDoc(at(visitor))));
  it('cannot list them', () => assertFails(getDocs(collection(visitor, 'registrations'))));
  it('cannot change one', () => assertFails(updateDoc(at(visitor), { status: 'confirmed', statusChangedAt: serverTimestamp() })));
  it('cannot overwrite one', () => assertFails(setDoc(at(visitor), record())));
  it('cannot delete one', () => assertFails(deleteDoc(at(visitor))));
});

describe('a signed-in account that is not an admin', () => {
  it('cannot read one', () => assertFails(getDoc(at(stranger))));
  it('cannot list them', () => assertFails(getDocs(collection(stranger, 'registrations'))));
  it('cannot change one', () => assertFails(updateDoc(at(stranger), { status: 'confirmed', statusChangedAt: serverTimestamp() })));
  it('cannot delete one', () => assertFails(deleteDoc(at(stranger))));
  it('cannot make itself an admin', () => assertFails(setDoc(doc(stranger, 'admins', 'stranger'), { name: 'x' })));
  it('cannot see who the admins are', async () => {
    await assertFails(getDoc(doc(stranger, 'admins', 'admin')));
    await assertFails(getDocs(collection(stranger, 'admins')));
  });
});

describe('an invalid registration is refused', () => {
  const old = Timestamp.fromDate(new Date('2020-01-01'));
  it.each([
    ['no consent', { consent: false }],
    ['consent missing', { consent: deleteField() }],
    ['a made-up consent time', { consentAt: old }],
    ['a made-up created time', { createdAt: old }],
    ['a status other than new', { status: 'confirmed' }],
    ['an extra field', { idNumber: '0000000000000' }],
    ['a blank parent name', { parentName: '   ' }],
    ['a long parent name', { parentName: 'x'.repeat(LIMITS.parentName + 1) }],
    ['a long learner name', { learnerName: 'x'.repeat(LIMITS.learnerName + 1) }],
    ['a long school', { school: 'x'.repeat(LIMITS.school + 1) }],
    ['a long note', { note: 'x'.repeat(LIMITS.note + 1) }],
    ['a bad phone number', { phone: '0820000000' }],
    ['another grade', { grade: 10 }],
    ['grade as text', { grade: '12' }],
    ['unknown subjects', { subjects: 'history' }],
    ['tablet interest as text', { tabletInterest: 'yes' }],
  ])('%s', (_, change) => assertFails(setDoc(at(visitor, NEW_ID), record(change), { merge: true })));
  it('(control: the same write without a mistake is accepted)', () =>
    assertSucceeds(setDoc(at(visitor, NEW_ID), record(), { merge: true })));
  it('an unusual document ID', () => assertFails(setDoc(at(visitor, 'x'), record())));
});

describe('the admin', () => {
  it('can read and list', async () => {
    await assertSucceeds(getDoc(at(admin)));
    await assertSucceeds(getDocs(collection(admin, 'registrations')));
  });
  it.each(['contacted', 'confirmed', 'declined', 'new'])('can mark one %s', (status) =>
    assertSucceeds(updateDoc(at(admin), { status, statusChangedAt: serverTimestamp() })));
  it('cannot use an unknown status', () =>
    assertFails(updateDoc(at(admin), { status: 'paid', statusChangedAt: serverTimestamp() })));
  it('cannot rewrite details or consent', async () => {
    await assertFails(updateDoc(at(admin), { learnerName: 'Someone Else' }));
    await assertFails(updateDoc(at(admin), { consentAt: serverTimestamp() }));
  });
  it('can delete one', () => assertSucceeds(deleteDoc(at(admin))));
  it('cannot add admins from the website', () => assertFails(setDoc(doc(admin, 'admins', 'other'), { name: 'x' })));
});

it('everything else in the database is closed', async () => {
  for (const db of [visitor, stranger, admin]) {
    await assertFails(getDoc(doc(db, 'other', 'x')));
    await assertFails(setDoc(doc(db, 'other', 'x'), { a: 1 }));
  }
});
