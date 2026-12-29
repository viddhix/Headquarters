import React, { useState } from 'react';

export default function FormModal({
  name,
  initial,
  fields,
  check,
  onSave,
  onDelete,
  onClose,
}) {
  const [values, setValues] = useState(initial);
  const [error, setError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    const clean = { ...values, title: values.title.trim(), sample: false };
    fields
      .filter((f) => f.type === 'number')
      .forEach((f) => {
        clean[f.name] = Number(clean[f.name]);
      });
    const problem = !clean.title ? 'Please enter a title.' : check(clean);
    if (problem) setError(problem);
    else onSave(clean);
  };

  return (
    <div
      className="overlay"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
    >
      <form className="card modal" onSubmit={submit}>
        <h2>
          {initial.id ? 'Edit' : 'New'} {name}
        </h2>
        {fields.map((f, i) => {
          const props = {
            value: values[f.name],
            onChange: (e) => setValues({ ...values, [f.name]: e.target.value }),
          };
          return (
            <label key={f.name}>
              {f.label}
              {f.options ? (
                <select {...props}>
                  {f.options.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              ) : (
                <input
                  {...props}
                  type={f.type || 'text'}
                  step="any"
                  required={!f.optional}
                  autoFocus={i === 0}
                />
              )}
            </label>
          );
        })}
        {error && <p role="alert">{error}</p>}
        <div className="row">
          {initial.id && (
            <button type="button" className="pill" onClick={onDelete}>
              Delete
            </button>
          )}
          <span className="grow" />
          <button type="button" className="pill" onClick={onClose}>
            Cancel
          </button>
          <button className="primary">Save</button>
        </div>
      </form>
    </div>
  );
}
