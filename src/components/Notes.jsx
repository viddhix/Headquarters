import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useStored, uid } from '../utils';

export default function Notes({ area }) {
  const [notes, setNotes] = useStored('notes', []);
  const list = notes.filter((n) => !area || n.area === area);
  const add = () =>
    setNotes([{ id: uid(), title: '', text: '', area }, ...notes]);
  const change = (id, changes) =>
    setNotes(notes.map((n) => (n.id === id ? { ...n, ...changes } : n)));

  return (
    <div className={area ? 'card' : ''}>
      <div className="row top">
        <div className="grow">
          {area ? (
            <h2>Notes</h2>
          ) : (
            <>
              <small>Notes</small>
              <h1>Things worth keeping</h1>
              <small>
                Lists, plans and half-formed ideas, all in one place.
              </small>
            </>
          )}
        </div>
        <button className="primary" onClick={add}>
          <Plus size={14} />
          Note
        </button>
      </div>
      <div className="notes">
        {list.map((n) => (
          <div className="card" key={n.id}>
            <div className="row">
              <input
                className="grow"
                aria-label="Note title"
                placeholder="Title"
                value={n.title}
                onChange={(e) => change(n.id, { title: e.target.value })}
              />
              <button
                className="icon"
                aria-label="Delete note"
                onClick={() => setNotes(notes.filter((x) => x.id !== n.id))}
              >
                <Trash2 size={14} />
              </button>
            </div>
            <textarea
              aria-label="Note text"
              rows="5"
              placeholder="Write here"
              value={n.text}
              onChange={(e) => change(n.id, { text: e.target.value })}
            />
          </div>
        ))}
      </div>
      {!list.length && (
        <p className="quiet">A quiet place for loose thoughts.</p>
      )}
    </div>
  );
}
