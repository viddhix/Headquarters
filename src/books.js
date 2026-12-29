import { useStored, iso } from './utils';

// First run only: carries over the old single-book widget. The old key is left untouched.
function initialBooks() {
  let old;
  try {
    old = JSON.parse(localStorage.getItem('hq:book'));
  } catch {
    /* none */
  }
  old ||= {
    title: 'The Secret Garden',
    page: 53,
    pages: 320,
    finished: 0,
    sample: true,
  };
  return [
    {
      id: 'b0',
      title: old.title || 'Untitled',
      author: '',
      page: old.page,
      pages: old.pages,
      status: 'Reading',
      sample: old.sample,
    },
    ...Array.from({ length: old.finished || 0 }, (_, i) => ({
      id: 'old' + i,
      title: 'Finished book ' + (i + 1),
      author: '',
      page: 0,
      pages: 300,
      status: 'Finished',
      finishedOn: iso(new Date()),
    })),
  ];
}

export function useBooks() {
  const [books, setBooks] = useStored('books', initialBooks());
  const change = (id, values) =>
    setBooks((list) =>
      list.map((b) => (b.id === id ? { ...b, ...values, sample: false } : b))
    );
  const turn = (b, n) =>
    change(b.id, { page: Math.min(b.pages, Math.max(0, b.page + n)) });
  const finish = (b) =>
    change(b.id, {
      status: 'Finished',
      page: b.pages,
      finishedOn: iso(new Date()),
    });
  return { books, setBooks, turn, finish };
}
