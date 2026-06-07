export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    pending: '#faad14',
    checking: '#1890ff',
    routing: '#722ed1',
    delivering: '#13c2c2',
    received: '#52c41a',
    exception: '#ff4d4f',
    archived: '#8c8c8c',
    draft: '#faad14',
    confirmed: '#1890ff',
    in_progress: '#13c2c2',
    completed: '#52c41a',
    open: '#ff4d4f',
    closed: '#8c8c8c'
  };
  return colors[status] || '#8c8c8c';
}

export function getRiskColor(level: string): string {
  const colors: Record<string, string> = {
    low: '#52c41a',
    medium: '#faad14',
    high: '#fa8c16',
    critical: '#ff4d4f'
  };
  return colors[level] || '#8c8c8c';
}

export function calculateHitRate(hit: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((hit / total) * 1000) / 10;
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

export function generateOrderNo(): string {
  const now = Date.now();
  const random = Math.random().toString(36).substring(2, 10);
  return `MO-${now}-${random}`;
}

export function generateTagNo(): string {
  const now = Date.now();
  const random = Math.random().toString(36).substring(2, 10);
  return `DT-${now}-${random}`;
}

export function generateRouteNo(): string {
  const now = Date.now();
  const random = Math.random().toString(36).substring(2, 10);
  return `MR-${now}-${random}`;
}

export function parseJsonSafe<T>(json: string, fallback: T): T {
  try {
    return JSON.parse(json);
  } catch {
    return fallback;
  }
}

export function classNames(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}
