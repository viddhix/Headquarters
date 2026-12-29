import React, { useState } from 'react';
import {
  House,
  CalendarDays,
  Target,
  NotebookPen,
  StickyNote,
  BookOpen,
  Wallet,
  Image,
  RotateCcw,
  ChevronUp,
  ChevronDown,
  Plus,
  ChevronsLeft,
  ChevronsRight,
  Palette,
  Shapes,
} from 'lucide-react';
import { areas } from '../data';
import { themes } from '../themes';

const links = [
  ['today', 'Today', House, '#b8732f'],
  ['calendar', 'Calendar', CalendarDays, '#9d4b3c'],
  ['goals', 'Goals', Target, '#4d7a5c'],
  ['journal', 'Journal', NotebookPen, '#6f5b93'],
  ['library', 'Library', BookOpen, '#7a563c'],
  ['money', 'Money', Wallet, '#3f7168'],
  ['vision', 'Vision board', Image, '#9a4c63'],
  ['notes', 'Notes', StickyNote, '#94763a'],
  ['reset', 'Sunday reset', RotateCcw, '#506594'],
];

export default function Sidebar({
  page,
  setPage,
  theme,
  setTheme,
  addEvent,
  addGoal,
  clearSamples,
  hasSamples,
  openNewArea,
}) {
  const [small, setSmall] = useState(false);
  const [menu, setMenu] = useState(false);
  const [open, setOpen] = useState(true);
  const add = (fn) => {
    setMenu(false);
    fn();
  };

  return (
    <aside className={small ? 'sidebar small' : 'sidebar'}>
      <div className="row brand">
        <h2 className="label">Headquarters</h2>
        <button
          className="icon"
          aria-label="Toggle sidebar"
          onClick={() => setSmall(!small)}
        >
          {small ? <ChevronsRight size={15} /> : <ChevronsLeft size={15} />}
        </button>
      </div>
      <button className="quick" onClick={() => setMenu(!menu)}>
        <i>
          <Plus size={14} />
        </i>
        <span className="label">Quick add</span>
      </button>
      {menu && (
        <div className="row">
          <button className="pill" onClick={() => add(addEvent)}>
            Event
          </button>
          <button className="pill" onClick={() => add(addGoal)}>
            Goal
          </button>
        </div>
      )}
      <nav>
        {links.map(([id, text, Icon, hue]) => (
          <button
            key={id}
            style={{ '--nav': hue }}
            title={text}
            className={page === id ? 'nav active' : 'nav'}
            onClick={() => setPage(id)}
          >
            <i>
              <Icon size={14} />
            </i>
            <span className="label">{text}</span>
          </button>
        ))}
      </nav>
      <div className="label areas">
        <button onClick={() => setOpen(!open)} aria-expanded={open}>
          <Shapes size={14} /> Life areas{' '}
          {open ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        </button>
        {open && (
          <>
            {Object.entries(areas).map(([name, color]) => (
              <button
                key={name}
                className={page === 'area:' + name ? 'on' : ''}
                onClick={() => setPage('area:' + name)}
              >
                <b style={{ background: color }} />
                {name}
              </button>
            ))}
            <button onClick={openNewArea}>
              <Plus size={14} /> New area
            </button>
          </>
        )}
      </div>
      <div className="bottom">
        {hasSamples && (
          <div className="label note">
            Includes sample data.
            <button className="link" onClick={clearSamples}>
              Clear sample events and goals
            </button>
          </div>
        )}
        <label className="nav" title="Theme">
          <i>
            <Palette size={14} />
          </i>
          <select
            aria-label="Theme"
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
          >
            {Object.entries(themes).map(([id, t]) => (
              <option key={id} value={id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
      </div>
    </aside>
  );
}
