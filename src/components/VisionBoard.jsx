import React, { useRef, useState } from 'react';
import {
  Type,
  ImagePlus,
  Trash2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  RotateCw,
} from 'lucide-react';
import { uid } from '../utils';

function load() {
  try {
    return JSON.parse(localStorage.getItem('hq:vision')) || [];
  } catch {
    return [];
  }
}

// Photos are shrunk so that they fit in browser storage.
async function shrink(file) {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 700 / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = image.width * scale;
  canvas.height = image.height * scale;
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.75);
}

export default function VisionBoard() {
  const [items, setItems] = useState(load);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');
  const drag = useRef(null);
  const picker = useRef(null);
  const latest = useRef(items);
  const card = items.find((i) => i.id === selected);

  const save = (next) => {
    latest.current = next;
    setItems(next);
    try {
      localStorage.setItem('hq:vision', JSON.stringify(next));
      setError('');
    } catch {
      setError(
        'Browser storage is full, so the latest change will not survive a refresh. Delete a photo to free space.'
      );
    }
  };
  const change = (id, values) =>
    save(latest.current.map((i) => (i.id === id ? { ...i, ...values } : i)));
  const add = (values) => {
    const id = uid();
    const n = latest.current.length;
    save([
      ...latest.current,
      {
        id,
        x: 20 + (n % 5) * 40,
        y: 20 + (n % 5) * 40,
        w: 180,
        tilt: (n % 3) - 1,
        text: '',
        ...values,
      },
    ]);
    setSelected(id);
  };
  const upload = async (e) => {
    const files = [...e.target.files];
    e.target.value = '';
    for (const file of files) {
      try {
        add({ src: await shrink(file) });
      } catch {
        setError('That image could not be read.');
      }
    }
  };
  const remove = (id) => {
    save(latest.current.filter((i) => i.id !== id));
    setSelected(null);
  };
  const keys = (e, i) => {
    const move = {
      ArrowLeft: [-10, 0],
      ArrowRight: [10, 0],
      ArrowUp: [0, -10],
      ArrowDown: [0, 10],
    }[e.key];
    if (move) {
      e.preventDefault();
      change(i.id, {
        x: Math.max(0, i.x + move[0]),
        y: Math.max(0, i.y + move[1]),
      });
    }
    if (e.key === 'Delete' || e.key === 'Backspace') remove(i.id);
  };

  return (
    <>
      <div className="row top">
        <div className="grow">
          <small>Vision board</small>
          <h1>The life you’re building</h1>
          <small>
            Drag to arrange. Select a card to caption, resize, tilt or delete
            it.
          </small>
        </div>
        <button className="pill" onClick={() => add({})}>
          <Type size={14} />
          Words
        </button>
        <button className="primary" onClick={() => picker.current.click()}>
          <ImagePlus size={14} />
          Photos
        </button>
        <input
          ref={picker}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={upload}
        />
      </div>
      {error && <p role="alert">{error}</p>}
      {card && (
        <div className="row toolbar">
          <input
            className="grow"
            aria-label="Text or caption"
            placeholder={card.src ? 'Caption' : 'Your words'}
            value={card.text}
            onChange={(e) => change(card.id, { text: e.target.value })}
          />
          {[
            [ZoomOut, 'Smaller', { w: Math.max(100, card.w - 20) }],
            [ZoomIn, 'Bigger', { w: Math.min(420, card.w + 20) }],
            [RotateCcw, 'Tilt left', { tilt: card.tilt - 2 }],
            [RotateCw, 'Tilt right', { tilt: card.tilt + 2 }],
          ].map(([Icon, label, values]) => (
            <button
              key={label}
              className="icon"
              aria-label={label}
              onClick={() => change(card.id, values)}
            >
              <Icon size={15} />
            </button>
          ))}
          <button
            className="icon"
            aria-label="Delete card"
            onClick={() => remove(card.id)}
          >
            <Trash2 size={15} />
          </button>
        </div>
      )}
      <div
        className="card board"
        onPointerDown={(e) => e.target === e.currentTarget && setSelected(null)}
      >
        {items.map((i) => (
          <button
            key={i.id}
            className={i.id === selected ? 'polaroid on' : 'polaroid'}
            style={{
              left: i.x,
              top: i.y,
              width: i.w,
              transform: `rotate(${i.tilt}deg)`,
            }}
            onFocus={() => setSelected(i.id)}
            onKeyDown={(e) => keys(e, i)}
            onPointerDown={(e) => {
              setSelected(i.id);
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = { dx: e.clientX - i.x, dy: e.clientY - i.y };
            }}
            onPointerMove={(e) =>
              drag.current &&
              change(i.id, {
                x: Math.max(0, e.clientX - drag.current.dx),
                y: Math.max(0, e.clientY - drag.current.dy),
              })
            }
            onPointerUp={() => {
              drag.current = null;
            }}
            onPointerCancel={() => {
              drag.current = null;
            }}
          >
            {i.src && (
              <img
                src={i.src}
                alt={i.text || 'Vision board photo'}
                draggable="false"
              />
            )}
            <span>{i.text || (i.src ? '' : 'Your words')}</span>
          </button>
        ))}
        {!items.length && (
          <p className="quiet">Add a photo or a few words to begin.</p>
        )}
      </div>
    </>
  );
}
