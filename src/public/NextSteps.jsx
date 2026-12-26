import { site } from '../config/site.js';
import { rand } from '../lib/fees.js';
import { Tbc } from '../Tbc.jsx';

const capital = (text) => text.replace(/^./, (c) => c.toUpperCase());

const NextSteps = () => (
  <ol className="steps">
    <li>
      <em>First</em>
      <h3>We contact you</h3>
      <p>We confirm your child’s place, the start date and how to pay.</p>
    </li>
    <li>
      <em>Before class</em>
      <h3>You pay the joining fee</h3>
      <p>
        {rand(site.fees.joining.amount)}, once{!site.fees.joining.confirmed && <> (<Tbc />)</>}. It covers
        setting up your child’s online account and storage, one exercise book and two pens.
      </p>
    </li>
    <li>
      <em>{site.start.exactDate ?? capital(site.start.period)}</em>
      <h3>Classes begin</h3>
      <p>Tutoring is paid monthly from when your child starts.</p>
    </li>
    <li>
      <em>{capital(site.tablet.handOver)}</em>
      <h3>Tablets arrive</h3>
      <p>For learners who ordered one and have made {site.tablet.paymentsBeforeHandOver} monthly payments.</p>
    </li>
  </ol>
);

export default NextSteps;
