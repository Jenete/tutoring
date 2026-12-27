// Pieces the admin screens share.
import { createContext, useContext, useState } from 'react';
import { whatsapp } from '../lib/registration.js';
import { Icon } from '../ui.jsx';

export const Store = createContext(null);
export const useStore = () => useContext(Store); // { state, now, save, newId, leave }

export const go = (path) => { window.location.hash = path; };
export const parentLink = (learner) => `${new URL('../invoice/', window.location.href.split('#')[0])}#${learner.shareId}`;

// Runs a save, blocks double taps, and says so if it fails.
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function run(action) {
    if (busy) return false;
    setBusy(true);
    setError('');
    try {
      await action();
      return true;
    } catch (e) {
      console.error(e);
      setError(e.code ? `This was not saved (${e.code}). Please try again.` : e.message);
      return false;
    } finally {
      setBusy(false);
    }
  }
  return { busy, run, problem: error && <p className="notice" role="alert">{error}</p> };
}

export const Head = ({ title, back, children }) => (
  <div className="head">
    {back && <a className="back" href={`#${back}`} aria-label="Back"><Icon name="back" size={26} /></a>}
    <h1>{title}</h1>
    {children}
  </div>
);

export const Send = ({ to, text, children, className = 'btn wide' }) => (
  <a className={className} href={whatsapp(to, text)} target="_blank" rel="noopener"><Icon name="chat" />{children}</a>
);

// A message to check, then send.
export const Message = ({ learner, text, onDone }) => (
  <div className="stack">
    <p className="message" lang={learner.lang}>{text}</p>
    <Send to={learner.phone} text={text}>Send on WhatsApp</Send>
    <button className="btn line" onClick={onDone}>Done</button>
  </div>
);

export const Row = ({ href, title, detail, end, children }) => (
  <li><a href={`#${href}`}><span><strong>{title}</strong>{detail}</span>{end && <strong>{end}</strong>}</a>{children}</li>
);
