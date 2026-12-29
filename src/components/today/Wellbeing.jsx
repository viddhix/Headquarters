import React, { useEffect, useState } from 'react';

const moods = [
  ['😞', 'Rough'],
  ['😕', 'Low'],
  ['😐', 'Okay'],
  ['🙂', 'Good'],
  ['😄', 'Great'],
];

export function Mood({ log, update }) {
  return (
    <section className="card">
      <h2>How do you feel?</h2>
      <div className="moods">
        {moods.map(([face, name]) => (
          <button
            key={name}
            aria-pressed={log.mood === name}
            onClick={() => update({ mood: name })}
          >
            <span>{face}</span>
            <small>{name}</small>
          </button>
        ))}
      </div>
      <label>
        <small>How’s your energy? {log.energy ?? 50}%</small>
        <input
          type="range"
          className="range"
          value={log.energy ?? 50}
          onChange={(e) => update({ energy: +e.target.value })}
        />
      </label>
    </section>
  );
}

export function Sleep({ log, update, week }) {
  return (
    <section className="card night">
      <h2>Sleep</h2>
      <small>How was last night?</small>
      <p className="hours">
        {log.sleep || 0}
        <small>h</small>
      </p>
      <label>
        <small>Drag the moon</small>
        <input
          type="range"
          className="range moon"
          min="0"
          max="12"
          step="0.5"
          value={log.sleep || 0}
          onChange={(e) => update({ sleep: +e.target.value })}
        />
      </label>
      <div className="week">
        {week.map((d) => (
          <div key={d.date} title={`${d.date}: ${d.sleep || 0}h`}>
            <i>
              <b style={{ height: ((d.sleep || 0) / 12) * 100 + '%' }} />
            </i>
            <small>{d.label}</small>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Breathe() {
  const [minutes, setMinutes] = useState(1);
  const [left, setLeft] = useState(0);
  useEffect(() => {
    if (!left) return;
    const timer = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timer);
  }, [left]);
  const inhale = Math.floor((minutes * 60 - left) / 4) % 2 === 0;

  return (
    <section className="card breathe">
      <h2>Breathe</h2>
      <small>A minute is enough</small>
      <button
        className={'bloom' + (left ? (inhale ? ' in' : ' out') : '')}
        onClick={() => setLeft(left ? 0 : minutes * 60)}
      >
        {left ? `${inhale ? 'Breathe in' : 'Breathe out'} · ${left}s` : 'Begin'}
      </button>
      <div className="row center">
        {[1, 3, 5, 10].map((m) => (
          <button
            key={m}
            className={m === minutes ? 'primary' : 'pill'}
            onClick={() => {
              setMinutes(m);
              setLeft(0);
            }}
          >
            {m} min
          </button>
        ))}
      </div>
    </section>
  );
}
