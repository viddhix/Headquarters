import { addDays, iso } from './utils';

export const areas = {
  'Health & Body': '#d9806f',
  'Work & Study': '#7388b5',
  Growth: '#4f9d8a',
  Mind: '#8f7cc0',
  Home: '#c99a45',
  Money: '#7a9f68',
  'Social & Relationships': '#cf7890',
};

const day = (n) => iso(addDays(new Date(), n));

export const sampleEvents = [
  {
    id: 's1',
    sample: true,
    title: 'Gym session',
    date: day(0),
    start: '18:00',
    end: '19:00',
    area: 'Health & Body',
  },
  {
    id: 's2',
    sample: true,
    title: 'Plan the week',
    date: day(1),
    start: '10:00',
    end: '11:00',
    area: 'Work & Study',
  },
];

export const sampleGoals = [
  {
    id: 'g1',
    sample: true,
    title: 'Read 12 books',
    area: 'Growth',
    target: 12,
    current: 3,
    unit: 'books',
    due: day(180),
    why: 'Make time for stories',
  },
  {
    id: 'g2',
    sample: true,
    title: 'Emergency fund',
    area: 'Money',
    target: 1000,
    current: 250,
    unit: 'saved',
    due: day(300),
    why: 'Feel secure',
  },
];

export const sampleHabits = [
  'Gym / workout',
  'Walk',
  'Meditation',
  'Deep work',
  'Read',
  'Vitamins',
  'Eat fruit & veg',
  'No-spend day',
].map((name, i) => ({ id: 'h' + i, name, sample: true }));

// Which Life balance ring each area counts toward. Custom areas are added at runtime.
export const rings = { 'Health & Body': 'Body', Mind: 'Mind', Growth: 'Mind' };
const byName = {
  'Gym / workout': 'Health & Body',
  Walk: 'Health & Body',
  Vitamins: 'Health & Body',
  'Eat fruit & veg': 'Health & Body',
  Meditation: 'Mind',
  Read: 'Growth',
  'Deep work': 'Work & Study',
  'No-spend day': 'Money',
};
export const habitArea = (h) => h.area || byName[h.name];
