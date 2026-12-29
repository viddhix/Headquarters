import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { iso, addDays, fmt, readLog } from '../utils';

const moods = [
  ['😞', 'Rough', '#958da5'],
  ['😕', 'Low', '#b5a7b5'],
  ['😐', 'Okay', '#d4c3a8'],
  ['🙂', 'Good', '#d3a982'],
  ['😄', 'Great', '#c08465'],
];
const moodOf = (name) => moods.find((m) => m[1] === name);
const parse = (s) => new Date(s + 'T00:00');
const written = (l) =>
  l.mood || l.energy != null || l.text || l.good?.some(Boolean);

function loadAll() {
  try {
    return Object.fromEntries(
      Object.keys(localStorage)
        .filter((k) => k.startsWith('hq:log:'))
        .map((k) => [k.slice(7), readLog(k.slice(7))])
    );
  } catch {
    return {};
  }
}

export default function Journal() {
  const today = iso(new Date());
  const [logs, setLogs] = useState(loadAll);
  const [date, setDate] = useState(today);
  const [month, setMonth] = useState(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  );
  const entry = logs[date] || readLog(date);
  const good = entry.good || ['', '', ''];
  const update = (changes) => {
    const next = { ...entry, ...changes };
    try {
      localStorage.setItem('hq:log:' + date, JSON.stringify(next));
    } catch {
      /* storage unavailable */
    }
    setLogs({ ...logs, [date]: next });
  };
  const entries = Object.keys(logs)
    .filter((d) => written(logs[d]))
    .sort()
    .reverse();
  const scored = entries
    .map((d) => moods.findIndex((m) => m[1] === logs[d].mood))
    .filter((i) => i >= 0);
  const energies = entries.map((d) => logs[d].energy).filter((e) => e != null);
  const mean = (a) => Math.round(a.reduce((s, n) => s + n, 0) / a.length);
  const count = new Date(
    month.getFullYear(),
    month.getMonth() + 1,
    0
  ).getDate();
  const shift = (n) =>
    setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));
  const day = (n) => setDate(iso(addDays(parse(date), n)));

  return (
    <>
      <div className="top">
        <small>Journal</small>
        <h1>How are you, really?</h1>
        <small>
          {entries.length} entries so far. Two minutes a day is plenty.
        </small>
      </div>
      <div className="journal">
        <section className="card">
          <div className="row">
            <div className="grow">
              <small>{date === today ? 'Today' : 'Past entry'}</small>
              <h2>
                {fmt(parse(date), {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                })}
              </h2>
            </div>
            <button
              className="icon"
              aria-label="Previous day"
              onClick={() => day(-1)}
            >
              <ChevronLeft size={15} />
            </button>
            <button
              className="icon"
              aria-label="Next day"
              disabled={date >= today}
              onClick={() => day(1)}
            >
              <ChevronRight size={15} />
            </button>
          </div>
          <h3>How are you feeling?</h3>
          <div className="moods">
            {moods.map(([face, name]) => (
              <button
                key={name}
                aria-pressed={entry.mood === name}
                onClick={() => update({ mood: name })}
              >
                <span>{face}</span>
                <small>{name}</small>
              </button>
            ))}
          </div>
          <label>
            <small>Energy {entry.energy ?? 50}%</small>
            <input
              type="range"
              className="range"
              value={entry.energy ?? 50}
              onChange={(e) => update({ energy: +e.target.value })}
            />
          </label>
          <h3>Three good things</h3>
          {[
            'Something small that made you smile…',
            'Someone you appreciate…',
            'Something you did well…',
          ].map((hint, i) => (
            <label className="priority" key={hint}>
              <span>{i + 1}</span>
              <input
                placeholder={hint}
                value={good[i]}
                onChange={(e) =>
                  update({
                    good: good.map((g, j) => (j === i ? e.target.value : g)),
                  })
                }
              />
            </label>
          ))}
          <h3>On your mind</h3>
          <textarea
            rows="7"
            aria-label="On your mind"
            placeholder="Write freely."
            value={entry.text || ''}
            onChange={(e) => update({ text: e.target.value })}
          />
          <small>Saves as you type, in this browser.</small>
        </section>
        <div>
          <section className="card">
            <div className="row">
              <div className="grow">
                <small>Mood calendar</small>
                <h2>{fmt(month, { month: 'long', year: 'numeric' })}</h2>
              </div>
              <button
                className="icon"
                aria-label="Previous month"
                onClick={() => shift(-1)}
              >
                <ChevronLeft size={15} />
              </button>
              <button
                className="icon"
                aria-label="Next month"
                disabled={iso(addDays(month, count)) > today}
                onClick={() => shift(1)}
              >
                <ChevronRight size={15} />
              </button>
            </div>
            <div className="moodcal">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                <small key={i}>{d}</small>
              ))}
              {Array.from({ length: month.getDay() }, (_, i) => (
                <span key={i} />
              ))}
              {Array.from({ length: count }, (_, i) => {
                const d = iso(addDays(month, i));
                const mood = moodOf(logs[d]?.mood);
                return (
                  <button
                    key={d}
                    disabled={d > today}
                    className={d === date ? 'on' : ''}
                    style={mood && { background: mood[2] }}
                    aria-label={d}
                    onClick={() => setDate(d)}
                  >
                    {mood ? mood[0] : i + 1}
                  </button>
                );
              })}
            </div>
            <div className="row stats">
              <p>
                <b className="big">{entries.length}</b>
                <small>Entries</small>
              </p>
              <p>
                <b className="big">
                  {scored.length ? moods[mean(scored)][0] : '–'}
                </b>
                <small>Avg mood</small>
              </p>
              <p>
                <b className="big">
                  {energies.length ? mean(energies) + '%' : '–'}
                </b>
                <small>Avg energy</small>
              </p>
            </div>
          </section>
          <section className="card">
            <h2>Recent entries</h2>
            {entries.slice(0, 5).map((d) => (
              <button
                key={d}
                className="goal-line"
                onClick={() => {
                  setDate(d);
                  setMonth(
                    new Date(parse(d).getFullYear(), parse(d).getMonth(), 1)
                  );
                }}
              >
                <strong>
                  {moodOf(logs[d].mood)?.[0]}{' '}
                  {fmt(parse(d), {
                    weekday: 'short',
                    day: 'numeric',
                    month: 'short',
                  })}
                </strong>
                <small>{logs[d].text?.slice(0, 50) || 'No written note'}</small>
              </button>
            ))}
            {!entries.length && <p className="quiet">No entries yet.</p>}
          </section>
        </div>
      </div>
    </>
  );
}
