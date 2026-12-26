export default function Pick({ legend, name, value, options, onChange }) {
  return (
    <fieldset>
      <legend>{legend}</legend>
      <div className="pick">
        {options.map(([key, label]) => (
          <label key={label}>
            <input type="radio" name={name} checked={value === key} onChange={() => onChange(key)} />
            <span>{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
