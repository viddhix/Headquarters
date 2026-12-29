import React, { useEffect, useState } from 'react';

export function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem('hq:' + key);
      return saved ? JSON.parse(saved) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem('hq:' + key, JSON.stringify(value));
    } catch {
      /* storage unavailable */
    }
  }, [key, value]);
  return [value, setValue];
}

export const iso = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
export const addDays = (d, n) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const fmt = (d, options) => d.toLocaleDateString('en-GB', options);
export const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const upsert = (list, item) =>
  list.some((x) => x.id === item.id)
    ? list.map((x) => (x.id === item.id ? item : x))
    : [...list, { ...item, id: uid() }];

export const emptyLog = () => ({ done: [], water: 0, top: ['', '', ''] });

export function readLog(date) {
  try {
    return {
      ...emptyLog(),
      ...JSON.parse(localStorage.getItem('hq:log:' + date)),
    };
  } catch {
    return emptyLog();
  }
}

export function allLogs() {
  try {
    return Object.fromEntries(
      Object.keys(localStorage)
        .filter((k) => k.startsWith('hq:log:'))
        .map((k) => [k.slice(7), readLog(k.slice(7))])
    );
  } catch {
    return {};
  }
}
