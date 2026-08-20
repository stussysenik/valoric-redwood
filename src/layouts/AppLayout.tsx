// AppLayout — composes Sidebar + MainContent + ChatPanel + EventLogPanel
import type { AppModel, Msg, TreeNode } from "../core/model";
import type { CSSProperties } from "react";
import { Sidebar } from "../components/Sidebar";
import { ChatPanel } from "../components/ChatPanel";
import { EventLogPanel } from "../components/EventLogPanel";
import { GenerationPanel } from "../components/GenerationPanel";
import { DiffPanel } from "../components/DiffPanel";

interface AppLayoutProps {
  model: AppModel;
  dispatch: (msg: Msg) => void;
}

export function AppLayout({ model, dispatch }: AppLayoutProps) {
  return (
    <div style={styles.root}>
      <Sidebar model={model} dispatch={dispatch} />
      <main style={styles.main}>
        <MainContent model={model} dispatch={dispatch} />
        <EventLogPanel model={model} dispatch={dispatch} />
      </main>
      <ChatPanel model={model} dispatch={dispatch} />
    </div>
  );
}

function MainContent({ model, dispatch }: AppLayoutProps) {
  return (
    <div style={styles.content}>
      {model.activePanel === "gen" && (
        <GenerationPanel model={model} dispatch={dispatch} />
      )}
      {model.activePanel === "diff" && (
        <DiffPanel model={model} dispatch={dispatch} />
      )}
      {model.activePanel === "events" && (
        <EventsView model={model} dispatch={dispatch} />
      )}
      {model.activePanel === "tree" && (
        <TreeView model={model} dispatch={dispatch} />
      )}
    </div>
  );
}

function EventsView({ model }: AppLayoutProps) {
  return (
    <div style={styles.panel}>
      <h2 style={styles.heading}>All Events</h2>
      <p style={styles.subheading}>
        Every action is an append-only event. Infinite history, full traceability.
      </p>
      <div style={styles.eventsList}>
        {model.events.map((e, i) => (
          <div key={i} style={styles.eventCard}>
            <div style={styles.eventMeta}>
              <span style={styles.eventId}>#{e.i}</span>
              <span style={{ ...styles.eventKind, color: kindColor(e.k) }}>{e.k}</span>
              <span style={styles.eventWriter}>{e.w}</span>
              <span style={styles.eventTime}>{new Date(e.t).toLocaleString()}</span>
            </div>
            <pre style={styles.eventPayload}>{JSON.stringify(e.p, null, 2)}</pre>
          </div>
        ))}
        {model.events.length === 0 && (
          <div style={styles.empty}>No events yet.</div>
        )}
      </div>
    </div>
  );
}

function TreeView({ model }: AppLayoutProps) {
  return (
    <div style={styles.panel}>
      <h2 style={styles.heading}>Project Tree</h2>
      <p style={styles.subheading}>Visual document model — each node is a screen/component/layout.</p>
      <div style={styles.treeView}>
        {model.tree.map(node => (
          <TreeNodeView key={node.id} node={node} depth={0} />
        ))}
      </div>
    </div>
  );
}

function TreeNodeView({ node, depth }: { node: TreeNode; depth: number }) {
  return (
    <div style={{ marginLeft: depth * 16 }}>
      <div style={styles.treeNode}>
        <span style={styles.treeKind}>{node.kind}</span>
        <span style={styles.treeLabel}>{node.label}</span>
      </div>
      {node.children?.map((c) => (
        <TreeNodeView key={c.id} node={c} depth={depth + 1} />
      ))}
    </div>
  );
}

function kindColor(k: string): string {
  switch (k) {
    case "Accept": return "var(--alive)";
    case "Reject": return "var(--refusal)";
    case "Gen": return "var(--golem)";
    default: return "var(--text-secondary)";
  }
}

const styles: Record<string, CSSProperties> = {
  root: {
    display: "flex",
    height: "100%",
    overflow: "hidden",
  },
  main: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    minHeight: 0,
    minWidth: 0,
  },
  content: {
    flex: 1,
    overflowY: "auto",
    minHeight: 0,
  },
  panel: {
    padding: 24,
    maxWidth: 720,
    margin: "0 auto",
    width: "100%",
  },
  heading: {
    fontSize: 20,
    fontWeight: 600,
    margin: "0 0 4px 0",
  },
  subheading: {
    fontSize: 13,
    color: "var(--text-muted)",
    margin: "0 0 16px 0",
  },
  eventsList: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
  eventCard: {
    border: "1px solid var(--hairline)",
    borderRadius: 6,
    padding: 12,
  },
  eventMeta: {
    display: "flex",
    gap: 12,
    alignItems: "center",
    marginBottom: 8,
  },
  eventId: {
    fontSize: 12,
    fontWeight: 600,
    color: "var(--text-muted)",
  },
  eventKind: {
    fontSize: 12,
    fontWeight: 600,
  },
  eventWriter: {
    fontSize: 11,
    color: "var(--text-muted)",
  },
  eventTime: {
    fontSize: 11,
    color: "var(--text-muted)",
    marginLeft: "auto",
  },
  eventPayload: {
    fontSize: 11,
    fontFamily: "var(--font-mono)",
    color: "var(--text-secondary)",
    margin: 0,
    whiteSpace: "pre-wrap",
  },
  treeView: {
    fontFamily: "var(--font-mono)",
    fontSize: 13,
  },
  treeNode: {
    display: "flex",
    gap: 8,
    padding: "4px 0",
  },
  treeKind: {
    fontSize: 11,
    color: "var(--text-muted)",
    textTransform: "uppercase",
    width: 80,
  },
  treeLabel: {
    color: "var(--text-primary)",
  },
  empty: {
    padding: 24,
    textAlign: "center",
    color: "var(--text-muted)",
    fontStyle: "italic",
  },
};
