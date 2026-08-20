// Generation pipeline — greenfield, brownfield, diffing
// Adapted from valoric kernel/golem

export interface GenContext {
  prompt: string;
  scope: "greenfield" | "brownfield" | "diff";
  existingCode?: string;
  constraints?: string[];
}

export interface GenResult {
  ok: boolean;
  output: string;
  rule?: string;       // refusal rule if rejected
  path?: string;       // path if accepted
}

// ── Greenfield: generate new from scratch ──────────────────────────

export function generateGreenfield(ctx: GenContext): GenResult {
  // Minimal: echo the prompt as a stub. In v1, this calls an LLM
  // with the design tokens as context and returns IR.
  const { prompt } = ctx;
  if (!prompt.trim()) {
    return { ok: false, output: "Empty prompt", rule: "greenfield_empty_prompt" };
  }
  if (prompt.length < 3) {
    return { ok: false, output: "Prompt too short", rule: "greenfield_prompt_too_short" };
  }
  return {
    ok: true,
    output: `// Greenfield generation for: "${prompt}"\n// v0 stub — LLM integration pending\nexport default function GeneratedComponent() {\n  return <div>${prompt}</div>;\n}`,
  };
}

// ── Brownfield: modify existing code ───────────────────────────────

export function generateBrownfield(ctx: GenContext): GenResult {
  if (!ctx.existingCode) {
    return { ok: false, output: "No existing code provided", rule: "brownfield_no_existing" };
  }
  if (!ctx.prompt.trim()) {
    return { ok: false, output: "Empty prompt", rule: "brownfield_empty_prompt" };
  }
  return {
    ok: true,
    output: `// Brownfield edit for: "${ctx.prompt}"\n// Applied to existing code (${ctx.existingCode.length} chars)\n${ctx.existingCode}\n// --- modifications above ---`,
  };
}

// ── Diff: compute patch between before and after ───────────────────

export interface DiffResult {
  additions: number;
  deletions: number;
  hunks: Array<{ before: string; after: string }>;
}

export function computeDiff(before: string, after: string): DiffResult {
  // Simplified: line-level diff
  const bLines = before.split("\n");
  const aLines = after.split("\n");
  const hunks: Array<{ before: string; after: string }> = [];
  let additions = 0;
  let deletions = 0;

  // Simple LCS-based diff would go here. For v0, a naive line diff:
  const maxLen = Math.max(bLines.length, aLines.length);
  for (let i = 0; i < maxLen; i++) {
    const b = bLines[i] ?? "";
    const a = aLines[i] ?? "";
    if (b !== a) {
      if (b === "") additions++;
      else if (a === "") deletions++;
      else { additions++; deletions++; }
      hunks.push({ before: b, after: a });
    }
  }

  return { additions, deletions, hunks };
}

// ── Shared: run a generation through the pipeline ──────────────────

export function runGeneration(ctx: GenContext): GenResult {
  switch (ctx.scope) {
    case "greenfield":
      return generateGreenfield(ctx);
    case "brownfield":
      return generateBrownfield(ctx);
    case "diff":
      if (!ctx.existingCode) {
        return { ok: false, output: "Diff requires existing code", rule: "diff_no_existing" };
      }
      return { ok: true, output: "Diff stub — implement line diff" };
    default:
      const _exhaustive: never = ctx.scope;
      return { ok: false, output: `Unknown scope: ${_exhaustive}` };
  }
}
