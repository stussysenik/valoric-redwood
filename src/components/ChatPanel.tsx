// ChatPanel — AI conversation interface
import type { AppModel, Msg } from "../core/model";
import type { CSSProperties } from "react";

interface ChatPanelProps {
  model: AppModel;
  dispatch: (msg: Msg) => void;
}

export function ChatPanel({ model, dispatch }: ChatPanelProps) {
  if (!model.chatOpen) return null;

  return (
    <aside style={styles.chatPanel}>
      <div style={styles.header}>
        <span style={styles.headerTitle}>AI Panel</span>
        <button
          style={styles.closeBtn}
          onClick={() => dispatch({ type: "CHAT_TOGGLE" })}
          title="Close chat"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M3 3l8 8M11 3l-8 8" />
          </svg>
        </button>
      </div>

      <div style={styles.messages}>
        {model.messages.map(msg => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
        {model.chatStreaming && (
          <div style={styles.streamingIndicator}>
            <span className="pulse" style={styles.streamingDot} />
            <span style={styles.streamingText}>Generating…</span>
          </div>
        )}
      </div>

      <form
        style={styles.inputRow}
        onSubmit={e => {
          e.preventDefault();
          dispatch({ type: "CHAT_SUBMIT" });
        }}
      >
        <input
          style={styles.input}
          type="text"
          placeholder="Ask valoric…"
          value={model.chatInput}
          onChange={e => dispatch({ type: "CHAT_INPUT_SET", value: e.target.value })}
        />
        <button
          type="submit"
          style={styles.sendBtn}
          disabled={!model.chatInput.trim() || model.chatStreaming}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M2 8l12-5-5 12-2-5-5-2z" />
          </svg>
        </button>
      </form>
    </aside>
  );
}

function MessageBubble({ message }: { message: { role: string; content: string } }) {
  const isUser = message.role === "user";
  return (
    <div
      style={{
        ...styles.bubble,
        ...(isUser ? styles.bubbleUser : styles.bubbleAssistant),
        alignSelf: isUser ? "flex-end" : "flex-start",
      }}
    >
      {!isUser && (
        <div style={styles.roleTag}>
          {message.role === "system" ? "SYS" : "AI"}
        </div>
      )}
      <div style={styles.bubbleContent}>{message.content}</div>
    </div>
  );
}

// ── Styles ─────────────────────────────────────────────────────────

const styles: Record<string, CSSProperties> = {
  chatPanel: {
    width: 360,
    display: "flex",
    flexDirection: "column",
    borderLeft: "1px solid var(--hairline)",
    background: "var(--surface-raised)",
    minHeight: 0,
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "8px 12px",
    borderBottom: "1px solid var(--hairline)",
    flexShrink: 0,
  },
  headerTitle: {
    fontSize: 12,
    fontWeight: 600,
    color: "var(--text-secondary)",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  },
  closeBtn: {
    width: 24,
    height: 24,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 4,
    color: "var(--text-muted)",
  },
  messages: {
    flex: 1,
    overflowY: "auto",
    padding: 12,
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
  bubble: {
    maxWidth: "85%",
    padding: "8px 12px",
    borderRadius: 8,
    fontSize: 13,
    lineHeight: 1.5,
  },
  bubbleUser: {
    background: "var(--accent)",
    color: "#fff",
  },
  bubbleAssistant: {
    background: "var(--surface-sunken)",
    border: "1px solid var(--hairline)",
  },
  roleTag: {
    fontSize: 10,
    fontWeight: 600,
    color: "var(--text-muted)",
    marginBottom: 4,
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  },
  bubbleContent: {
    whiteSpace: "pre-wrap",
    wordBreak: "break-word",
  },
  inputRow: {
    display: "flex",
    gap: 8,
    padding: 8,
    borderTop: "1px solid var(--hairline)",
    flexShrink: 0,
  },
  input: {
    flex: 1,
    padding: "8px 12px",
    borderRadius: 6,
    border: "1px solid var(--hairline)",
    background: "var(--surface-sunken)",
    fontSize: 13,
    outline: "none",
    transition: "border-color var(--m-fast) var(--m-ease)",
  },
  sendBtn: {
    width: 36,
    height: 36,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 6,
    background: "var(--accent)",
    color: "#fff",
    flexShrink: 0,
  },
  streamingIndicator: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "4px 0",
    color: "var(--text-muted)",
    fontSize: 12,
  },
  streamingDot: {
    width: 6,
    height: 6,
    borderRadius: 999,
    background: "var(--golem)",
  },
  streamingText: {
    fontStyle: "italic",
  },
};
