// GenerationPanel — the idea sculpting interface
// User converses with the idea, controls scope/length, sees process
import { useState } from "react";
import type { AppModel, Msg } from "../core/model";
import { runGeneration } from "../core/gen/generate";
import { GenerationProcess } from "./GenerationProcess";

interface GenerationPanelProps {
  model: AppModel;
  dispatch: (msg: Msg) => void;
}

export function GenerationPanel({ model, dispatch }: GenerationPanelProps) {
  const [showScope, setShowScope] = useState(false);
  const [showProcess, setShowProcess] = useState(false);

  const submit = () => {
    const result = runGeneration({
      prompt: model.genPrompt,
      scope: model.genScope,
    });
    // Log the generation event
    dispatch({
      type: "EVENT_APPEND",
      event: {
        i: model.events.length,
        t: Date.now(),
        w: "Human",
        k: "Gen",
        p: { prompt: model.genPrompt, scope: model.genScope, length: model.genLength },
      },
    });
    if (result.ok) {
      dispatch({ type: "GEN_SUBMIT" });
      setShowProcess(true);
      // Simulate async generation completion
      setTimeout(() => {
        dispatch({
          type: "GEN_COMPLETE",
          generationId: `gen-${Date.now()}`,
          output: result.output,
        });
        dispatch({
          type: "EVENT_APPEND",
          event: {
            i: model.events.length,
            t: Date.now(),
            w: "Golem",
            k: "Accept",
            p: { generationId: `gen-${Date.now()}` },
          },
        });
        setShowProcess(false);
      }, 3500);
    } else {
      dispatch({
        type: "GEN_REJECT",
        generationId: `gen-${Date.now()}`,
        reason: result.output,
      });
      dispatch({
        type: "EVENT_APPEND",
        event: {
          i: model.events.length,
          t: Date.now(),
          w: "Golem",
          k: "Reject",
          p: { rule: result.rule, reason: result.output },
        },
      });
    }
  };

  return (
    <div style={styles.panel}>
      <div style={styles.header}>
        <span style={styles.title}>Idea Sculptor</span>
        <button
          style={styles.scopeToggle}
          onClick={() => setShowScope(!showScope)}
        >
          {model.genScope} ▾
        </button>
      </div>

      {showScope && (
        <div style={styles.scopePanel}>
          {(["greenfield", "brownfield", "diff"] as const).map(s => (
            <button
              key={s}
              style={{
                ...styles.scopeBtn,
                ...(model.genScope === s ? styles.scopeBtnActive : {}),
              }}
              onClick={() => {
                dispatch({ type: "GEN_SCOPE_SET", scope: s });
                setShowScope(false);
              }}
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <div style={styles.promptArea}>
        <textarea
          style={styles.textarea}
          placeholder="Describe your idea… e.g. 'A dashboard that shows real-time infra health with a sidebar tree and chat panel'"
          value={model.genPrompt}
          onChange={e => dispatch({ type: "GEN_PROMPT_SET", value: e.target.value })}
          rows={4}
        />
        <div style={styles.promptFooter}>
          <div style={styles.lengthControl}>
            <span style={styles.lengthLabel}>Length: {model.genLength}</span>
            <input
              type="range"
              min={1}
              max={10}
              value={model.genLength}
              onChange={e => dispatch({ type: "GEN_LENGTH_SET", value: parseInt(e.target.value, 10) })}
              style={styles.lengthSlider}
            />
          </div>
          <button
            style={styles.genBtn}
            onClick={submit}
            disabled={!model.genPrompt.trim() || model.genPending}
          >
            {model.genPending ? "Generating…" : "Generate"}
          </button>
        </div>
      </div>

      {/* Visual Generation Process */}
      <GenerationProcess
        active={showProcess || model.genPending}
        scope={model.genScope}
        prompt={model.genPrompt}
        onComplete={() => setShowProcess(false)}
      />

      {/* Generation output */}
      {model.generations.length > 0 && (
        <div style={styles.outputArea}>
          <div style={styles.outputHeader}>
            <span style={styles.outputTitle}>Latest Output</span>
            <span style={{
              ...styles.statusBadge,
              color: model.generations[model.generations.length - 1]?.status === "done"
                ? "var(--alive)"
                : model.generations[model.generations.length - 1]?.status === "rejected"
                  ? "var(--refusal)"
                  : "var(--golem)",
            }}>
              {model.generations[model.generations.length - 1]?.status}
            </span>
          </div>
          <pre style={styles.outputCode}>
            {model.generations[model.generations.length - 1]?.output || "…"}
          </pre>
        </div>
      )}

      {/* Accept/Reject controls */}
      {model.generations.length > 0 && model.generations[model.generations.length - 1]?.status === "done" && (
        <div style={styles.actionRow}>
          <button
            style={styles.acceptBtn}
            onClick={() => {
              dispatch({
                type: "EVENT_APPEND",
                event: {
                  i: model.events.length,
                  t: Date.now(),
                  w: "Human",
                  k: "Accept",
                  p: { generationId: model.generations[model.generations.length - 1]?.id },
                },
              });
            }}
          >
            ✓ Accept
          </button>
          <button
            style={styles.rejectBtn}
            onClick={() => {
              dispatch({
                type: "EVENT_APPEND",
                event: {
                  i: model.events.length,
                  t: Date.now(),
                  w: "Human",
                  k: "Reject",
                  p: { generationId: model.generations[model.generations.length - 1]?.id },
                },
              });
            }}
          >
            ✗ Reject
          </button>
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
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
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: 20,
    fontWeight: 600,
  },
  scopeToggle: {
    fontSize: 12,
    padding: "4px 12px",
    borderRadius: 6,
    border: "1px solid var(--hairline)",
    background: "var(--surface-sunken)",
    color: "var(--text-secondary)",
    textTransform: "capitalize",
  },
  scopePanel: {
    display: "flex",
    gap: 8,
  },
  scopeBtn: {
    padding: "4px 12px",
    borderRadius: 6,
    border: "1px solid var(--hairline)",
    background: "var(--surface-sunken)",
    color: "var(--text-secondary)",
    fontSize: 12,
    textTransform: "capitalize",
  },
  scopeBtnActive: {
    background: "var(--grammar-soft)",
    color: "var(--accent)",
    borderColor: "var(--accent)",
  },
  promptArea: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
  textarea: {
    width: "100%",
    padding: 12,
    borderRadius: 8,
    border: "1px solid var(--hairline)",
    background: "var(--surface-sunken)",
    fontSize: 14,
    lineHeight: 1.6,
    resize: "vertical",
    outline: "none",
    fontFamily: "var(--font-sans)",
  },
  promptFooter: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  lengthControl: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  lengthLabel: {
    fontSize: 12,
    color: "var(--text-muted)",
    minWidth: 60,
  },
  lengthSlider: {
    flex: 1,
    maxWidth: 200,
  },
  genBtn: {
    padding: "8px 20px",
    borderRadius: 6,
    background: "var(--accent)",
    color: "#fff",
    fontSize: 13,
    fontWeight: 500,
    flexShrink: 0,
  },
  outputArea: {
    border: "1px solid var(--hairline)",
    borderRadius: 8,
    overflow: "hidden",
  },
  outputHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "8px 12px",
    borderBottom: "1px solid var(--hairline)",
    background: "var(--surface-sunken)",
  },
  outputTitle: {
    fontSize: 12,
    fontWeight: 600,
    color: "var(--text-secondary)",
  },
  statusBadge: {
    fontSize: 11,
    fontWeight: 500,
    textTransform: "uppercase",
  },
  outputCode: {
    padding: 12,
    fontSize: 12,
    lineHeight: 1.5,
    overflow: "auto",
    margin: 0,
    fontFamily: "var(--font-mono)",
    color: "var(--text-primary)",
    background: "var(--surface-raised)",
  },
  actionRow: {
    display: "flex",
    gap: 8,
    justifyContent: "flex-end",
  },
  acceptBtn: {
    padding: "8px 16px",
    borderRadius: 6,
    background: "var(--alive)",
    color: "#fff",
    fontSize: 13,
    fontWeight: 500,
  },
  rejectBtn: {
    padding: "8px 16px",
    borderRadius: 6,
    background: "var(--surface-sunken)",
    border: "1px solid var(--hairline)",
    color: "var(--refusal)",
    fontSize: 13,
    fontWeight: 500,
  },
};
