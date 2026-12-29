import React, { useEffect, useState } from 'react';
import Sidebar from './components/Sidebar.jsx';
import FormModal from './components/FormModal.jsx';
import Today from './components/today/Today.jsx';
import Calendar from './components/calendar/Calendar.jsx';
import Goals from './components/Goals.jsx';
import Journal from './components/Journal.jsx';
import Library from './components/Library.jsx';
import Money from './components/Money.jsx';
import VisionBoard from './components/VisionBoard.jsx';
import SundayReset from './components/SundayReset.jsx';
import Notes from './components/Notes.jsx';
import AreaPage from './components/AreaPage.jsx';
import NewArea from './components/NewArea.jsx';
import { eventForm, goalForm } from './forms';
import { themes } from './themes';
import { areas, rings, sampleEvents, sampleGoals } from './data';
import { useStored, upsert } from './utils';

export default function App() {
  const [page, setPage] = useState('today');
  const [theme, setTheme] = useStored('theme', 'rose');
  const [events, setEvents] = useStored('events', sampleEvents);
  const [goals, setGoals] = useStored('goals', sampleGoals);
  const [form, setForm] = useState(null);

  const [custom, setCustom] = useStored('areas', []);
  const [newArea, setNewArea] = useState(false);
  // Register custom areas before any child reads the shared lists.
  custom.forEach((a) => {
    areas[a.name] = a.color;
    rings[a.name] = a.ring;
  });

  useEffect(() => {
    const { vars } = themes[theme] || themes.rose;
    Object.entries(vars).forEach(([k, v]) =>
      document.documentElement.style.setProperty('--' + k, v)
    );
  }, [theme]);

  const editEvent = (values) =>
    setForm({ ...eventForm(values), setList: setEvents });
  const editGoal = (values) =>
    setForm({ ...goalForm(values), setList: setGoals });
  const clearSamples = () => {
    setEvents((list) => list.filter((x) => !x.sample));
    setGoals((list) => list.filter((x) => !x.sample));
  };

  return (
    <div className="app">
      <Sidebar
        page={page}
        setPage={setPage}
        theme={theme}
        setTheme={setTheme}
        openNewArea={() => setNewArea(true)}
        addEvent={() => editEvent()}
        addGoal={() => editGoal()}
        clearSamples={clearSamples}
        hasSamples={[...events, ...goals].some((x) => x.sample)}
      />
      <main>
        {page === 'today' && (
          <Today
            goals={goals}
            events={events}
            editEvent={editEvent}
            openGoals={() => setPage('goals')}
            openCalendar={() => setPage('calendar')}
            openLibrary={() => setPage('library')}
          />
        )}
        {page === 'calendar' && (
          <Calendar events={events} editEvent={editEvent} />
        )}
        {page === 'goals' && (
          <Goals goals={goals} setGoals={setGoals} editGoal={editGoal} />
        )}
        {page === 'journal' && <Journal />}
        {page === 'notes' && <Notes />}
        {page === 'library' && <Library />}
        {page === 'money' && <Money />}
        {page === 'vision' && <VisionBoard />}
        {page === 'reset' && (
          <SundayReset
            events={events}
            editEvent={editEvent}
            goals={goals}
            setGoals={setGoals}
            editGoal={editGoal}
          />
        )}
        {page.startsWith('area:') && (
          <AreaPage
            key={page}
            name={page.slice(5)}
            icon={custom.find((a) => a.name === page.slice(5))?.icon}
            goals={goals}
            editGoal={editGoal}
            openGoals={() => setPage('goals')}
          />
        )}
      </main>
      {newArea && (
        <NewArea
          onClose={() => setNewArea(false)}
          onCreate={(a) => {
            setCustom([...custom, a]);
            setNewArea(false);
            setPage('area:' + a.name);
          }}
        />
      )}
      {form && (
        <FormModal
          {...form}
          onClose={() => setForm(null)}
          onSave={(item) => {
            form.setList((list) => upsert(list, item));
            setForm(null);
          }}
          onDelete={() => {
            form.setList((list) =>
              list.filter((x) => x.id !== form.initial.id)
            );
            setForm(null);
          }}
        />
      )}
    </div>
  );
}
