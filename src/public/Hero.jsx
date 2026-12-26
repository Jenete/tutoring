import { site } from '../config/site.js';
import { rand } from '../lib/fees.js';

export default function Hero() {
  return (
    <header className="band sun hero">
      <div className="in">
        <nav aria-label="Main">
          <b>{site.name}</b>
          <a href="#about">About</a>
          <a href="#schedule">Schedule</a>
          <a href="#fees">Fees</a>
          <a href="#after">After you join</a>
          <a href="#register">Register</a>
        </nav>
        <div className="two">
          <div className="txt">
            <h1>Maths and Physical Sciences for Grade 11 and 12</h1>
            <p>
              After-school and Saturday classes in Khayelitsha. We start in {site.start.period}, from{' '}
              {rand(site.fees.oneSubject)} a month.
            </p>
            <a className="btn" href="#register">Register a learner</a>
          </div>
          <Drawing />
        </div>
      </div>
    </header>
  );
}

const Drawing = () => (
  <svg viewBox="0 0 600 430" role="img" aria-label="A ball flies in a curve over the rooftops, with its speed and gravity marked as in a physics problem">
    <path d="M0 330C90 250 150 240 230 262S400 190 600 270V430H0Z" fill="var(--hill)" />
    <path d="M52 300Q300-190 548 300" fill="none" stroke="var(--ink)" strokeWidth="4" strokeDasharray="3 13" strokeLinecap="round" />
    <path d="M324 55H410m-13-9 13 9-13 9M300 80V150m-9-13 9 13 9-13" stroke="var(--ink)" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="300" cy="55" r="23" fill="var(--roof1)" />
    <path d="M284 71a23 23 0 0 0 38-22 30 30 0 0 1-38 22" fill="#000" opacity=".2" />
    <circle cx="292" cy="46" r="5" fill="#fff" opacity=".75" />
    <g fill="var(--ink)" fontSize="20" fontWeight="600">
      <text x="420" y="62">speed</text>
      <text x="314" y="142">gravity</text>
    </g>
    <path d="M20 325H190V430H20ZM215 340H400V430H215ZM430 318H580V430H430Z" fill="var(--wall)" />
    <path d="M150 325H190V430H150ZM352 340H400V430H352ZM540 318H580V430H540Z" fill="var(--wall2)" />
    <path d="M6 330 34 286H180L206 330ZM416 324 442 278H570L594 324Z" fill="var(--roof2)" />
    <path d="M198 346 228 296H390L416 346Z" fill="var(--roof1)" />
    <path d="M62 286 44 330M96 286 86 330M130 286 134 330M160 286 176 330M262 296 240 346M300 296 292 346M338 296 344 346M368 296 388 346M474 278 460 324M506 278 502 324M538 278 548 324" stroke="#000" strokeOpacity=".18" strokeWidth="3" />
    <path d="M44 354H82V388H44ZM106 362H138V430H106ZM240 366H278V400H240ZM304 372H336V430H304ZM450 348H486V382H450ZM500 360H530V430H500Z" fill="var(--win)" />
  </svg>
);
