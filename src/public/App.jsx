import { useState } from 'react';
import { site } from '../config/site.js';
import { Tbc, orTbc } from '../Tbc.jsx';
import Fees from './Fees.jsx';
import Hero from './Hero.jsx';
import NextSteps from './NextSteps.jsx';
import Register from './Register.jsx';
import Schedule from './Schedule.jsx';

export default function App() {
  // Shared by the schedule, the fee calculator and the form, so a choice made in one shows in the others.
  const [choice, setChoice] = useState({ grade: '12', subjects: 'both', tablet: false });
  const choose = (change) => setChoice((current) => ({ ...current, ...change }));

  return (
    <>
      <Hero />
      <main>
        <About />
        <Schedule grade={choice.grade} choose={choose} />
        <Fees choice={choice} choose={choose} />
        <After />
        <Register choice={choice} choose={choose} />
      </main>
      <footer className="band foot">
        <div className="in">
          <b>{site.name}</b>
          <p className="soft">{site.area}. Grade 11 and 12, {site.year}.</p>
          <p><a href="privacy/">Privacy notice</a></p>
        </div>
      </footer>
    </>
  );
}

const About = () => (
  <section className="band" id="about">
    <div className="in two">
      <div>
        <h2>Who we are and how we work</h2>
        <p>
          STEMHub is a small community programme in Khayelitsha. We take one topic at a time: first the
          theory, then exercises on it in the same class, so learners practise while it is still fresh.
        </p>
        <p className="gap">
          Between classes, learners get tasks, textbooks and video lessons online through Study Acumen, a
          learning platform built by their tutor.
        </p>
      </div>
      <dl className="facts">
        <div>
          <dt>Your tutor: {site.tutor}</dt>
          <dd>
            BSc in Computer Science and Computer Engineering from the University of Cape Town. Distinction
            in matric Maths, works as a software engineer, and tutored Grade 11 and 12 learners in 2026.
          </dd>
        </div>
        <div>
          <dt>Subjects</dt>
          <dd>Mathematics and Physical Sciences. Take one or both.</dd>
        </div>
        <div>
          <dt>Venue</dt>
          <dd>{site.venue ?? <>Khayelitsha. Exact venue <Tbc />.</>}</dd>
        </div>
        <div>
          <dt>Start date</dt>
          <dd>{site.start.exactDate ?? <>In {site.start.period}. Exact date <Tbc />.</>}</dd>
        </div>
      </dl>
    </div>
  </section>
);

const After = () => (
  <section className="band" id="after">
    <div className="in">
      <h2>After you register</h2>
      <NextSteps />
      <dl className="facts pay">
        <div><dt>How to pay</dt><dd>{orTbc(site.payment.method)}</dd></div>
        <div><dt>Monthly due date</dt><dd>{orTbc(site.payment.monthlyDueDate)}</dd></div>
      </dl>
    </div>
  </section>
);
