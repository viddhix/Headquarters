import React from 'react';
import { rings, habitArea } from '../../data';

const colors = { Body: '#e28a9d', Mind: '#a996d6', Life: '#eeb27c' };

export function Seedling({ history }) {
  const xp = history.reduce((sum, d) => sum + d.done.length * 10, 0);
  const level = Math.floor(xp / 100) + 1;
  const size = Math.min(1.5, 0.7 + level * 0.1);
  return (
    <section className="card seedling">
      <h2>Seedling</h2>
      <small>
        Level {level}, {100 - (xp % 100)} XP to next
      </small>
      <svg viewBox="0 0 200 180" aria-hidden="true">
        <ellipse cx="100" cy="158" rx="80" ry="14" fill="#7fac72" />
        <g transform={`translate(100 155) scale(${size})`}>
          <path
            d="M-4 0L-1-55H2L5 0ZM0-30L-22-52M1-38L22-60"
            stroke="#86624a"
            strokeWidth="3"
            fill="#86624a"
          />
          {[
            [-26, -56],
            [-12, -70],
            [4, -78],
            [20, -66],
            [28, -55],
            [-2, -60],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="12" fill="#6fa866" />
          ))}
        </g>
      </svg>
      <div className="bar">
        <div style={{ width: (xp % 100) + '%' }} />
      </div>
      <small>{xp} XP from completed habits</small>
    </section>
  );
}

export function Balance({ habits, done }) {
  const rows = Object.keys(colors).map((name) => {
    const list = habits.filter((h) => (rings[habitArea(h)] || 'Life') === name);
    const count = list.filter((h) => done.includes(h.id)).length;
    return {
      name,
      count,
      total: list.length,
      pct: list.length ? Math.round((count / list.length) * 100) : 0,
    };
  });
  const total = habits.length
    ? Math.round((rows.reduce((s, r) => s + r.count, 0) / habits.length) * 100)
    : 0;

  return (
    <section className="card">
      <h2>Life balance</h2>
      <div className="row balance">
        <svg viewBox="0 0 100 100" role="img" aria-label={total + '% complete'}>
          {rows.map((r, i) => (
            <g
              key={r.name}
              fill="none"
              strokeWidth="7"
              stroke={colors[r.name]}
              transform="rotate(-90 50 50)"
            >
              <circle cx="50" cy="50" r={45 - i * 10} opacity=".2" />
              <circle
                cx="50"
                cy="50"
                r={45 - i * 10}
                pathLength="100"
                strokeDasharray={`${r.pct} 100`}
              />
            </g>
          ))}
          <text
            x="50"
            y="55"
            textAnchor="middle"
            fill="currentColor"
            fontSize="14"
          >
            {total}%
          </text>
        </svg>
        <div className="grow">
          {rows.map((r) => (
            <p key={r.name}>
              <i style={{ background: colors[r.name] }} />
              {r.name} <small>{r.pct}%</small>
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Consistency({ history, weeks = 41 }) {
  return (
    <section className="card wide">
      <h2>Consistency, last {weeks} weeks</h2>
      <div className="heat">
        {history.map((d) => (
          <i
            key={d.date}
            title={`${d.date}: ${d.done.length} habits`}
            style={
              d.done.length
                ? {
                    background: 'var(--accent)',
                    opacity: Math.min(1, 0.25 + d.done.length / 8),
                  }
                : undefined
            }
          />
        ))}
      </div>
    </section>
  );
}
