import { useEffect, useState } from 'react';
import { grades, site } from '../config/site.js';
import { halves, monthlyFee, rand, tabletOrdersOpen } from '../lib/fees.js';
import { whatsapp } from '../lib/registration.js';
import { fill, useLang } from '../lib/words.js';
import { Icon, Languages, Pick } from '../ui.jsx';
import Drawing from './Drawing.jsx';
import Register from './Register.jsx';

export default function App() {
  const [lang, setLang, t] = useLang();
  const [choice, setChoice] = useState({ grade: 12, subjects: 'both', tablet: false });
  const choose = (change) => setChoice((c) => ({ ...c, ...change }));
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  const two = choice.subjects === 'both';
  const { tablet, fees } = site;
  const fee = monthlyFee(choice.subjects);
  const [half] = halves(fee);
  const tbc = (confirmed) => (confirmed ? '' : ` (${t.tbc})`);

  return (
    <>
      <header className="sun hero">
        <div className="in">
          <div className="bar"><strong>{site.name}</strong><Languages lang={lang} setLang={setLang} /></div>
          <div className="cols end">
            <div className="intro">
              <h1>{t.h1}</h1>
              <p>{t.sub}</p>
              <div className="row">
                <a className="btn" href="#register">{t.reg}</a>
                <a className="btn line" href={whatsapp(site.whatsappNumber)} target="_blank" rel="noopener"><Icon name="chat" />WhatsApp</a>
              </div>
            </div>
            <Drawing />
          </div>
        </div>
      </header>
      <main>
        <section className="band"><div className="in cols">
          <div>
            <h2>{t.price}</h2>
            <Pick label={t.subjects} value={two} options={[[false, t.s1], [true, t.s2]]} onChange={(b) => choose({ subjects: b ? 'both' : 'maths' })} />
            <Pick label={t.t1} value={choice.tablet} options={[[false, t.t0], [true, t.t1]]} onChange={(b) => choose({ tablet: b })} />
          </div>
          <div aria-live="polite">
            <p className="big">{rand(fee + (choice.tablet ? tablet.monthly : 0))}</p>
            <p className="lead">{t.month}{tbc(!choice.tablet || two || tablet.oneSubjectConfirmed)}</p>
            <p className="ruled">{rand(fees.joining.amount)} {t.join}{tbc(fees.joining.confirmed)}</p>
            {choice.tablet && (
              <p>{fill(t.tablet, rand(tablet.deposit), rand(tablet.monthly), tablet.months)} {tabletOrdersOpen() ? `${tablet.leavingPolicy} ${tablet.firstBatchNote}` : <strong>{t.closed}</strong>}</p>
            )}
          </div>
        </div></section>

        <section className="band pale"><div className="in">
          <h2>{t.when}</h2>
          <Pick label={t.grade} value={choice.grade} options={grades.map((g) => [g, `${t.grade} ${g}`])} onChange={(grade) => choose({ grade })} />
          <ul className="week">
            {site.classes[choice.grade].map((c) => (
              <li key={c.day}><strong>{t.days[c.day]}</strong><span>{t[c.subject]}</span><strong>{c.time ?? fill(t.hours, c.hours)}</strong></li>
            ))}
            <li><strong>{t.days[0]}</strong><span>{t.sunday}</span></li>
          </ul>
          <p className="small">{!site.classTimesConfirmed && t.timesTbc} {t.venue}: {site.venue ?? `Khayelitsha (${t.tbc})`}</p>
        </div></section>

        <section className="band ink"><div className="in">
          <h2>{t.see}</h2>
          <ul className="three">
            {[['doc', t.invoice, t.invoiceB], ['check', t.receipt, t.receiptB], ['calendar', t.attendance, t.attendanceB]].map(([icon, a, b]) => (
              <li key={icon}><span className="tile"><Icon name={icon} size={30} /></span><span><strong>{a}</strong>{b}</span></li>
            ))}
          </ul>
          <a className="btn light" href="invoice/#example">{t.example}</a>
        </div></section>

        <section className="band"><div className="in cols">
          <div>
            <h2>{t.miss}</h2>
            <p className="lead">{t.missA}</p>
            <div className="bars">
              <div><span>{t.missed}</span><strong className="none">R0</strong></div>
              {[1, 2].map((n) => <div key={n}><span>{fill(t.monthN, n)}</span><strong>{rand(fee + half)}</strong></div>)}
            </div>
          </div>
          <div>
            <h2>{t.tutor}</h2>
            <div className="tutor">
              <img src="tutor.jpg" width="640" height="800" alt={site.tutor} loading="lazy" />
              <div><p className="lead"><strong>{site.tutor}</strong></p><p>{site.degree}</p></div>
            </div>
          </div>
        </div></section>

        <Register choice={choice} choose={choose} t={t} />
      </main>
      <footer className="band ink foot"><div className="in">
        <span>{site.name}, Khayelitsha, Cape Town</span>
        <a href={whatsapp(site.whatsappNumber)} target="_blank" rel="noopener">WhatsApp {site.whatsappNumber.replace(/^27(\d\d)(\d{3})/, '0$1 $2 ')}</a>
        <a href="privacy/">{t.privacy}</a>
      </div></footer>
    </>
  );
}
