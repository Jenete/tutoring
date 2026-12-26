import { site } from '../config/site.js';
import { catchUp, quote, rand, tabletOrdersOpen, tabletTotal } from '../lib/fees.js';
import { Tbc, orTbc } from '../Tbc.jsx';
import Pick from './Pick.jsx';

export default function Fees({ choice, choose }) {
  const { fees, tablet: tab } = site;
  const { tablet } = choice;
  const both = choice.subjects === 'both';
  const q = quote({ both, tablet });
  const howMany = both ? 'both subjects' : 'one subject';
  const joiningTbc = !fees.joining.confirmed && <Tbc />;

  return (
    <>
      <section className="band" id="fees">
        <div className="in">
          <h2>What it costs</h2>
          <p className="soft lead">Choose what you need and see what you would pay.</p>
          <div className="two">
            <div>
              <Pick
                legend="Subjects" name="s" value={both}
                options={[[false, 'One subject'], [true, 'Both subjects']]}
                onChange={(b) => choose({ subjects: b ? 'both' : 'maths' })}
              />
              <Pick
                legend="Tablet to keep (optional)" name="t" value={tablet}
                options={[[false, 'No tablet'], [true, 'With a tablet']]}
                onChange={(t) => choose({ tablet: t })}
              />
              <h3>How the tablet works</h3>
              <p>
                Tablets are handed out from {tab.handOver} to learners who have made{' '}
                {tab.paymentsBeforeHandOver} monthly payments. You pay a {rand(tab.deposit)} deposit to order,
                then {rand(tab.monthly)} on top of tutoring each month for {tab.months} months. After that the
                tablet belongs to the learner. In total it costs {rand(tabletTotal())}.
              </p>
              <p className="gap">
                <b>If your child leaves before the {tab.months} months are over:</b> {orTbc(tab.leavingPolicy)}
              </p>
              {tab.firstBatchNote && <p className="gap">{tab.firstBatchNote}</p>}
              {!tabletOrdersOpen() && (
                <p className="notice">
                  Tablet orders are not open yet. Please do not pay a deposit until we have given you the
                  full terms.
                </p>
              )}
            </div>
            <div className="bill" aria-live="polite">
              <h3>{tablet ? 'Monthly, once you have the tablet' : 'Monthly'}</h3>
              <p className="big">{rand(q.monthly)} <small>a month</small></p>
              {!q.monthlyConfirmed && <p className="under"><Tbc>This total is to be confirmed</Tbc></p>}
              <Row label={`Tutoring, ${howMany}`}>{rand(q.tutoring)} a month</Row>
              {tablet && <Row label={`Tablet, for ${tab.months} months`}>{rand(tab.monthly)} a month</Row>}
              {tablet && <Row label="Tablet deposit, when you order">{rand(tab.deposit)}</Row>}
              <Row label={<>Joining fee, once {joiningTbc}</>}>{rand(fees.joining.amount)}</Row>
              <Row label={<>To start: first month plus joining fee {joiningTbc}</>}>{rand(q.toStart)}</Row>
            </div>
          </div>
        </div>
      </section>

      <section className="band pale">
        <div className="in two">
          <div>
            <h2>If you miss a payment, your child still comes to class</h2>
            <p>We split the missed month over the next two months. You can also settle it sooner.</p>
            <p className="gap">
              We can run one catch-up at a time. If another payment is missed during a catch-up, we will talk
              with you and find a way forward.
            </p>
          </div>
          <div>
            <h3>Example, tutoring fee for {howMany}</h3>
            <div className="bars">
              {catchUp(q.tutoring).map(([label, amount]) => (
                <div key={label}>
                  <span>{label}</span>
                  <i className={amount ? '' : 'zero'} style={amount ? { width: `${(amount / q.tutoring / 1.5) * 100}%` } : undefined}>
                    {rand(amount)}
                  </i>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

const Row = ({ label, children }) => (
  <div className="row"><span>{label}</span><b>{children}</b></div>
);
