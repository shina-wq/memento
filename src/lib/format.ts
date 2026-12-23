/** "42 min", "1 h 5 min" */
export function formatDuration(seconds: number) {
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

/** "1.5 h", "40 min" */
export function formatHours(seconds: number) {
  if (seconds < 3600) return formatDuration(seconds);
  return `${Math.round((seconds / 3600) * 10) / 10} h`;
}

const dateFormat = new Intl.DateTimeFormat("en", {
  weekday: "short",
  month: "short",
  day: "numeric",
});

/** "Mon, Dec 21" */
export function formatDate(date: Date) {
  return dateFormat.format(date);
}
