import { useEffect, useState } from 'react';
import { site } from '../config/site.js';
import { dateName, monthName, today } from '../lib/dates.js';
import { rand } from '../lib/fees.js';
import { whatsapp } from '../lib/registration.js';
import { fill, useLang } from '../lib/words.js';
import { Icon, Languages } from '../ui.jsx';

const EXAMPLE = {
  learner: 'Sipho N.', grade: 12, reference: 'Sipho Ndlovu tutoring', payTo: { bank: 'STEMHub', account: '000 000 0000', cell: '' },
  invoices: [
    { number: 'STH-012-2703', month: '2027-03', due: '2027-03-05', items: [{ kind: 'fee', subjects: 'both', amount: 550 }], moved: null, paid: 200, owed: 350 },
    { number: 'STH-012-2702', month: '2027-02', due: '2027-02-05', items: [{ kind: 'fee', subjects: 'both', amount: 550 }, { kind: 'joining', amount: 80 }], moved: null, paid: 630, owed: 0 },
  ],
  payments: [{ number: 'STH-012-R2', amount: 200, method: 'EFT', paidOn: '2027-03-03' }, { number: 'STH-012-R1', amount: 630, method: 'EFT', paidOn: '2027-02-01' }],
  attendance: [{ month: '2027-02', classes: ['01', '03', '06', '08', '10', '13', '15', '17', '20', '22', '24', '27'].map((d) => ({ date: `2027-02-${d}`, here: d !== '15' })) }],
};

// The id is after the #, so it is never sent to the web host or to other sites.
const idFromLink = () => window.location.hash.slice(1);

export default function Invoice() {
  const [id, setId] = useState(idFromLink);
  const [page, setPage] = useState({ status: 'loading' });
  const [lang, setLang, t] = useLang(page.data?.lang);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => {
    const changed = () => setId(idFromLink());
    window.addEventListener('hashchange', changed);
    return () => window.removeEventListener('hashchange', changed);
  }, []);

  const load = () => {
    if (id === 'example') { setPage({ status: 'ready', data: EXAMPLE }); return; }
    setPage({ status: 'loading' });
    import('../lib/openPage.js').then(({ openPage }) => openPage(id))
      .then((data) => setPage(data ? { status: 'ready', data } : { status: 'gone' }))
      .catch(() => setPage({ status: 'offline' }));
  };
  useEffect(load, [id]);

  const top = <div className="bar"><strong>{site.name}</strong><Languages lang={lang} setLang={setLang} /></div>;
  if (page.status !== 'ready') {
    return (
      <main className="sheet"><header className="sun pad">{top}<p className="lead" role="status">{t[page.status]}</p>
        {page.status === 'offline' && <button className="btn" onClick={load}>{t.retry}</button>}
        {page.status === 'gone' && <a className="btn" href={whatsapp(site.whatsappNumber)}><Icon name="chat" />WhatsApp</a>}
      </header></main>
    );
  }
  return <Page data={page.data} t={t} lang={lang} top={top} example={id === 'example'} />;
}

function Page({ data, t, lang, top, example }) {
  const open = data.invoices.filter((i) => i.owed > 0);
  const owing = open.reduce((sum, i) => sum + i.owed, 0);
  const due = open.map((i) => i.due).sort()[0];
  const late = due && !example && due < today();
  const said = `${data.reference}: ${rand(owing)}`;
  return (
    <main className="sheet">
      <header className="sun pad">
        {top}
        {example && <p className="notice">{t.isExample}</p>}
        <p className="lead"><strong>{owing ? t.toPay : t.paidAll}</strong></p>
        <p className="big">{rand(owing || data.payments[0]?.amount || 0)}{!owing && <span className="done small-done"><Icon name="check" size={32} /></span>}</p>
        <p>{owing ? fill(late ? t.late : t.by, dateName(due, lang)) : data.payments[0] && dateName(data.payments[0].paidOn, lang)}</p>
      </header>

      {owing > 0 && data.payTo && (
        <section className="pad pale">
          <h2>{t.how}</h2>
          <dl className="payto">
            <Line label={t.bank} value={data.payTo.bank} />
            <Line label={t.account} value={data.payTo.account} t={t} copy />
            {data.payTo.cell && <Line label={t.cell} value={data.payTo.cell} t={t} copy />}
            <Line label={t.ref} value={data.reference} t={t} copy />
          </dl>
          {!example && <a className="btn wide" href={whatsapp(site.whatsappNumber, `${t.iPaid}. ${said}`)} target="_blank" rel="noopener"><Icon name="chat" />{t.iPaid}</a>}
        </section>
      )}

      {data.invoices.map((invoice) => (
        <section className="pad" key={invoice.number}>
          <h2>{t.invoice}: {monthName(invoice.month, lang)}</h2>
          <p>{data.learner} {t.grade} {data.grade}. {invoice.number}</p>
          <table>
            <thead><tr><th scope="col">{t.item}</th><th scope="col">{t.amount}</th></tr></thead>
            <tbody>
              {invoice.items.map((item) => (
                <tr key={item.kind + (item.month ?? '')}>
                  <th scope="row">{item.kind === 'fee' ? `${t.fee}, ${item.subjects === 'both' ? t.s2 : t.s1}` : item.kind === 'joining' ? t.joining : fill(t.catchup, monthName(item.month, lang))}</th>
                  <td>{rand(item.amount)}</td>
                </tr>
              ))}
              {invoice.moved && <tr><th scope="row">{fill(t.moved, invoice.moved.parts.map((p) => monthName(p.month, lang)).join(', '))}</th><td>−{rand(invoice.moved.amount)}</td></tr>}
              <tr><th scope="row">{t.youPaid}</th><td>{rand(invoice.paid)}</td></tr>
            </tbody>
            <tfoot><tr><th scope="row">{t.still}</th><td>{rand(invoice.owed)}</td></tr></tfoot>
          </table>
        </section>
      ))}

      {data.payments.length > 0 && (
        <section className="pad"><h2>{t.receipts}</h2>
          <ul className="lines">{data.payments.map((p) => (
            <li key={p.number}><span><strong>{dateName(p.paidOn, lang)}</strong>{p.number}, {p.method}</span><strong>{rand(p.amount)}</strong></li>
          ))}</ul>
        </section>
      )}

      {data.attendance.map(({ month, classes }) => (
        <section className="pad" key={month}>
          <h2>{fill(t.classes, monthName(month, lang).slice(0, -5), classes.filter((c) => c.here).length, classes.length)}</h2>
          <ul className="dots">{classes.map((c) => (
            <li key={c.date} className={c.here ? '' : 'away'}><Icon name={c.here ? 'check' : 'cross'} size={18} />{Number(c.date.slice(8))}<span className="sr"> {c.here ? t.came : t.away}</span></li>
          ))}</ul>
        </section>
      ))}
      <footer className="ink pad">{site.tutor}, {site.name}. <a href={whatsapp(site.whatsappNumber)}>WhatsApp</a></footer>
    </main>
  );
}

function Line({ label, value, t, copy }) {
  const [done, setDone] = useState(false);
  const run = () => navigator.clipboard.writeText(value.replace(/^[\d ]+$/, (n) => n.replaceAll(' ', ''))).then(() => setDone(true), () => {});
  return (
    <div><dt>{label}</dt><dd>{value}</dd>{copy && <button type="button" onClick={run} aria-label={`${t.copy}: ${label}`}>{done ? t.copied : t.copy}</button>}</div>
  );
}
