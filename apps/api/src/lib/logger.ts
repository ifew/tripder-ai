/** Minimal structured logger. JSON lines in production, readable in dev. */
type Level = 'info' | 'warn' | 'error';

function emit(level: Level, message: string, meta?: Record<string, unknown>): void {
  const entry = { level, message, ...meta, ts: new Date().toISOString() };
  const line = process.env.NODE_ENV === 'production' ? JSON.stringify(entry) : `[${level}] ${message}` + (meta ? ` ${JSON.stringify(meta)}` : '');
  if (level === 'error') console.error(line);
  else if (level === 'warn') console.warn(line);
  else console.log(line);
}

export const logger = {
  info: (m: string, meta?: Record<string, unknown>) => emit('info', m, meta),
  warn: (m: string, meta?: Record<string, unknown>) => emit('warn', m, meta),
  error: (m: string, meta?: Record<string, unknown>) => emit('error', m, meta),
};
