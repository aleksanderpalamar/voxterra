const REPEAT_SECONDS = 1.5;

export function withNoticeCooldown(show, now) {
  let last = null;
  let shownAt = -Infinity;
  return (notice) => {
    const time = now();
    if (notice === last && time - shownAt < REPEAT_SECONDS) return;
    last = notice;
    shownAt = time;
    show(notice);
  };
}
