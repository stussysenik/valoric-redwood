// Sidebar — navigation rail + project tree
import type { AppModel, Msg } from "../core/model";
import type { CSSProperties } from "react";

interface SidebarProps {
  model: AppModel;
  dispatch: (msg: Msg) => void;
}

export function Sidebar({ model, dispatch }: SidebarProps) {
  if (!model.sidebarOpen) return null;

  return (
    <aside style={styles.sidebar}>
      {/* Rail */}
      <div style={styles.rail}>
        <button
          style={iconBtnStyle(model.activeScreen === "home")}
          onClick={() => dispatch({ type: "ACTIVE_SCREEN_SET", screen: "home" })}
          title="Home"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M3 10L10 3l7 7M5 8v8h10V8" />
          </svg>
        </button>
        <button
          style={iconBtnStyle(model.activePanel === "gen")}
          onClick={() => dispatch({ type: "ACTIVE_PANEL_SET", panel: "gen" })}
          title="Generate"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M10 3v14M3 10h14" />
          </svg>
        </button>
        <button
          style={iconBtnStyle(model.activePanel === "events")}
          onClick={() => dispatch({ type: "ACTIVE_PANEL_SET", panel: "events" })}
          title="Events"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="10" cy="10" r="7" />
            <path d="M10 6v4l3 3" />
          </svg>
        </button>
        <button
          style={iconBtnStyle(model.activePanel === "diff")}
          onClick={() => dispatch({ type: "ACTIVE_PANEL_SET", panel: "diff" })}
          title="Diff"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="3" width="6" height="6" rx="1" />
            <rect x="11" y="11" width="6" height="6" rx="1" />
            <path d="M7 7l6 6" />
          </svg>
        </button>
      </div>

      {/* Dock */}
      <div style={styles.dock}>
        {/* Tree */}
        <div style={styles.dockSection}>
          <div style={styles.dockTitle}>Project</div>
          {model.tree.map(node => (
            <TreeNodeView
              key={node.id}
              node={node}
              active={model.activeScreen === node.id}
              onSelect={(id) => dispatch({ type: "TREE_NODE_SELECT", nodeId: id })}
            />
          ))}
        </div>

        {/* Infra status */}
        <div style={styles.dockSection}>
          <div style={styles.dockTitle}>Infra / 24-7</div>
          {model.infraServices.map(s => (
            <div key={s.name} style={styles.infraRow}>
              <span style={{
                ...styles.infraDot,
                background: s.status === "up" ? "var(--alive)"
                  : s.status === "degraded" ? "var(--golem)"
                  : "var(--refusal)",
              }} />
              <span style={styles.infraName}>{s.name}</span>
              <span style={styles.infraUptime}>{s.uptime}%</span>
            </div>
          ))}
        </div>

        {/* Event count */}
        <div style={styles.dockSection}>
          <div style={styles.dockTitle}>Event Log</div>
          <div style={styles.eventCount}>{model.events.length} events</div>
          <div style={styles.kernelInfo}>
            <span style={{
              ...styles.kernelDot,
              background: model.kernelStatus === "live" ? "var(--alive)"
                : model.kernelStatus === "error" ? "var(--refusal)"
                : "var(--golem)",
            }} />
            <span>{model.kernelVersion}</span>
          </div>
        </div>
      </div>
    </aside>
  );
}

interface TreeNodeViewProps {
  node: { id: string; label: string; kind: string; children?: Array<{ id: string; label: string; kind: string }> };
  active: boolean;
  onSelect: (id: string) => void;
}

function TreeNodeView({ node, active, onSelect }: TreeNodeViewProps) {
  return (
    <div>
      <button
        style={{
          ...styles.treeItem,
          ...(active ? styles.treeItemActive : {}),
          color: active ? "var(--accent)" : "var(--text-primary)",
        }}
        onClick={() => onSelect(node.id)}
      >
        {node.label}
      </button>
      {node.children?.length ? (
        <div style={{ marginLeft: 12 }}>
          {node.children.map(c => (
            <button
              key={c.id}
              style={styles.treeItem}
              onClick={() => onSelect(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

// ── Styles ─────────────────────────────────────────────────────────

const styles: Record<string, CSSProperties> = {
  sidebar: {
    display: "flex",
    borderRight: "1px solid var(--hairline)",
    background: "var(--surface-raised)",
    minHeight: 0,
  },
  rail: {
    width: 56,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 2,
    padding: "8px 0",
    borderRight: "1px solid var(--hairline)",
  },
  dock: {
    width: 240,
    padding: "12px 0",
    display: "flex",
    flexDirection: "column",
    gap: 16,
    overflowY: "auto",
  },
  dockSection: {
    display: "flex",
    flexDirection: "column",
    gap: 4,
    padding: "0 12px",
  },
  dockTitle: {
    fontSize: 11,
    fontWeight: 600,
    color: "var(--text-muted)",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    marginBottom: 4,
  },
  treeItem: {
    display: "block",
    width: "100%",
    textAlign: "left",
    padding: "4px 8px",
    borderRadius: 4,
    fontSize: 13,
    cursor: "pointer",
    color: "var(--text-primary)",
    background: "transparent",
    transition: "background var(--m-fast) var(--m-ease), color var(--m-fast) var(--m-ease)",
  },
  treeItemActive: {
    background: "var(--grammar-soft)",
    fontWeight: 500,
  },
  infraRow: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    padding: "2px 8px",
    fontSize: 12,
  },
  infraDot: {
    width: 6,
    height: 6,
    borderRadius: 999,
    flexShrink: 0,
  },
  infraName: {
    flex: 1,
    color: "var(--text-secondary)",
  },
  infraUptime: {
    color: "var(--text-muted)",
    fontFeatureSettings: "tnum",
  },
  eventCount: {
    fontSize: 12,
    color: "var(--text-secondary)",
    padding: "2px 8px",
  },
  kernelInfo: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    fontSize: 11,
    color: "var(--text-muted)",
    padding: "2px 8px",
    marginTop: 4,
  },
  kernelDot: {
    width: 6,
    height: 6,
    borderRadius: 999,
    flexShrink: 0,
  },
};

function iconBtnStyle(active: boolean): CSSProperties {
  return {
    width: 36,
    height: 36,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 6,
    background: active ? "var(--grammar-soft)" : "transparent",
    color: active ? "var(--accent)" : "var(--text-secondary)",
    transition: "background var(--m-fast) var(--m-ease), color var(--m-fast) var(--m-ease)",
  };
}
