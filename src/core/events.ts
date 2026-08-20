// Event sourcing core — adapted from valoric kernel/events/
// Append-only event log + pure fold + deterministic replay

export type Writer = "Human" | "Golem" | "System";
export type EventKind = "Key" | "Pointer" | "Struct" | "Mark" | "Accept" | "Reject" | "Gen" | "Msg";

export interface ValoricEvent {
  i: number;       // sequence number
  t: number;       // timestamp
  w: Writer;       // writer
  k: EventKind;    // kind
  p: unknown;      // payload
}

export function createEvent(i: number, w: Writer, k: EventKind, p: unknown): ValoricEvent {
  return { i, t: Date.now(), w, k, p };
}

export function eventToJson(e: ValoricEvent): string {
  return JSON.stringify({ i: e.i, t: e.t, w: e.w, k: e.k, p: e.p });
}

export function eventFromJson(s: string): ValoricEvent {
  const o = JSON.parse(s) as ValoricEvent;
  return { i: o.i, t: o.t, w: o.w, k: o.k, p: o.p };
}

// Append-only log
export class EventLog {
  private events: ValoricEvent[] = [];
  private nextSeq = 0;
  private listeners: Array<(e: ValoricEvent) => void> = [];

  append(e: ValoricEvent): void {
    const ev = e.i >= 0 ? e : { ...e, i: this.nextSeq++ };
    this.events.push(ev);
    this.nextSeq = Math.max(this.nextSeq, ev.i + 1);
    for (const l of this.listeners) l(ev);
  }

  all(): readonly ValoricEvent[] {
    return this.events;
  }

  last(): ValoricEvent | undefined {
    return this.events[this.events.length - 1];
  }

  seq(): number {
    return this.nextSeq;
  }

  subscribe(fn: (e: ValoricEvent) => void): () => void {
    this.listeners.push(fn);
    return () => {
      this.listeners = this.listeners.filter(l => l !== fn);
    };
  }

  // Deterministic replay — pure fold
  fold<S>(initial: S, reducer: (state: S, event: ValoricEvent) => S): S {
    return this.events.reduce(reducer, initial);
  }

  // Serialize to JSONL for persistence
  serialize(): string {
    return this.events.map(eventToJson).join("\n") + (this.events.length ? "\n" : "");
  }

  // Load from JSONL
  static deserialize(data: string): EventLog {
    const log = new EventLog();
    const lines = data.split("\n").filter(l => l.trim());
    for (const line of lines) {
      try {
        log.append(eventFromJson(line));
      } catch {
        // skip malformed
      }
    }
    return log;
  }
}

// Deterministic replay test: fold(shuffle(events)) === fold(events)
// (convergence property)
export function verifyDeterminism<S>(
  events: ValoricEvent[],
  initial: S,
  reducer: (s: S, e: ValoricEvent) => S,
): boolean {
  const ordered = events.reduce(reducer, initial);
  const shuffled = [...events].sort(() => Math.random() - 0.5).reduce(reducer, initial);
  return JSON.stringify(ordered) === JSON.stringify(shuffled);
}
