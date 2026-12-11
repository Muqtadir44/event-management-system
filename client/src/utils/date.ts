const eventDateFormatter = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export function formatEventDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return eventDateFormatter.format(date);
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function toDateTimeLocalValue(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}T${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

export function fromDateTimeLocalValue(localValue: string): string {
  if (!localValue) {
    return '';
  }
  const date = new Date(localValue);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return date.toISOString();
}
