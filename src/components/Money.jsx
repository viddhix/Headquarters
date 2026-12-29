import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import FormModal from './FormModal.jsx';
import { sampleHabits } from '../data';
import {
  useStored,
  iso,
  addDays,
  fmt,
  uid,
  upsert,
  readLog,
  allLogs,
} from '../utils';

const categories = [
  'Food',
  'Transport',
  'Shopping',
  'Bills',
  'Health',
  'Fun',
  'Other',
];
const rupees = (n) => '₹' + n.toLocaleString('en-IN');
const total = (list) => list.reduce((s, e) => s + e.amount, 0);

export default function Money() {
  const now = new Date();
  const today = iso(now);
  const [month, setMonth] = useState(
    new Date(now.getFullYear(), now.getMonth(), 1)
  );
  const [expenses, setExpenses] = useStored('expenses', []);
  const [budgets, setBudgets] = useStored('budgets', []);
  const [habits, setHabits] = useStored('habits', sampleHabits);
  const [logs, setLogs] = useState(allLogs);
  const [form, setForm] = useState(null);
  const habit = habits.find((h) => h.name === 'No-spend day');
  const inMonth = (d) =>
    expenses.filter((e) => e.date.startsWith(iso(d).slice(0, 7)));
  const list = inMonth(month).sort((a, b) => b.date.localeCompare(a.date));
  const days = Array.from(
    {
      length: new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate(),
    },
    (_, i) => iso(addDays(month, i))
  );
  const spent = (d) => total(list.filter((e) => e.date === d));
  const noSpend = (d) =>
    habit &&
    logs[d]?.done.includes(habit.id) &&
    !expenses.some((e) => e.date === d);
  let streak = 0;
  for (
    let d = noSpend(today) ? now : addDays(now, -1);
    noSpend(iso(d));
    d = addDays(d, -1)
  )
    streak++;
  const past = [5, 4, 3, 2, 1, 0].map(
    (n) => new Date(month.getFullYear(), month.getMonth() - n, 1)
  );
  const top = Math.max(1, ...past.map((d) => total(inMonth(d))));
  const shift = (n) =>
    setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));

  const setTick = (date, on) => {
    const log = readLog(date);
    const next = {
      ...log,
      done: [
        ...log.done.filter((id) => id !== habit.id),
        ...(on ? [habit.id] : []),
      ],
    };
    try {
      localStorage.setItem('hq:log:' + date, JSON.stringify(next));
    } catch {
      return;
    }
    setLogs((all) => ({ ...all, [date]: next }));
  };
  const save = (item) => {
    if (form.kind === 'budget') {
      setBudgets((all) =>
        upsert(
          all.filter((b) => b.title !== item.title || b.id === item.id),
          item
        )
      );
    } else {
      setExpenses((all) => upsert(all, item));
      if (habit) setTick(item.date, false);
    }
    setForm(null);
  };
  const editExpense = (e) =>
    setForm({
      kind: 'expense',
      initial: e || { title: '', amount: 100, date: today, category: 'Food' },
      fields: [
        { name: 'title', label: 'What was it?' },
        { name: 'amount', label: 'Amount (₹)', type: 'number' },
        { name: 'date', label: 'Date', type: 'date' },
        { name: 'category', label: 'Category', options: categories },
      ],
    });
  const editBudget = (b) =>
    setForm({
      kind: 'budget',
      initial: b || { title: 'Food', amount: 1000 },
      fields: [
        { name: 'title', label: 'Category', options: categories },
        { name: 'amount', label: 'Monthly limit (₹)', type: 'number' },
      ],
    });

  return (
    <>
      <div className="row top">
        <div className="grow">
          <small>Money</small>
          <h1>{fmt(month, { month: 'long', year: 'numeric' })}</h1>
          <small>Small, honest numbers.</small>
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
          disabled={days.at(-1) >= today}
          onClick={() => shift(1)}
        >
          <ChevronRight size={15} />
        </button>
        <button className="primary" onClick={() => editExpense()}>
          <Plus size={14} />
          Expense
        </button>
      </div>
      <div className="today">
        <section className="card wide">
          <small>Spent this month</small>
          <h1>{rupees(total(list))}</h1>
          <div className="bars">
            {days.map((d) => (
              <i
                key={d}
                title={`${d}: ${rupees(spent(d))}`}
                style={{
                  height: 3 + (spent(d) / Math.max(1, total(list))) * 100,
                }}
              />
            ))}
          </div>
        </section>
        <section className="card">
          <small>No-spend days</small>
          <p>
            <b className="big">{days.filter(noSpend).length}</b>{' '}
            <small>{streak}-day streak</small>
          </p>
          {habit ? (
            <div className="nospend">
              {days.map((d) => (
                <button
                  key={d}
                  className={noSpend(d) ? 'on' : ''}
                  aria-pressed={!!noSpend(d)}
                  aria-label={d}
                  disabled={d > today || spent(d) > 0}
                  onClick={() => setTick(d, !noSpend(d))}
                >
                  {+d.slice(8)}
                </button>
              ))}
            </div>
          ) : (
            <button
              className="pill"
              onClick={() =>
                setHabits([
                  ...habits,
                  { id: uid(), name: 'No-spend day', area: 'Money' },
                ])
              }
            >
              Add the No-spend day habit
            </button>
          )}
        </section>
        <section className="card wide">
          <div className="row">
            <h2 className="grow">Budgets</h2>
            <button className="pill" onClick={() => editBudget()}>
              <Plus size={13} />
              Budget
            </button>
          </div>
          {budgets.map((b) => {
            const used = total(list.filter((e) => e.category === b.title));
            return (
              <button
                className="goal-line"
                key={b.id}
                onClick={() => editBudget(b)}
              >
                <strong>{b.title}</strong>
                <small>
                  {rupees(used)} of {rupees(b.amount)}
                  {used > b.amount && ' · over budget'}
                </small>
                <span className="bar">
                  <div
                    style={{
                      width: Math.min(100, (used / b.amount) * 100) + '%',
                    }}
                  />
                </span>
              </button>
            );
          })}
          {!budgets.length && (
            <p className="quiet">Set a monthly limit per category.</p>
          )}
        </section>
        <section className="card">
          <h2>Last 6 months</h2>
          <div className="bars labelled">
            {past.map((d) => (
              <div key={iso(d)} title={rupees(total(inMonth(d)))}>
                <i style={{ height: 3 + (total(inMonth(d)) / top) * 100 }} />
                <small>{fmt(d, { month: 'short' })}</small>
              </div>
            ))}
          </div>
        </section>
        <section className="card full">
          <h2>Expenses</h2>
          {list.map((e) => (
            <button
              className="goal-line"
              key={e.id}
              onClick={() => editExpense(e)}
            >
              <strong>
                {e.title} · {rupees(e.amount)}
              </strong>
              <small>
                {e.date} · {e.category}
              </small>
            </button>
          ))}
          {!list.length && <p className="quiet">Nothing spent yet.</p>}
        </section>
      </div>
      {form && (
        <FormModal
          {...form}
          name={form.kind}
          onSave={save}
          onClose={() => setForm(null)}
          check={(v) =>
            (v.amount <= 0 && 'Amount must be above 0.') ||
            (v.date > today && 'Date cannot be in the future.')
          }
          onDelete={() => {
            const drop = (all) => all.filter((x) => x.id !== form.initial.id);
            if (form.kind === 'budget') setBudgets(drop);
            else setExpenses(drop);
            setForm(null);
          }}
        />
      )}
    </>
  );
}
