const make = (name, bg, card, text, muted, accent, soft) => ({
  name,
  vars: { bg, card, text, muted, accent, soft },
});

export const themes = {
  rose: make(
    'Rose',
    '#f7eaea',
    '#fdf7f6',
    '#4a2b33',
    '#8a6a72',
    '#ab4967',
    '#f6e1e3'
  ),
  lavender: make(
    'Lavender',
    '#eeeaf7',
    '#faf8fe',
    '#332c4a',
    '#726a8a',
    '#7559ad',
    '#e8e1f6'
  ),
  sage: make(
    'Sage',
    '#e9efe8',
    '#f8faf6',
    '#29392d',
    '#65776a',
    '#4f7a5b',
    '#dde9de'
  ),
  vanilla: make(
    'Vanilla',
    '#f6efdf',
    '#fefaf0',
    '#46382a',
    '#857360',
    '#a2702f',
    '#f3e6c9'
  ),
};
