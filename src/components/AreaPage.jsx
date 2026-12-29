import React, { useState } from 'react';
import { Plus, Sprout, X } from 'lucide-react';
import Notes from './Notes.jsx';
import { Balance, Consistency } from './today/Insights.jsx';
import { icons, defaultIcons } from './icons';
import { areas, habitArea, sampleHabits } from '../data';
import { useStored, iso, uid, addDays, emptyLog, readLog } from '../utils';

export default function AreaPage({ name, icon, goals, editGoal, openGoals }) {
  const date = iso(new Date());
  const [habits, setHabits] = useStored('habits', sampleHabits);
  const [log, setLog] = useStored('log:' + date, emptyLog());
  const [tasks, setTasks] = useStored('tasks', []);
  const [habit, setHabit] = useState('');
  const [task, setTask] = useState('');
  const Icon = icons[icon || defaultIcons[name]] || Sprout;

  const mine = habits.filter((h) => habitArea(h) === name);
  const ids = mine.map((h) => h.id);
  const done = mine.filter((h) => log.done.includes(h.id)).length;
  const pct = mine.length ? Math.round((done / mine.length) * 100) : 0;
  const myTasks = tasks.filter((t) => t.area === name);
  const open = myTasks.filter((t) => !t.done).length;
  const history = Array.from({ length: 175 }, (_, i) => {
    const d = iso(addDays(new Date(), i - 174));
    return {
      date: d,
      done: (d === date ? log : readLog(d)).done.filter((id) =>
        ids.includes(id)
      ),
    };
  });
  const toggle = (id) =>
    setLog({
      ...log,
      done: log.done.includes(id)
        ? log.done.filter((x) => x !== id)
        : [...log.done, id],
    });
  const addHabit = (e) => {
    e.preventDefault();
    if (habit.trim())
      setHabits([...habits, { id: uid(), name: habit.trim(), area: name }]);
    setHabit('');
  };
  const addTask = (e) => {
    e.preventDefault();
    if (task.trim())
      setTasks([
        ...tasks,
        { id: uid(), title: task.trim(), area: name, done: false },
      ]);
    setTask('');
  };

  return (
    <div className="today">
      <header
        className="card wide area-head row"
        style={{ '--area': areas[name] }}
      >
        <i className="badge" style={{ color: areas[name] }}>
          <Icon size={20} />
        </i>
        <div className="grow">
          <small>Life area</small>
          <h1>{name}</h1>
          <small>
            {done} of {mine.length} habits done today · {open} open tasks
          </small>
        </div>
        <div className="ring" style={{ '--p': pct + '%' }}>
          <span>{pct}%</span>
        </div>
      </header>
      <Balance habits={habits} done={log.done} />

      <div className="pair">
        <section className="card">
          <h2>Habits</h2>
          <small>Tap one when it’s done</small>
          <div className="habits">
            {mine.map((h) => (
              <div
                key={h.id}
                className={log.done.includes(h.id) ? 'habit done' : 'habit'}
                style={{ '--hue': 20 }}
              >
                <button
                  className="tile"
                  aria-pressed={log.done.includes(h.id)}
                  onClick={() => toggle(h.id)}
                >
                  <Icon size={17} />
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
              placeholder="Plant a habit"
              value={habit}
              onChange={(e) => setHabit(e.target.value)}
            />
            <button className="primary">Add</button>
          </form>
        </section>

        <section className="card">
          <h2>
            {open} open {open === 1 ? 'task' : 'tasks'}
          </h2>
          <form className="row" onSubmit={addTask}>
            <input
              className="grow"
              aria-label="New task"
              placeholder="Add a task…"
              value={task}
              onChange={(e) => setTask(e.target.value)}
            />
            <button className="icon soft" aria-label="Add task">
              <Plus size={14} />
            </button>
          </form>
          {myTasks.map((t) => (
            <div className="row task" key={t.id}>
              <label className="row grow">
                <input
                  type="checkbox"
                  checked={t.done}
                  onChange={() =>
                    setTasks(
                      tasks.map((x) =>
                        x.id === t.id ? { ...x, done: !x.done } : x
                      )
                    )
                  }
                />
                <span className={t.done ? 'struck' : ''}>{t.title}</span>
              </label>
              <button
                className="icon"
                aria-label={'Delete ' + t.title}
                onClick={() => setTasks(tasks.filter((x) => x.id !== t.id))}
              >
                <X size={12} />
              </button>
            </div>
          ))}
          {!myTasks.length && (
            <p className="quiet">Nothing waiting. Enjoy it.</p>
          )}
        </section>

        <section className="card">
          <div className="row">
            <h2 className="grow">Goals</h2>
            <button className="link" onClick={openGoals}>
              See all
            </button>
          </div>
          {goals
            .filter((g) => g.area === name)
            .map((g) => (
              <button
                key={g.id}
                className="goal-line"
                onClick={() => editGoal(g)}
              >
                <strong>
                  {g.title}
                  {g.sample && ' · sample'}
                </strong>
                <small>
                  {g.current} / {g.target} {g.unit}
                </small>
              </button>
            ))}
          <p className="quiet">
            <button
              className="primary"
              onClick={() => editGoal({ area: name })}
            >
              <Plus size={14} />
              Set a goal
            </button>
          </p>
        </section>

        <Consistency history={history} weeks={25} />
        <Notes area={name} />
      </div>
    </div>
  );
}
