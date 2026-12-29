import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import TimeGrid from './TimeGrid.jsx';
import { areas } from '../../data';
import { addDays, iso, fmt } from '../../utils';

export default function Calendar({ events, editEvent }) {
  const [view, setView] = useState('week');
  const [date, setDate] = useState(new Date());
  const y = date.getFullYear();
  const m = date.getMonth();
  const weekStart = addDays(date, -date.getDay());
  const range = (start, n) =>
    Array.from({ length: n }, (_, i) => addDays(start, i));
  const sorted = [...events].sort((a, b) =>
    (a.date + a.start).localeCompare(b.date + b.start)
  );
  const move = (n) =>
    setDate(
      view === 'week'
        ? addDays(date, 7 * n)
        : view === 'day'
        ? addDays(date, n)
        : new Date(y, m + n, 1)
    );
  const short = { day: 'numeric', month: 'short' };
  const title =
    view === 'week'
      ? `${fmt(weekStart, short)} – ${fmt(addDays(weekStart, 6), {
          ...short,
          year: 'numeric',
        })}`
      : view === 'day'
      ? fmt(date, { weekday: 'long', ...short, year: 'numeric' })
      : fmt(date, { month: 'long', year: 'numeric' });
  const chip = (e, showDate) => (
    <button
      key={e.id}
      className="chip"
      style={{ borderColor: areas[e.area] }}
      onClick={() => editEvent(e)}
    >
      {showDate && fmt(new Date(e.date + 'T00:00'), short) + ' · '}
      {e.start} {e.title}
      {e.sample && ' (sample)'}
    </button>
  );
  const first = new Date(y, m, 1);
  const cells =
    Math.ceil((first.getDay() + new Date(y, m + 1, 0).getDate()) / 7) * 7;
  const plan = sorted.filter((e) => e.date.startsWith(iso(date).slice(0, 7)));

  return (
    <>
      <div className="row top">
        <h1 className="grow">{title}</h1>
        <button className="icon" aria-label="Previous" onClick={() => move(-1)}>
          <ChevronLeft size={15} />
        </button>
        <button className="pill" onClick={() => setDate(new Date())}>
          Today
        </button>
        <button className="icon" aria-label="Next" onClick={() => move(1)}>
          <ChevronRight size={15} />
        </button>
        <div className="segment">
          {['month', 'week', 'day', 'plan'].map((v) => (
            <button
              key={v}
              className={v === view ? 'on' : ''}
              onClick={() => setView(v)}
            >
              {v[0].toUpperCase() + v.slice(1)}
            </button>
          ))}
        </div>
        <button
          className="primary"
          onClick={() => editEvent({ date: iso(date) })}
        >
          <Plus size={14} />
          Event
        </button>
      </div>
      <div className="card calendar">
        {(view === 'week' || view === 'day') && (
          <TimeGrid
            days={view === 'week' ? range(weekStart, 7) : [date]}
            events={sorted}
            editEvent={editEvent}
          />
        )}
        {view === 'month' && (
          <div className="month">
            {range(addDays(first, -first.getDay()), cells).map((d) => (
              <div key={iso(d)} className={d.getMonth() === m ? '' : 'faded'}>
                <button
                  className={iso(d) === iso(new Date()) ? 'num now' : 'num'}
                  onClick={() => {
                    setDate(d);
                    setView('day');
                  }}
                  title={'Open ' + fmt(d, short)}
                >
                  {d.getDate()}
                </button>
                {sorted.filter((e) => e.date === iso(d)).map((e) => chip(e))}
                <button
                  className="icon add"
                  aria-label={'Add event on ' + fmt(d, short)}
                  onClick={() => editEvent({ date: iso(d) })}
                >
                  <Plus size={11} />
                </button>
              </div>
            ))}
          </div>
        )}
        {view === 'plan' && (
          <div className="plan">
            {plan.map((e) => chip(e, true))}
            {!plan.length && <p>Nothing planned this month.</p>}
          </div>
        )}
      </div>
    </>
  );
}
