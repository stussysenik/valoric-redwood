// TEA state — Model, Msg, and pure update function
// The Elm Architecture: Model → Update → View

import type { ValoricEvent } from "./events";

// ── Model ──────────────────────────────────────────────────────────

export interface Message {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  ts: number;
}

export interface Generation {
  id: string;
  kind: "greenfield" | "brownfield" | "diff";
  status: "pending" | "running" | "done" | "rejected";
  prompt: string;
  output: string;
  createdAt: number;
}

export interface TreeNode {
  id: string;
  label: string;
  kind: "screen" | "component" | "layout" | "action" | "data";
  children?: TreeNode[];
}

export interface AppModel {
  // UI state
  sidebarOpen: boolean;
  chatOpen: boolean;
  eventLogOpen: boolean;
  activePanel: "gen" | "events" | "tree" | "diff";
  activeScreen: string;

  // Data
  events: ValoricEvent[];
  messages: Message[];
  generations: Generation[];
  tree: TreeNode[];

  // Chat
  chatInput: string;
  chatStreaming: boolean;

  // Generation
  genPrompt: string;
  genScope: "greenfield" | "brownfield" | "diff";
  genLength: number;
  genPending: boolean;

  // Kernel
  kernelStatus: "idle" | "compiling" | "verifying" | "live" | "error";
  kernelVersion: string;

  // Infra
  infraServices: Array<{ name: string; status: "up" | "down" | "degraded"; uptime: number }>;

  // History cursor (for time-travel / traceability)
  historyCursor: number; // how many events are "visible" in the folded state
}

export function initialModel(): AppModel {
  return {
    sidebarOpen: true,
    chatOpen: true,
    eventLogOpen: true,
    activePanel: "gen",
    activeScreen: "home",

    events: [],
    messages: [
      {
        id: "sys-1",
        role: "system",
        content: "Valoric v0 online. TEA kernel booted. Event log is empty — every action you take is an append-only event with full traceability. Type a prompt to generate, or explore the tree on the left.",
        ts: Date.now(),
      },
    ],
    generations: [],
    tree: [
      { id: "root", label: "App", kind: "layout", children: [
        { id: "home", label: "Home", kind: "screen" },
        { id: "gen", label: "Generate", kind: "screen" },
        { id: "events", label: "Events", kind: "screen" },
        { id: "infra", label: "Infra", kind: "screen" },
      ]},
    ],

    chatInput: "",
    chatStreaming: false,

    genPrompt: "",
    genScope: "greenfield",
    genLength: 5,
    genPending: false,

    kernelStatus: "live",
    kernelVersion: "valoric-tea-0.1.0",

    infraServices: [
      { name: "kernel", status: "up", uptime: 99.99 },
      { name: "event-log", status: "up", uptime: 100 },
      { name: "fold-engine", status: "up", uptime: 99.95 },
      { name: "gen-pipeline", status: "up", uptime: 99.9 },
      { name: "brownfield-diff", status: "up", uptime: 99.8 },
    ],

    historyCursor: 0,
  };
}

// ── Msg ────────────────────────────────────────────────────────────

export type Msg =
  | { type: "SIDEBAR_TOGGLE" }
  | { type: "CHAT_TOGGLE" }
  | { type: "EVENT_LOG_TOGGLE" }
  | { type: "ACTIVE_PANEL_SET"; panel: AppModel["activePanel"] }
  | { type: "ACTIVE_SCREEN_SET"; screen: string }
  | { type: "CHAT_INPUT_SET"; value: string }
  | { type: "CHAT_SUBMIT" }
  | { type: "CHAT_STREAM_DONE"; messageId: string }
  | { type: "EVENT_APPEND"; event: ValoricEvent }
  | { type: "GEN_PROMPT_SET"; value: string }
  | { type: "GEN_SCOPE_SET"; scope: AppModel["genScope"] }
  | { type: "GEN_LENGTH_SET"; value: number }
  | { type: "GEN_SUBMIT" }
  | { type: "GEN_COMPLETE"; generationId: string; output: string }
  | { type: "GEN_REJECT"; generationId: string; reason: string }
  | { type: "HISTORY_CURSOR_SET"; cursor: number }
  | { type: "TREE_NODE_SELECT"; nodeId: string }
  | { type: "INFRA_REFRESH" };

// ── Update ─────────────────────────────────────────────────────────

export function update(model: AppModel, msg: Msg): AppModel {
  switch (msg.type) {
    case "SIDEBAR_TOGGLE":
      return { ...model, sidebarOpen: !model.sidebarOpen };

    case "CHAT_TOGGLE":
      return { ...model, chatOpen: !model.chatOpen };

    case "EVENT_LOG_TOGGLE":
      return { ...model, eventLogOpen: !model.eventLogOpen };

    case "ACTIVE_PANEL_SET":
      return { ...model, activePanel: msg.panel };

    case "ACTIVE_SCREEN_SET":
      return { ...model, activeScreen: msg.screen };

    case "CHAT_INPUT_SET":
      return { ...model, chatInput: msg.value };

    case "CHAT_SUBMIT": {
      const content = model.chatInput.trim();
      if (!content) return model;
      const userMsg: Message = {
        id: `msg-${Date.now()}`,
        role: "user",
        content,
        ts: Date.now(),
      };
      return {
        ...model,
        messages: [...model.messages, userMsg],
        chatInput: "",
        chatStreaming: true,
      };
    }

    case "CHAT_STREAM_DONE": {
      return { ...model, chatStreaming: false };
    }

    case "EVENT_APPEND":
      return { ...model, events: [...model.events, msg.event] };

    case "GEN_PROMPT_SET":
      return { ...model, genPrompt: msg.value };

    case "GEN_SCOPE_SET":
      return { ...model, genScope: msg.scope };

    case "GEN_LENGTH_SET":
      return { ...model, genLength: Math.max(1, Math.min(10, msg.value)) };

    case "GEN_SUBMIT": {
      const prompt = model.genPrompt.trim();
      if (!prompt) return model;
      const gen: Generation = {
        id: `gen-${Date.now()}`,
        kind: model.genScope,
        status: "pending",
        prompt,
        output: "",
        createdAt: Date.now(),
      };
      return {
        ...model,
        generations: [...model.generations, gen],
        genPrompt: "",
        genPending: true,
      };
    }

    case "GEN_COMPLETE":
      return {
        ...model,
        generations: model.generations.map(g =>
          g.id === msg.generationId ? { ...g, status: "done", output: msg.output } : g
        ),
        genPending: false,
      };

    case "GEN_REJECT":
      return {
        ...model,
        generations: model.generations.map(g =>
          g.id === msg.generationId ? { ...g, status: "rejected", output: msg.reason } : g
        ),
        genPending: false,
      };

    case "HISTORY_CURSOR_SET":
      return { ...model, historyCursor: Math.max(0, Math.min(msg.cursor, model.events.length)) };

    case "TREE_NODE_SELECT":
      return { ...model, activeScreen: msg.nodeId };

    case "INFRA_REFRESH":
      return model; // no-op for v0; would re-probe in prod

    default:
      // exhaustive check
      const _exhaustive: never = msg;
      return _exhaustive;
  }
}

// ── Derived state (pure selectors) ─────────────────────────────────

export function foldedState(model: AppModel): AppModel {
  // In a real kernel, this would fold the event log to derive state.
  // For now, the model IS the folded state.
  return model;
}

export function eventCount(model: AppModel): number {
  return model.events.length;
}

export function latestGeneration(model: AppModel): Generation | undefined {
  return model.generations[model.generations.length - 1];
}
