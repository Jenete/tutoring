import { useEffect, useState } from 'react';
import { firebaseReady } from '../config/firebase.js';
import { site } from '../config/site.js';
import { STATUSES, SUBJECTS, whatsappLink } from '../lib/registration.js';

const title = (word) => word[0].toUpperCase() + word.slice(1);
const when = (stamp) =>
  stamp?.toDate().toLocaleString('en-ZA', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Johannesburg' }) ?? '';

export default function Admin() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    if (firebaseReady) import('./data.js').then(setData, () => setError('Could not load. Check your connection and refresh.'));
  }, []);
  return (
    <main className="band admin">
      <div className="in">
        {!firebaseReady && <><h1>Registrations</h1><p>Firebase is not set up yet. See the README.</p></>}
        {error && <p className="notice" role="alert">{error}</p>}
        {data && <Session data={data} />}
      </div>
    </main>
  );
}

function Session({ data }) {
  // access: loading | out | denied | admin
  const [session, setSession] = useState({ access: 'loading', user: null });
  const [error, setError] = useState('');

  useEffect(() => {
    let latest = 0;
    return data.watchUser(async (user) => {
      const turn = ++latest;
      setError('');
      if (!user) return setSession({ access: 'out', user: null });
      setSession({ access: 'loading', user });
      try {
        const admin = await data.isAdmin(user.uid);
        if (turn === latest) setSession({ access: admin ? 'admin' : 'denied', user });
      } catch {
        if (turn === latest) setError('Could not check your access. Check your connection and refresh.');
      }
    });
  }, [data]);

  const signIn = () =>
    data.signIn().catch((e) => {
      if (!/popup-closed|cancelled-popup/.test(e.code)) setError(`Sign-in did not work (${e.code}). Please try again.`);
    });

  const { access, user } = session;
  return (
    <>
      <div className="top">
        <h1>Registrations</h1>
        {user && <button className="btn ghost" onClick={data.leave}>Sign out</button>}
      </div>
      {error && <p className="notice" role="alert">{error}</p>}
      {access === 'loading' && !error && <p>Loading…</p>}
      {access === 'out' && (
        <><p>This page is only for {site.tutor}.</p><button className="btn" onClick={signIn}>Sign in with Google</button></>
      )}
      {access === 'denied' && (
        <div className="notice">
          <p>{user.email} does not have access to registrations.</p>
          <p>Setting up your own admin account? Your user ID is <code>{user.uid}</code>. The README explains where it goes.</p>
        </div>
      )}
      {access === 'admin' && <List data={data} />}
    </>
  );
}

function List({ data }) {
  const [items, setItems] = useState(null);
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');

  useEffect(
    () => data.watchRegistrations(setItems, () => setError('Could not load registrations. Refresh to try again.')),
    [data],
  );

  async function run(action, failure) {
    setError('');
    try { await action(); } catch { setError(failure); }
  }
  const remove = (r) => {
    if (!window.confirm(`Delete the registration for ${r.learnerName}? This cannot be undone.`)) return;
    run(() => data.removeRegistration(r.id), `${r.learnerName} was not deleted. Please try again.`);
  };

  if (!items) return error ? <p className="notice" role="alert">{error}</p> : <p>Loading…</p>;
  const shown = items.filter((r) => filter === 'all' || r.status === filter);
  return (
    <>
      <div className="pick filters" role="group" aria-label="Show">
        {['all', ...STATUSES].map((s) => (
          <button key={s} type="button" aria-pressed={filter === s} onClick={() => setFilter(s)}>
            {title(s)} {s === 'all' ? items.length : items.filter((r) => r.status === s).length}
          </button>
        ))}
      </div>
      {error && <p className="notice" role="alert">{error}</p>}
      {!shown.length && <p>{items.length ? 'None with this status.' : 'No registrations yet.'}</p>}
      <ul className="cards">
        {shown.map((r) => (
          <li key={r.id}>
            <div className="top">
              <h2>{r.learnerName}</h2>
              <label>
                <span className="sr">Status for {r.learnerName}</span>
                <select
                  className={`status ${r.status}`} value={r.status}
                  onChange={(e) => run(() => data.setStatus(r.id, e.target.value), 'The status was not saved. Please try again.')}
                >
                  {STATUSES.map((s) => <option key={s} value={s}>{title(s)}</option>)}
                </select>
              </label>
            </div>
            <p>Grade {r.grade}, {SUBJECTS[r.subjects]}{r.tabletInterest && ', interested in a tablet'}</p>
            <p>{r.school}</p>
            {r.note && <p className="note">{r.note}</p>}
            <p>Parent or guardian: <b>{r.parentName}</b>, {r.phone}</p>
            <div className="pick">
              <a className="btn ghost" href={`tel:${r.phone}`}>Call</a>
              <a className="btn ghost" href={whatsappLink(r.phone)} target="_blank" rel="noopener">WhatsApp</a>
              <button className="btn ghost danger" onClick={() => remove(r)}>Delete</button>
            </div>
            <p className="soft small">
              Registered {when(r.createdAt)}. Consent given {when(r.consentAt)} (version {r.consentVersion}).
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
