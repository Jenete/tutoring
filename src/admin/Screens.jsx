import { useEffect, useMemo, useState } from 'react';
import { today } from '../lib/dates.js';
import { withPages } from '../lib/records.js';
import { Icon } from '../ui.jsx';
import { CheckIn, Classes, Learner, Learners, Registration } from './People.jsx';
import { Money, Payment, Settings, Stats, Today } from './Overview.jsx';
import { Store } from './parts.jsx';

const TABS = [['today', 'home', 'Today'], ['learners', 'people', 'Learners'], ['classes', 'calendar', 'Classes'], ['money', 'money', 'Money'], ['stats', 'chart', 'Stats']];
// screen: [component, the tab it belongs to]
const SCREENS = {
  today: [Today, 'today'], settings: [Settings, 'today'], learners: [Learners, 'learners'], learner: [Learner, 'learners'],
  registration: [Registration, 'learners'], checkin: [CheckIn, 'learners'], classes: [Classes, 'classes'],
  money: [Money, 'money'], payment: [Payment, 'money'], stats: [Stats, 'stats'],
};
const path = () => window.location.hash.slice(1) || 'today';

export default function Screens({ data }) {
  const [state, setState] = useState(null);
  const [failed, setFailed] = useState('');
  const [at, setAt] = useState(path);

  useEffect(() => data.watchAll(setState, (e) => setFailed(e.code === 'permission-denied'
    ? 'The database refused. Publish the newest firestore.rules in the Firebase console, then refresh.'
    : 'Could not load. Check your internet and refresh.')), [data]);
  useEffect(() => {
    const moved = () => { setAt(path()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', moved);
    return () => window.removeEventListener('hashchange', moved);
  }, []);

  const store = useMemo(() => state && {
    state,
    now: today(),
    newId: data.newId,
    leave: data.leave,
    // Saves a change, and the page of each parent it affects, together.
    save: (operations, learnerIds = []) => data.save(withPages(state, operations, learnerIds)),
  }, [state, at, data]);

  const [name, ...ids] = at.split('/');
  const [Screen, tab] = SCREENS[name] ?? SCREENS.today;
  return (
    <>
      {failed && <main><p className="notice" role="alert">{failed}</p></main>}
      {!failed && !store && <main><p>Loading…</p></main>}
      {!failed && store && <Store.Provider value={store}><Screen key={at} ids={ids} /></Store.Provider>}
      <nav className="tabs" aria-label="Admin">
        <strong>STEMHub</strong>
        {TABS.map(([key, icon, text]) => (
          <a key={key} href={`#${key}`} aria-current={tab === key ? 'page' : undefined}><Icon name={icon} />{text}</a>
        ))}
      </nav>
    </>
  );
}
