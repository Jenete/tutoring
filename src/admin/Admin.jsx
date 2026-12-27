import { useEffect, useState } from 'react';
import { firebaseReady } from '../config/firebase.js';
import { site } from '../config/site.js';
import Screens from './Screens.jsx';

export default function Admin() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    if (firebaseReady) import('./data.js').then(setData, () => setError('Could not load. Check your connection and refresh.'));
  }, []);
  return (
    <div className="app">
        {!firebaseReady && <main><h1>Admin</h1><p>Firebase is not set up yet. See the README.</p></main>}
        {error && <p className="notice" role="alert">{error}</p>}
        {data && <Session data={data} />}
    </div>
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
  if (access === 'admin') return <Screens data={data} />;
  return (
    <main className="stack">
      <div className="head">
        <h1>STEMHub admin</h1>
        {user && <button className="btn line" onClick={data.leave}>Sign out</button>}
      </div>
      {error && <p className="notice" role="alert">{error}</p>}
      {access === 'loading' && !error && <p>Loading…</p>}
      {access === 'out' && (
        <><p>This page is only for {site.tutor}.</p><button className="btn" onClick={signIn}>Sign in with Google</button></>
      )}
      {access === 'denied' && (
        <div className="notice">
          <p>{user.email} does not have access.</p>
          <p>Setting up your own admin account? Your user ID is <code>{user.uid}</code>. The README explains where it goes.</p>
        </div>
      )}
    </main>
  );
}

