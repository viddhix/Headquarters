import React, { useState } from 'react';
import { X } from 'lucide-react';
import { icons } from './icons';
import { areas } from '../data';

const swatches = [
  '#c5866f',
  '#d9aa66',
  '#bda268',
  '#8fae78',
  '#6e9c93',
  '#7ba4d0',
  '#7f88bd',
  '#ab95c4',
  '#c98195',
  '#a58f7c',
];

export default function NewArea({ onCreate, onClose }) {
  const [area, setArea] = useState({
    name: '',
    ring: 'Life',
    color: swatches[5],
    icon: 'Sparkles',
  });
  const set = (key, value) => setArea({ ...area, [key]: value });
  const name = area.name.trim();
  const taken = Object.keys(areas).some(
    (a) => a.toLowerCase() === name.toLowerCase()
  );
  const Chosen = icons[area.icon];

  return (
    <div
      className="overlay"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
    >
      <form
        className="card modal"
        onSubmit={(e) => {
          e.preventDefault();
          if (name && !taken) onCreate({ ...area, name });
        }}
      >
        <div className="row">
          <h2 className="grow">New life area</h2>
          <button
            type="button"
            className="icon"
            aria-label="Close"
            onClick={onClose}
          >
            <X size={15} />
          </button>
        </div>
        <div className="row">
          <i className="badge" style={{ color: area.color }}>
            <Chosen size={17} />
          </i>
          <label className="grow">
            Name
            <input
              autoFocus
              placeholder="e.g. Creativity"
              value={area.name}
              onChange={(e) => set('name', e.target.value)}
            />
          </label>
        </div>
        {taken && <small role="alert">That area already exists.</small>}
        <small>Counts toward which ring?</small>
        <div className="segment">
          {['Body', 'Mind', 'Life'].map((r) => (
            <button
              type="button"
              key={r}
              className={area.ring === r ? 'on grow' : 'grow'}
              onClick={() => set('ring', r)}
            >
              {r}
            </button>
          ))}
        </div>
        <small>Colour</small>
        <div className="row center">
          {swatches.map((c, i) => (
            <button
              type="button"
              key={c}
              aria-label={'Colour ' + (i + 1)}
              aria-pressed={area.color === c}
              className="swatch"
              style={{ background: c }}
              onClick={() => set('color', c)}
            />
          ))}
        </div>
        <small>Icon</small>
        <div className="row center">
          {Object.entries(icons).map(([id, Icon]) => (
            <button
              type="button"
              key={id}
              aria-label={id}
              aria-pressed={area.icon === id}
              className={area.icon === id ? 'icon soft' : 'icon'}
              onClick={() => set('icon', id)}
            >
              <Icon size={15} />
            </button>
          ))}
        </div>
        <button className="primary" disabled={!name || taken}>
          Create area
        </button>
      </form>
    </div>
  );
}
