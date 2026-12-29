import React from 'react';
import { areas } from '../../data';
import { iso, fmt } from '../../utils';

const H = 44;
const mins = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
const hours = Array.from({ length: 24 }, (_, h) => h);
const pad = (h) => String(h).padStart(2, '0') + ':00';

export default function TimeGrid({ days, events, editEvent }) {
  const now = new Date();
  const columns = {
    gridTemplateColumns: `44px repeat(${days.length}, minmax(70px, 1fr))`,
  };
  const today = (d) => iso(d) === iso(now);
  const empty = !days.some((d) => events.some((e) => e.date === iso(d)));

  return (
    <div className="scroll">
      <div className="grid heads" style={columns}>
        <span />
        {days.map((d) => (
          <div key={iso(d)}>
            <small>{fmt(d, { weekday: 'short' }).toUpperCase()}</small>
            <b className={today(d) ? 'num now' : 'num'}>{d.getDate()}</b>
          </div>
        ))}
      </div>
      {empty && (
        <p className="empty">
          Nothing planned yet. Pick a time to add something.
        </p>
      )}
      <div className="grid" style={columns}>
        <div>
          {hours.map((h) => (
            <small className="hour" key={h}>
              {h ? `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}` : ''}
            </small>
          ))}
        </div>
        {days.map((d) => {
          const list = events.filter((e) => e.date === iso(d));
          return (
            <div key={iso(d)} className={today(d) ? 'day current' : 'day'}>
              {hours.map((h) => (
                <button
                  key={h}
                  className="slot"
                  aria-label={`Add event ${iso(d)} ${pad(h)}`}
                  onClick={() =>
                    editEvent({
                      date: iso(d),
                      start: pad(h),
                      end: h === 23 ? '23:59' : pad(h + 1),
                    })
                  }
                />
              ))}
              {list.map((e, i) => {
                const lane = list
                  .slice(0, i)
                  .filter((o) => o.end > e.start).length;
                return (
                  <button
                    key={e.id}
                    className="event"
                    onClick={() => editEvent(e)}
                    style={{
                      top: (mins(e.start) / 60) * H,
                      height: Math.max(
                        20,
                        ((mins(e.end) - mins(e.start)) / 60) * H
                      ),
                      left: 3 + lane * 14,
                      borderColor: areas[e.area],
                    }}
                  >
                    {e.title}
                    {e.sample && ' (sample)'}
                  </button>
                );
              })}
              {today(d) && (
                <div
                  className="nowline"
                  style={{
                    top: ((now.getHours() * 60 + now.getMinutes()) / 60) * H,
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
