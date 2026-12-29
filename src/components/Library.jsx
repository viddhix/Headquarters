import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import FormModal from './FormModal.jsx';
import { useBooks } from '../books';
import { upsert, iso } from '../utils';

const fields = [
  { name: 'title', label: 'Title' },
  { name: 'author', label: 'Author', optional: true },
  {
    name: 'status',
    label: 'Shelf',
    options: ['Reading', 'To read', 'Finished'],
  },
  { name: 'page', label: 'Current page', type: 'number' },
  { name: 'pages', label: 'Total pages', type: 'number' },
];

export default function Library() {
  const { books, setBooks, turn, finish } = useBooks();
  const [form, setForm] = useState(null);
  const year = String(new Date().getFullYear());
  const read = books.filter(
    (b) => b.status === 'Finished' && b.finishedOn?.startsWith(year)
  );
  const save = (book) => {
    const finished = book.status === 'Finished';
    setBooks((list) =>
      upsert(list, {
        ...book,
        page: finished ? book.pages : book.page,
        finishedOn: finished ? book.finishedOn || iso(new Date()) : '',
      })
    );
    setForm(null);
  };

  return (
    <>
      <div className="row top">
        <div className="grow">
          <h1>Library</h1>
          <small>
            {read.length} books finished this year,{' '}
            {read.reduce((s, b) => s + b.pages, 0)} pages.
          </small>
        </div>
        <button
          className="primary"
          onClick={() =>
            setForm({
              title: '',
              author: '',
              status: 'Reading',
              page: 0,
              pages: 300,
            })
          }
        >
          <Plus size={14} />
          Add a book
        </button>
      </div>
      <div className="bookcase">
        {['Reading', 'To read', 'Finished'].map((shelf) => {
          const list = books.filter((b) => b.status === shelf);
          return (
            <section key={shelf}>
              <h3>
                {shelf === 'Reading' ? 'Reading now' : shelf} {list.length}
              </h3>
              <div className="shelf wrap">
                {list.map((b) => (
                  <div className="entry" key={b.id}>
                    <button
                      className={shelf === 'Finished' ? 'book spine' : 'book'}
                      title="Edit or delete"
                      onClick={() => setForm(b)}
                    >
                      {b.title}
                    </button>
                    {shelf === 'Reading' && (
                      <div>
                        <p>
                          {b.author}
                          {b.sample && ' (sample)'}
                          <br />
                          Page {b.page} of {b.pages}
                        </p>
                        <button className="pill" onClick={() => turn(b, -10)}>
                          −10
                        </button>
                        <button className="pill" onClick={() => turn(b, 10)}>
                          +10
                        </button>
                        <button className="pill" onClick={() => finish(b)}>
                          Finish
                        </button>
                      </div>
                    )}
                  </div>
                ))}
                {!list.length && <p>Nothing on this shelf.</p>}
              </div>
            </section>
          );
        })}
      </div>
      {form && (
        <FormModal
          name="book"
          initial={form}
          fields={fields}
          onSave={save}
          onClose={() => setForm(null)}
          check={(v) =>
            (v.pages < 1 || v.page < 0 || v.page > v.pages) &&
            'Page must be between 0 and the total pages.'
          }
          onDelete={() => {
            setBooks((list) => list.filter((b) => b.id !== form.id));
            setForm(null);
          }}
        />
      )}
    </>
  );
}
