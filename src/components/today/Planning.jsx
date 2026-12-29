import React, { useState } from 'react';
import { Plus, Pencil, Check } from 'lucide-react';
import { useStored, iso, fmt } from '../../utils';
import { useBooks } from '../../books';

export function Schedule({ events, editEvent, openCalendar }) {
  const date = iso(new Date());
  const list = events
    .filter((e) => e.date === date)
    .sort((a, b) => a.start.localeCompare(b.start));
  return (
    <section className="card wide schedule">
      <div className="row">
        <div className="grow">
          <h2>Today’s schedule</h2>
          <small>
            {list.length ? `${list.length} planned` : 'A wide open day'}
          </small>
        </div>
        <button className="pill" onClick={openCalendar}>
          Open calendar
        </button>
        <button
          className="icon soft"
          aria-label="Add event"
          onClick={() => editEvent({ date })}
        >
          <Plus size={14} />
        </button>
      </div>
      <div className="agenda">
        {list.map((e) => (
          <button key={e.id} className="pill" onClick={() => editEvent(e)}>
            {e.start} {e.title}
            {e.sample && ' (sample)'}
          </button>
        ))}
      </div>
    </section>
  );
}

export function Library({ openLibrary }) {
  const { books, turn, finish } = useBooks();
  const reading = books.filter((x) => x.status === 'Reading');
  const book = reading[0];
  return (
    <section className="card wide library">
      <div className="row">
        <h2>Library</h2>
        <small className="grow">
          {books.filter((x) => x.status === 'Finished').length} finished
        </small>
        <button className="pill" onClick={openLibrary}>
          Open library
        </button>
      </div>
      {book ? (
        <>
          <div className="shelf">
            <div className="book">{book.title}</div>
            <p>
              {book.title}
              {book.sample && ' (sample)'}
              <br />
              <small>
                Page {book.page} of {book.pages}
              </small>
            </p>
          </div>
          <div className="row">
            <button className="pill" onClick={() => turn(book, 10)}>
              +10 pages
            </button>
            <button className="pill" onClick={() => turn(book, -10)}>
              −10 pages
            </button>
            <button className="pill" onClick={() => finish(book)}>
              Finish book
            </button>
          </div>
        </>
      ) : (
        <p className="quiet">No book on the go. Add one in the library.</p>
      )}
    </section>
  );
}

export function Countdown() {
  const now = new Date();
  const [target, setTarget] = useStored('countdown', {
    name: 'New Year',
    date: `${now.getFullYear() + 1}-01-01`,
  });
  const [editing, setEditing] = useState(false);
  const end = new Date((target.date || iso(now)) + 'T00:00');
  const days = Math.max(
    0,
    Math.round((end - new Date(iso(now) + 'T00:00')) / 86400000)
  );

  return (
    <section className="card countdown">
      <div className="row">
        <h2 className="grow">{target.name}</h2>
        <button
          className="icon"
          aria-label="Edit countdown"
          onClick={() => setEditing(!editing)}
        >
          {editing ? <Check size={15} /> : <Pencil size={14} />}
        </button>
      </div>
      <p>
        {fmt(end, {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })}
      </p>
      {editing && (
        <>
          <input
            aria-label="Countdown name"
            value={target.name}
            onChange={(e) => setTarget({ ...target, name: e.target.value })}
          />
          <input
            aria-label="Countdown date"
            type="date"
            value={target.date}
            onChange={(e) => setTarget({ ...target, date: e.target.value })}
          />
        </>
      )}
      <div className="flip">
        {String(days)
          .padStart(2, '0')
          .split('')
          .map((n, i) => (
            <b key={i}>{n}</b>
          ))}
        <span>days</span>
      </div>
    </section>
  );
}
