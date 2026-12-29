import React, { useState } from 'react';
import { Plus, Minus, Ellipsis, Target } from 'lucide-react';
import { areas } from '../data';
import { fmt } from '../utils';

export default function Goals({ goals, setGoals, editGoal }) {
  const [filter, setFilter] = useState('All');
  const active = goals.filter((g) => g.current < g.target);
  const shown = goals.filter((g) => filter === 'All' || g.area === filter);
  const step = (id, n) =>
    setGoals((list) =>
      list.map((g) =>
        g.id === id ? { ...g, current: Math.max(0, g.current + n) } : g
      )
    );

  return (
    <>
      <div className="row top">
        <div className="grow">
          <small>Goals</small>
          <h1>Where you’re headed</h1>
          <small>
            {active.length} active, {goals.length - active.length} achieved
          </small>
        </div>
        <select
          aria-label="Category"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          {['All', ...Object.keys(areas)].map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
        <button className="primary" onClick={() => editGoal()}>
          <Plus size={14} />
          Goal
        </button>
      </div>
      <div className="goal-grid">
        {shown.map((g) => {
          const pct = Math.min(100, Math.round((g.current / g.target) * 100));
          return (
            <article className="card" key={g.id}>
              <div className="row">
                <i className="badge" style={{ color: areas[g.area] }}>
                  <Target size={15} />
                </i>
                <div className="grow">
                  <small style={{ color: areas[g.area] }}>{g.area}</small>
                  {g.due && (
                    <small>
                      {' '}
                      · due{' '}
                      {fmt(new Date(g.due + 'T00:00'), {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </small>
                  )}
                  <h3>{g.title}</h3>
                  {g.why && (
                    <small>
                      <em>“{g.why}”</em>
                    </small>
                  )}
                  {g.sample && <small className="tag">Sample</small>}
                </div>
                <div className="ring" style={{ '--p': pct + '%' }}>
                  <span>{pct}%</span>
                </div>
                <button
                  className="icon"
                  aria-label="Edit or delete goal"
                  onClick={() => editGoal(g)}
                >
                  <Ellipsis size={15} />
                </button>
              </div>
              <div className="row">
                <p className="grow">
                  <b className="big">
                    {g.current} {g.unit}
                  </b>{' '}
                  <small>
                    of {g.target} {g.unit}
                  </small>
                </p>
                <button
                  className="icon"
                  aria-label="Decrease progress"
                  onClick={() => step(g.id, -1)}
                >
                  <Minus size={13} />
                </button>
                <button
                  className="icon soft"
                  aria-label="Increase progress"
                  onClick={() => step(g.id, 1)}
                >
                  <Plus size={13} />
                </button>
              </div>
              <div className="bar">
                <div style={{ width: pct + '%' }} />
              </div>
            </article>
          );
        })}
      </div>
      {!shown.length && <p>No goals here yet.</p>}
    </>
  );
}
