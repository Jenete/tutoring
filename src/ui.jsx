// Small pieces shared by every page.
const PATHS = {
  check: 'M5 12.5l4.5 4.5L19 7.5', cross: 'M7 7l10 10M17 7L7 17', back: 'M15 5l-7 7 7 7',
  doc: 'M6 3h9l4 4v14H6zM9 12h7M9 16h7M9 8h3', calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  home: 'M4 11l8-7 8 7v9H4zM10 20v-6h4v6', chart: 'M4 20h16M7 16v-5M12 16V6M17 16v-8',
  people: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-4 3-6 6.5-6s6.5 2 6.5 6M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5c2.2.8 3.5 2.7 3.5 5.5',
  money: 'M3 6h18v12H3zM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM6.5 12h.01M17.5 12h.01',
  chat: 'M4 20l1.3-4A8 8 0 1 1 8 18.7z',
};
export const Icon = ({ name, size = 22 }) => (
  <svg className="icon" aria-hidden="true" width={size} height={size} viewBox="0 0 24 24"><path d={PATHS[name]} /></svg>
);

// One choice out of a few, as large buttons.
export const Pick = ({ label, value, options, onChange }) => (
  <div className="pick" role="group" aria-label={label}>
    {options.map(([key, text]) => (
      <button key={text} type="button" aria-pressed={value === key} onClick={() => onChange(key)}>{text}</button>
    ))}
  </div>
);

export const Languages = ({ lang, setLang }) => (
  <div className="langs" role="group" aria-label="Language">
    {[['en', 'English'], ['xh', 'isiXhosa']].map(([key, text]) => (
      <button key={key} type="button" lang={key} aria-pressed={lang === key} onClick={() => setLang(key)}>{text}</button>
    ))}
  </div>
);
