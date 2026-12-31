/** "42 min", "1 h 5 min", "< 1 min" */
export function formatDuration(seconds: number) {
  if (seconds < 30) return "< 1 min";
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

/** "850 KB", "42.5 MB" */
export function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${Math.round((bytes / (1024 * 1024)) * 10) / 10} MB`;
}

/** A starting title from a file name: "sprint-planning_v2.m4a" → "sprint planning v2" */
export function titleFromFileName(fileName: string) {
  return fileName
    .replace(/\.[^.]*$/, "")
    .replace(/[-_]+/g, " ")
    .trim();
}

/** A date as a datetime-local input value in local time: "2026-12-31T09:05" */
export function toDateTimeLocal(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
