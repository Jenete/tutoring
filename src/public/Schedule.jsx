import { site } from '../config/site.js';
import { Tbc } from '../Tbc.jsx';
import Pick from './Pick.jsx';

export default function Schedule({ grade, choose }) {
  const { weekday, saturday } = site;
  const startTime = weekday.startTimes[grade];
  return (
    <section className="band pale" id="schedule">
      <div className="in two">
        <div>
          <h2>The weekly schedule</h2>
          <p className="lead">Around three hours of each subject a week.</p>
          <Pick
            legend="Choose a grade" name="g" value={grade} onChange={(g) => choose({ grade: g })}
            options={[['12', 'Grade 12'], ['11', 'Grade 11']]}
          />
          <p className="soft">If the timetable changes, we will let parents know.</p>
        </div>
        <ul className="week" aria-live="polite">
          {weekday.classes[grade].map(({ day, subject, length }) => (
            <li key={day}>
              <b>{day}</b>
              <div>
                {subject}
                <small>{startTime ? `Starts at ${startTime}` : <>Start time <Tbc /></>}</small>
              </div>
              <b>{length}</b>
            </li>
          ))}
          <li>
            <b>Saturday</b>
            <div>
              {saturday.subject}
              <small>
                {saturday.overall}
                {!saturday.confirmed && <>. Grade {grade} time <Tbc /></>}
              </small>
            </div>
            <b>{saturday.times[grade]}</b>
          </li>
          <li>
            <b>Sunday</b>
            <div>Test preparation<small>Only for learners writing a test that Monday</small></div>
            <b>By booking</b>
          </li>
        </ul>
      </div>
    </section>
  );
}
