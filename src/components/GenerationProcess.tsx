// GenerationProcess.tsx — visual step-by-step generation process
// Shows: Prompt → Analyze → Generate → Repair → Verify → Result
import { useState, useEffect } from "react";
import type { CSSProperties } from "react";

interface ProcessStep {
  id: string;
  label: string;
  status: "pending" | "running" | "done" | "error";
  detail?: string;
}

interface GenerationProcessProps {
  active: boolean;
  scope: "greenfield" | "brownfield" | "diff";
  prompt: string;
  onComplete: () => void;
}

export function GenerationProcess({ active, scope, prompt, onComplete }: GenerationProcessProps) {
  const [steps, setSteps] = useState<ProcessStep[]>([
    { id: "prompt", label: "Parse prompt", status: "pending" },
    { id: "analyze", label: "Analyze scope", status: "pending" },
    { id: "retrieve", label: "Retrieve examples", status: "pending" },
    { id: "generate", label: "Generate IR", status: "pending" },
    { id: "repair", label: "Grammar repair", status: "pending" },
    { id: "verify", label: "Verify & fold", status: "pending" },
  ]);

  useEffect(() => {
    if (!active) {
      setSteps(steps.map(s => ({ ...s, status: "pending" })));
      return;
    }

    let cancelled = false;
    const runSteps = async () => {
      for (let i = 0; i < steps.length; i++) {
        if (cancelled) return;
        const current = steps[i];
        if (current == null) continue;
        setSteps(prev => prev.map((s, stepIdx) => ({
          ...s,
          status: stepIdx < i ? "done" : stepIdx === i ? "running" : "pending",
          detail: stepIdx === i ? getStepDetail(current.id, scope, prompt) : s.detail,
        })));
        await delay(300 + Math.random() * 400);
      }
      if (!cancelled) {
        setSteps(prev => prev.map(s => ({ ...s, status: "done" })));
        onComplete();
      }
    };
    runSteps();
    return () => { cancelled = true; };
  }, [active]);

  if (!active) return null;

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <span style={styles.title}>Generation Process</span>
        <span style={styles.scope}>{scope}</span>
      </div>
      <div style={styles.steps}>
        {steps.map((step) => (
          <div key={step.id} style={styles.step}>
            <div style={{
              ...styles.stepDot,
              background: step.status === "done" ? "var(--alive)"
                : step.status === "running" ? "var(--golem)"
                : step.status === "error" ? "var(--refusal)"
                : "var(--hairline)",
            }}>
              {step.status === "done" ? "✓" : step.status === "running" ? "●" : ""}
            </div>
            <div style={styles.stepContent}>
              <div style={{
                ...styles.stepLabel,
                color: step.status === "running" ? "var(--text-primary)"
                  : step.status === "done" ? "var(--text-secondary)"
                  : "var(--text-muted)",
              }}>
                {step.label}
              </div>
              {step.detail && step.status === "running" && (
                <div style={styles.stepDetail}>{step.detail}</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function getStepDetail(stepId: string, scope: string, prompt: string): string {
  switch (stepId) {
    case "prompt": return `"${prompt.slice(0, 40)}${prompt.length > 40 ? "..." : ""}"`;
    case "analyze": return `Mode: ${scope}`;
    case "retrieve": return "2 examples loaded";
    case "generate": return "Proposing IR...";
    case "repair": return "Validating grammar...";
    case "verify": return "Folding events...";
    default: return "";
  }
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

const styles: Record<string, CSSProperties> = {
  container: {
    border: "1px solid var(--hairline)",
    borderRadius: 8,
    padding: 16,
    background: "var(--surface-raised)",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  title: {
    fontSize: 13,
    fontWeight: 600,
    color: "var(--text-primary)",
  },
  scope: {
    fontSize: 11,
    color: "var(--text-muted)",
    textTransform: "capitalize",
  },
  steps: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
  step: {
    display: "flex",
    alignItems: "center",
    gap: 10,
  },
  stepDot: {
    width: 20,
    height: 20,
    borderRadius: 999,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 10,
    color: "#fff",
    flexShrink: 0,
    transition: "background var(--m-base) var(--m-ease)",
  },
  stepContent: {
    flex: 1,
    minWidth: 0,
  },
  stepLabel: {
    fontSize: 12,
    fontWeight: 500,
  },
  stepDetail: {
    fontSize: 11,
    color: "var(--text-muted)",
    marginTop: 2,
  },
};
