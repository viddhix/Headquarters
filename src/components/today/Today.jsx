import React from 'react';
import { Plus, Minus, Sprout, X } from 'lucide-react';
import Greeting from './Greeting.jsx';
import { Mood, Sleep, Breathe } from './Wellbeing.jsx';
import { Schedule, Library, Countdown } from './Planning.jsx';
import { Seedling, Balance, Consistency } from './Insights.jsx';
import { sampleHabits } from '../../data';
import { useStored, iso, uid, addDays, fmt } from '../../utils';

export default function Today({
  goals,
  events,
  editEvent,
  openGoals,
  openCalendar,
  openLibrary,
}) {
  const date = iso(new Date());
  const [habits, setHabits] = useStored('habits', sampleHabits);
  const [log, setLog] = useStored('log:' + date, {
    done: [],
    water: 0,
    top: ['', '', ''],
  });
  const [draft, setDraft] = useStored('habitDraft', '');

  const toggle = (id) =>
    setLog({
      ...log,
      done: log.done.includes(id)
        ? log.done.filter((x) => x !== id)
        : [...log.done, id],
    });
  const water = (n) =>
    setLog({ ...log, water: Math.min(8, Math.max(0, log.water + n)) });
  const addHabit = (e) => {
    e.preventDefault();
    if (draft.trim()) setHabits([...habits, { id: uid(), name: draft.trim() }]);
    setDraft('');
  };

  const update = (changes) => setLog({ ...log, ...changes });
  // 287 days = 41 weeks. Only real saved entries are read; no history is invented.
  const history = Array.from({ length: 287 }, (_, i) => {
    const d = addDays(new Date(), i - 286);
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem('hq:log:' + iso(d))) || {};
    } catch {
      /* none */
    }
    const entry = i === 286 ? log : saved;
    return {
      ...entry,
      done: entry.done || [],
      date: iso(d),
      label: fmt(d, { weekday: 'narrow' }),
    };
  });

  return (
    <div className="today">
      <Greeting />
      <section className="card wide tall">
        <h2>Habits</h2>
        <small>Tap one when it’s done</small>
        <div className="habits">
          {habits.map((h, i) => (
            <div
              key={h.id}
              className={log.done.includes(h.id) ? 'habit done' : 'habit'}
              style={{ '--hue': (i * 47) % 360 }}
            >
              <button
                className="tile"
                aria-pressed={log.done.includes(h.id)}
                onClick={() => toggle(h.id)}
              >
                <Sprout size={18} />
                <strong>{h.name}</strong>
                <small>
                  {log.done.includes(h.id) ? 'Done' : 'Not yet'}
                  {h.sample && ' · sample'}
                </small>
              </button>
              <button
                className="icon remove"
                aria-label={'Remove ' + h.name}
                onClick={() => setHabits(habits.filter((x) => x.id !== h.id))}
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
        <form className="row" onSubmit={addHabit}>
          <input
            className="grow"
            aria-label="New habit"
            placeholder="New habit"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <button className="primary">Add</button>
        </form>
      </section>

      <section className="card water">
        <h2>Drink water</h2>
        <small>{log.water} of 8 glasses</small>
        <div className="glass">
          <div style={{ height: (log.water / 8) * 100 + '%' }} />
        </div>
        <div className="row">
          <button
            className="icon"
            aria-label="Remove a glass"
            onClick={() => water(-1)}
          >
            <Minus size={14} />
          </button>
          <button className="primary grow" onClick={() => water(1)}>
            <Plus size={14} />
            Pour a glass
          </button>
        </div>
      </section>

      <Mood log={log} update={update} />

      <section className="card">
        <h2>Top 3 today</h2>
        <small>Three things that would make today a win</small>
        {log.top.map((text, i) => (
          <label className="priority" key={i}>
            <span>{i + 1}</span>
            <input
              value={text}
              placeholder={i ? 'Open' : 'What matters most today?'}
              onChange={(e) =>
                setLog({
                  ...log,
                  top: log.top.map((t, j) => (j === i ? e.target.value : t)),
                })
              }
            />
          </label>
        ))}
      </section>

      <Schedule
        events={events}
        editEvent={editEvent}
        openCalendar={openCalendar}
      />
      <Library openLibrary={openLibrary} />
      <Sleep log={log} update={update} week={history.slice(-7)} />
      <Seedling history={history} />
      <Breathe />
      <Balance habits={habits} done={log.done} />
      <Consistency history={history} />

      <section className="card wide">
        <div className="row">
          <h2 className="grow">Goals</h2>
          <button className="link" onClick={openGoals}>
            See all
          </button>
        </div>
        {goals.map((g) => (
          <button className="goal-line" key={g.id} onClick={openGoals}>
            <strong>
              {g.title}
              {g.sample && ' · sample'}
            </strong>
            <small>
              {g.current} / {g.target} {g.unit}
            </small>
          </button>
        ))}
        {!goals.length && <small>No goals yet.</small>}
      </section>
      <Countdown />
    </div>
  );
}
