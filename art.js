const snake = '<img class="snake" src="snake.svg" alt="Pi">';
const icons = {
  fire: '<path fill="#ff7734" d="M12 1Q28 14 19 21C11 28-2 18 6 8L8 12Q13 7 12 1"/><path fill="#ffcf40" d="M13 12Q21 22 12 22Q5 21 13 12"/>',
  bolt: '<path fill="#ffbe18" stroke="#ffb615" stroke-width="2" d="M15 2L4 14H11L9 22L20 9H13Z"/>',
  star: '<path fill="#ffbe21" stroke="#ffbe21" stroke-width="2" d="M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>',
  map: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>',
  book: '<path d="M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5Q16 3 12 6v15"/>',
  cup: '<path d="M6 3h12v6a6 6 0 0 1-12 0zM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 3v6m-5 0h10"/>',
  play: '<path fill="currentColor" stroke="currentColor" d="M7 4v16l13-8Z"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="3" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  arrow: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  check: '<path d="M4 12l5 5L20 6"/>',
  flag: '<path d="M5 22V4q4-2 8 0t7 0v10q-4 2-8 0t-7 0"/>',
  code: '<path d="M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6l3 1"/>',
  close: '<path d="M6 6l12 12M6 18L18 6"/>',
};
function ic(k, size = 22) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${["fire", "bolt", "star"].includes(k) ? "none" : "currentColor"}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${icons[k]}</svg>`;
}
const scene = `<svg class="scene" viewBox="0 0 800 280" preserveAspectRatio="none">
<path fill="#dbd5ff" d="M260 280Q390 170 490 190T800 105V280"/>
<path fill="#c5bbff" d="M330 280Q405 187 550 220T800 155V280"/>
<path fill="#b4a6fa" d="M420 280Q510 231 666 242Q725 246 800 205V280"/>
<g fill="#fff" opacity=".78"><path d="M388 65q0-14 18-14a23 23 0 0 1 45 0q21-3 21 14zM692 86q0-14 16-13a18 18 0 0 1 36-1q18-1 18 14Z"/></g>
${[
  [434, 250, 0.6],
  [462, 244, 0.9],
  [760, 232, 1],
  [789, 224, 0.6],
  [396, 263, 0.4],
]
  .map(
    ([x, y, s]) =>
      `<path transform="translate(${x} ${y}) scale(${s})" fill="#a295ed" d="M-24 0l14-26h-10l13-25h-8L0-86l15 35H7l13 25H10L24 0Z"/>`,
  )
  .join("")}
${[
  [492, 96, 1],
  [706, 126, 0.8],
  [749, 34, 0.65],
  [453, 140, 0.5],
  [521, 27, 0.45],
  [378, 190, 0.6],
]
  .map(
    ([x, y, s]) =>
      `<path transform="translate(${x} ${y}) scale(${s})" fill="white" d="M0-16Q2-2 13 0Q2 2 0 16Q-2 2-13 0Q-2-2 0-16"/>`,
  )
  .join("")}</svg>`;
