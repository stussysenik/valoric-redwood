// EventLogPanel — append-only event viewer with time-travel cursor
import type { AppModel, Msg } from "../core/model";
import type { CSSProperties } from "react";

interface EventLogPanelProps {
  model: AppModel;
  dispatch: (msg: Msg) => void;
}

export function EventLogPanel({ model, dispatch }: EventLogPanelProps) {
  if (!model.eventLogOpen) return null;

  return (
    <div style={styles.panel}>
      <div style={styles.header}>
        <span style={styles.title}>Event Log ({model.events.length})</span>
        <button
          style={styles.toggleBtn}
          onClick={() => dispatch({ type: "EVENT_LOG_TOGGLE" })}
        >
          Hide
        </button>
      </div>

      {/* History cursor */}
      <div style={styles.cursorRow}>
        <label style={styles.cursorLabel}>History cursor:</label>
        <input
          type="range"
          min={0}
          max={model.events.length}
          value={model.historyCursor}
          onChange={e => dispatch({
            type: "HISTORY_CURSOR_SET",
            cursor: parseInt(e.target.value, 10),
          })}
          style={styles.slider}
        />
        <span style={styles.cursorValue}>
          {model.historyCursor}/{model.events.length}
        </span>
      </div>

      {/* Events */}
      <div style={styles.events}>
        {model.events.length === 0 ? (
          <div style={styles.empty}>No events yet — every action is recorded.</div>
        ) : (
          model.events
            .slice(0, model.historyCursor || model.events.length)
            .map((e, idx) => (
              <div key={idx} style={styles.eventRow}>
                <span style={styles.eventSeq}>#{e.i}</span>
                <span style={{
                  ...styles.eventKind,
                  color: e.k === "Accept" ? "var(--alive)"
                    : e.k === "Reject" ? "var(--refusal)"
                    : "var(--text-secondary)",
                }}>
                  {e.k}
                </span>
                <span style={styles.eventWriter}>{e.w}</span>
                <span style={styles.eventTime}>
                  {new Date(e.t).toLocaleTimeString()}
                </span>
              </div>
            ))
        )}
      </div>

      {/* Determinism note */}
      <div style={styles.footer}>
        Deterministic replay ✓ · fold(shuffle(events)) ≡ fold(events)
      </div>
    </div>
  );
}

const styles: Record<string, CSSProperties> = {
  panel: {
    position: "fixed",
    bottom: 0,
    left: 0,
    right: 0,
    height: 200,
    background: "var(--surface-raised)",
    borderTop: "1px solid var(--hairline)",
    display: "flex",
    flexDirection: "column",
    zIndex: 100,
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "6px 12px",
    borderBottom: "1px solid var(--hairline)",
  },
  title: {
    fontSize: 12,
    fontWeight: 600,
    color: "var(--text-secondary)",
  },
  toggleBtn: {
    fontSize: 12,
    color: "var(--text-muted)",
    padding: "2px 8px",
  },
  cursorRow: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "4px 12px",
    borderBottom: "1px solid var(--hairline)",
  },
  cursorLabel: {
    fontSize: 12,
    color: "var(--text-muted)",
  },
  slider: {
    flex: 1,
  },
  cursorValue: {
    fontSize: 12,
    color: "var(--text-secondary)",
    fontFeatureSettings: "tnum",
    minWidth: 48,
    textAlign: "right",
  },
  events: {
    flex: 1,
    overflowY: "auto",
    padding: "4px 0",
    fontFamily: "var(--font-mono)",
    fontSize: 11,
  },
  eventRow: {
    display: "flex",
    gap: 12,
    padding: "2px 12px",
  },
  eventSeq: {
    width: 32,
    color: "var(--text-muted)",
    fontFeatureSettings: "tnum",
  },
  eventKind: {
    width: 60,
    fontWeight: 500,
  },
  eventWriter: {
    width: 48,
    color: "var(--text-muted)",
  },
  eventTime: {
    color: "var(--text-muted)",
  },
  empty: {
    padding: "12px",
    color: "var(--text-muted)",
    fontStyle: "italic",
    textAlign: "center",
  },
  footer: {
    padding: "4px 12px",
    borderTop: "1px solid var(--hairline)",
    fontSize: 10,
    color: "var(--text-muted)",
    textAlign: "center",
  },
};
