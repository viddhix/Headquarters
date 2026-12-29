import { areas } from './data';
import { iso } from './utils';

const area = () => ({
  name: 'area',
  label: 'Life area',
  options: Object.keys(areas),
});

export const eventForm = (values) => ({
  name: 'event',
  initial: {
    title: '',
    date: iso(new Date()),
    start: '09:00',
    end: '10:00',
    area: 'Work & Study',
    ...values,
  },
  fields: [
    { name: 'title', label: 'Title' },
    { name: 'date', label: 'Date', type: 'date' },
    { name: 'start', label: 'Starts', type: 'time' },
    { name: 'end', label: 'Ends', type: 'time' },
    area(),
  ],
  check: (v) => v.end <= v.start && 'End time must be after the start time.',
});

export const goalForm = (values) => ({
  name: 'goal',
  initial: {
    title: '',
    area: 'Health & Body',
    target: 10,
    current: 0,
    unit: '',
    due: '',
    why: '',
    ...values,
  },
  fields: [
    { name: 'title', label: 'Goal' },
    area(),
    { name: 'target', label: 'Target', type: 'number' },
    { name: 'current', label: 'Current progress', type: 'number' },
    { name: 'unit', label: 'Unit', optional: true },
    { name: 'due', label: 'Due date', type: 'date', optional: true },
    { name: 'why', label: 'Why it matters', optional: true },
  ],
  check: (v) =>
    (v.target <= 0 || v.current < 0) &&
    'Target must be above 0 and progress cannot be negative.',
});
