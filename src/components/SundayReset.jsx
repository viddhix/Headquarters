import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Plus,
  Minus,
  X,
} from 'lucide-react';
import { sampleHabits } from '../data';
import { useStored, iso, addDays, fmt, uid, readLog } from '../utils';

const steps = [
  'Look back',
  'Clear your head',
  'Goals',
  'Plan the week',
  'Intention',
];
const short = { day: 'numeric', month: 'short' };

export default function SundayReset(props) {
  const [offset, setOffset] = useState(0);
  const now = new Date();
  const start = addDays(now, -now.getDay() + offset * 7);
  return (
    <Week
      key={iso(start)}
      start={start}
      offset={offset}
      setOffset={setOffset}
      {...props}
    />
  );
}

function Week({
  start,
  offset,
  setOffset,
  events,
  editEvent,
  goals,
  setGoals,
  editGoal,
}) {
  const [data, setData] = useStored('reset:' + iso(start), {
    step: 0,
    well: '',
    head: '',
    intention: '',
    done: false,
  });
  const [habits] = useStored('habits', sampleHabits);
  const [tasks, setTasks] = useStored('tasks', []);
  const [task, setTask] = useState('');
  const set = (values) => setData({ ...data, ...values });
  const logs = Array.from({ length: 7 }, (_, i) =>
    readLog(iso(addDays(start, i)))
  );
  const counts = habits.map((h) => ({
    ...h,
    n: logs.filter((l) => l.done.includes(h.id)).length,
  }));
  const ticks = counts.reduce((s, h) => s + h.n, 0);
  const pct = habits.length
    ? Math.round((ticks / (habits.length * 7)) * 100)
    : 0;
  const addTask = (e) => {
    e.preventDefault();
    if (task.trim())
      setTasks([
        ...tasks,
        { id: uid(), title: task.trim(), area: 'Home', done: false },
      ]);
    setTask('');
  };
  const area = (name, label, hint) => (
    <label>
      {label}
      <textarea
        rows="4"
        placeholder={hint}
        value={data[name]}
        onChange={(e) => set({ [name]: e.target.value })}
      />
    </label>
  );

  return (
    <div className="reset">
      <div className="row top">
        <div className="grow">
          <small>
            Sunday reset, {fmt(start, short)} – {fmt(addDays(start, 6), short)}
          </small>
          <h1>Close the week gently</h1>
          <small>
            Five small steps.{data.done && ' This week is complete.'}
          </small>
        </div>
        <button
          className="icon"
          aria-label="Previous week"
          onClick={() => setOffset(offset - 1)}
        >
          <ChevronLeft size={15} />
        </button>
        <button
          className="icon"
          aria-label="Next week"
          disabled={offset >= 0}
          onClick={() => setOffset(offset + 1)}
        >
          <ChevronRight size={15} />
        </button>
      </div>
      <div className="steps">
        {steps.map((s, i) => (
          <button
            key={s}
            className={i <= data.step ? 'on' : ''}
            onClick={() => set({ step: i })}
          >
            {i + 1}. {s}
          </button>
        ))}
      </div>
      <section className="card">
        <small>Step {data.step + 1} of 5</small>
        <h2>{steps[data.step]}</h2>
        {data.step === 0 && (
          <>
            <p>
              <b className="big">{pct}%</b> of habits ·{' '}
              {logs.filter((l) => l.done.length).length}/7 days · +{ticks * 10}{' '}
              XP
            </p>
            {counts.map((h) => (
              <div key={h.id}>
                <div className="row">
                  <span className="grow">{h.name}</span>
                  <small>{h.n}/7</small>
                </div>
                <div className="bar">
                  <div style={{ width: (h.n / 7) * 100 + '%' }} />
                </div>
              </div>
            ))}
            {area('well', 'What went well this week?', 'Even small things.')}
          </>
        )}
        {data.step === 1 && (
          <>
            {area('head', 'What’s on your mind?', 'Empty it all out.')}
            <form className="row" onSubmit={addTask}>
              <input
                className="grow"
                aria-label="New task"
                placeholder="Turn a thought into a task"
                value={task}
                onChange={(e) => setTask(e.target.value)}
              />
              <button className="primary">Add</button>
            </form>
            {tasks
              .filter((t) => !t.done)
              .map((t) => (
                <div className="row" key={t.id}>
                  <input
                    type="checkbox"
                    aria-label={'Complete ' + t.title}
                    checked={false}
                    onChange={() =>
                      setTasks(
                        tasks.map((x) =>
                          x.id === t.id ? { ...x, done: true } : x
                        )
                      )
                    }
                  />
                  <input
                    className="grow"
                    aria-label="Task"
                    value={t.title}
                    onChange={(e) =>
                      setTasks(
                        tasks.map((x) =>
                          x.id === t.id ? { ...x, title: e.target.value } : x
                        )
                      )
                    }
                  />
                  <button
                    className="icon"
                    aria-label="Delete task"
                    onClick={() => setTasks(tasks.filter((x) => x.id !== t.id))}
                  >
                    <X size={13} />
                  </button>
                </div>
              ))}
          </>
        )}
        {data.step === 2 && (
          <>
            {goals.map((g) => (
              <div className="row" key={g.id}>
                <button className="goal-line grow" onClick={() => editGoal(g)}>
                  <strong>
                    {g.title}
                    {g.sample && ' · sample'}
                  </strong>
                  <small>
                    {g.current} / {g.target} {g.unit}
                  </small>
                </button>
                {[
                  [-1, Minus, 'Decrease'],
                  [1, Plus, 'Increase'],
                ].map(([n, Icon, label]) => (
                  <button
                    key={label}
                    className="icon"
                    aria-label={label}
                    onClick={() =>
                      setGoals((list) =>
                        list.map((x) =>
                          x.id === g.id
                            ? { ...x, current: Math.max(0, x.current + n) }
                            : x
                        )
                      )
                    }
                  >
                    <Icon size={13} />
                  </button>
                ))}
              </div>
            ))}
            <button className="pill" onClick={() => editGoal()}>
              <Plus size={13} />
              Add a goal
            </button>
          </>
        )}
        {data.step === 3 &&
          Array.from({ length: 7 }, (_, i) => addDays(start, i + 7)).map(
            (d) => (
              <div className="row" key={iso(d)}>
                <strong>{fmt(d, { weekday: 'short', ...short })}</strong>
                <div className="grow">
                  {events
                    .filter((e) => e.date === iso(d))
                    .map((e) => (
                      <button
                        className="pill"
                        key={e.id}
                        onClick={() => editEvent(e)}
                      >
                        {e.start} {e.title}
                      </button>
                    ))}
                </div>
                <button
                  className="icon soft"
                  aria-label={'Add event ' + iso(d)}
                  onClick={() => editEvent({ date: iso(d) })}
                >
                  <Plus size={13} />
                </button>
              </div>
            )
          )}
        {data.step === 4 && (
          <>
            {area(
              'intention',
              'One intention for next week',
              'This week I want to…'
            )}
            <button
              className="pill"
              onClick={() =>
                set({ well: '', head: '', intention: '', done: false, step: 0 })
              }
            >
              Delete this week’s reflections
            </button>
          </>
        )}
        <div className="row">
          {data.step > 0 && (
            <button
              className="pill"
              onClick={() => set({ step: data.step - 1 })}
            >
              Back
            </button>
          )}
          <span className="grow" />
          <button
            className="primary"
            onClick={() =>
              set(data.step < 4 ? { step: data.step + 1 } : { done: true })
            }
          >
            {data.step < 4 ? 'Next' : data.done ? 'Completed' : 'Finish'}
            <ArrowRight size={14} />
          </button>
        </div>
      </section>
    </div>
  );
}
