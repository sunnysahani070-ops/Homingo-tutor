import { OlostepTelemetryEvent } from './types';

// Persist telemetry log across Next.js route compilation chunks using globalThis
const globalForTelemetry = globalThis as unknown as {
  __olostepTelemetryLog?: OlostepTelemetryEvent[];
};

const telemetryLog: OlostepTelemetryEvent[] =
  globalForTelemetry.__olostepTelemetryLog ?? (globalForTelemetry.__olostepTelemetryLog = []);

export function recordOlostepEvent(event: Omit<OlostepTelemetryEvent, 'id' | 'timestamp'>): OlostepTelemetryEvent {
  const fullEvent: OlostepTelemetryEvent = {
    ...event,
    id: `olo_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    timestamp: new Date().toISOString(),
  };

  telemetryLog.unshift(fullEvent);
  if (telemetryLog.length > 50) {
    telemetryLog.pop();
  }

  return fullEvent;
}

export function getOlostepTelemetry(limit: number = 20): OlostepTelemetryEvent[] {
  return telemetryLog.slice(0, limit);
}

export function clearOlostepTelemetry(): void {
  telemetryLog.length = 0;
}
