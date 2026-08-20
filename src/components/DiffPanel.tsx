// DiffPanel — brownfield diff viewer
import type { AppModel, Msg } from "../core/model";
import type { CSSProperties } from "react";

interface DiffPanelProps {
  model: AppModel;
  dispatch: (msg: Msg) => void;
}

export function DiffPanel({ model }: DiffPanelProps) {
  void model.generations[model.generations.length - 1];

  return (
    <div style={styles.panel}>
      <div style={styles.header}>
        <span style={styles.title}>Diff View</span>
        <span style={styles.subtitle}>Brownfield changes — accept or reject</span>
      </div>

      {/* Stats */}
      <div style={styles.statsRow}>
        <div style={styles.stat}>
          <span style={styles.statValue}>{model.generations.length}</span>
          <span style={styles.statLabel}>generations</span>
        </div>
        <div style={styles.stat}>
          <span style={{ ...styles.statValue, color: "var(--alive)" }}>
            {model.generations.filter(g => g.status === "done").length}
          </span>
          <span style={styles.statLabel}>accepted</span>
        </div>
        <div style={styles.stat}>
          <span style={{ ...styles.statValue, color: "var(--refusal)" }}>
            {model.generations.filter(g => g.status === "rejected").length}
          </span>
          <span style={styles.statLabel}>rejected</span>
        </div>
        <div style={styles.stat}>
          <span style={styles.statValue}>{model.events.length}</span>
          <span style={styles.statLabel}>events</span>
        </div>
      </div>

      {/* Generation list */}
      <div style={styles.list}>
        {model.generations.length === 0 ? (
          <div style={styles.empty}>
            No generations yet. Describe an idea and hit Generate.
          </div>
        ) : (
          [...model.generations].reverse().map(g => (
            <div key={g.id} style={styles.listItem}>
              <div style={styles.listHeader}>
                <span style={{
                  ...styles.kindBadge,
                  background: g.kind === "greenfield" ? "var(--grammar-soft)"
                    : g.kind === "brownfield" ? "var(--golem-soft)"
                    : "var(--alive-soft)",
                }}>
                  {g.kind}
                </span>
                <span style={styles.listPrompt}>{g.prompt}</span>
              </div>
              <div style={styles.listFooter}>
                <span style={{
                  ...styles.statusDot,
                  background: g.status === "done" ? "var(--alive)"
                    : g.status === "rejected" ? "var(--refusal)"
                    : "var(--golem)",
                }} />
                <span style={styles.listStatus}>{g.status}</span>
                <span style={styles.listTime}>
                  {new Date(g.createdAt).toLocaleTimeString()}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Lean4-style proof note */}
      <div style={styles.leanNote}>
        <strong>Lean4 principle:</strong> every generation is a specification attempt.
        Accept = proof succeeds. Refusal = type mismatch. The event log is your infinite proof trace.
      </div>
    </div>
  );
}

const styles: Record<string, CSSProperties> = {
  panel: {
    display: "flex",
    flexDirection: "column",
    gap: 16,
    padding: 24,
    maxWidth: 720,
    margin: "0 auto",
    width: "100%",
  },
  header: {
    display: "flex",
    flexDirection: "column",
    gap: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: 600,
  },
  subtitle: {
    fontSize: 13,
    color: "var(--text-muted)",
  },
  statsRow: {
    display: "flex",
    gap: 24,
    padding: "12px 0",
    borderTop: "1px solid var(--hairline)",
    borderBottom: "1px solid var(--hairline)",
  },
  stat: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 2,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 600,
    fontFeatureSettings: "tnum",
  },
  statLabel: {
    fontSize: 11,
    color: "var(--text-muted)",
    textTransform: "uppercase",
  },
  list: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
    maxHeight: 400,
    overflowY: "auto",
  },
  listItem: {
    border: "1px solid var(--hairline)",
    borderRadius: 6,
    padding: "10px 12px",
    display: "flex",
    flexDirection: "column",
    gap: 6,
  },
  listHeader: {
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  kindBadge: {
    fontSize: 10,
    fontWeight: 600,
    padding: "2px 8px",
    borderRadius: 999,
    textTransform: "uppercase",
    flexShrink: 0,
  },
  listPrompt: {
    fontSize: 13,
    color: "var(--text-primary)",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  listFooter: {
    display: "flex",
    alignItems: "center",
    gap: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 999,
  },
  listStatus: {
    fontSize: 12,
    color: "var(--text-secondary)",
    textTransform: "capitalize",
  },
  listTime: {
    fontSize: 11,
    color: "var(--text-muted)",
    marginLeft: "auto",
  },
  empty: {
    padding: 24,
    textAlign: "center",
    color: "var(--text-muted)",
    fontStyle: "italic",
  },
  leanNote: {
    padding: 12,
    borderRadius: 6,
    background: "var(--surface-sunken)",
    border: "1px solid var(--hairline)",
    fontSize: 12,
    color: "var(--text-secondary)",
    lineHeight: 1.5,
  },
};
