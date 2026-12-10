export function formatCurrency(amount: number): string {
  return '$' + amount.toLocaleString('en-US');
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (mins === 0) {
    return hrs === 1 ? '1 hr' : `${hrs} hrs`;
  }
  return `${hrs}h ${mins}m`;
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}
