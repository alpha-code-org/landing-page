export type HeroStationKind = "trigger" | "step" | "ai" | "agent" | "tool" | "human";

export type HeroProp =
  | "inbox"
  | "scanner"
  | "workstation"
  | "chip"
  | "core"
  | "server"
  | "cabinet"
  | "laptop"
  | "dashboard"
  | "reviewer"
  | "phone";

export type HeroStation = {
  id: string;
  label: string;
  prop: HeroProp;
  kind: HeroStationKind;
  x: number; // floor tile coordinates, 0–10 on both axes
  y: number;
  start?: number; // only triggers: seconds into the cycle when they fire
};

// Listed in dependency order, so every station comes after the stations that feed it
export const heroStations: HeroStation[] = [
  { id: "inbox", label: "New email", prop: "inbox", kind: "trigger", x: 1, y: 1.5, start: 0.3 },
  {
    id: "scanner",
    label: "Scanned invoice",
    prop: "scanner",
    kind: "trigger",
    x: 1,
    y: 4.5,
    start: 0.9,
  },
  {
    id: "form",
    label: "Web form",
    prop: "workstation",
    kind: "trigger",
    x: 1.6,
    y: 7.2,
    start: 1.5,
  },
  { id: "classify", label: "Classify", prop: "chip", kind: "ai", x: 3.3, y: 1.5 },
  { id: "vision", label: "Read documents", prop: "chip", kind: "ai", x: 3.3, y: 5.6 },
  { id: "core", label: "AI agent", prop: "core", kind: "agent", x: 5.8, y: 4.2 },
  { id: "database", label: "Database", prop: "server", kind: "tool", x: 5, y: 1 },
  { id: "knowledge", label: "Knowledge base", prop: "cabinet", kind: "tool", x: 7, y: 1 },
  { id: "crm", label: "Update CRM", prop: "laptop", kind: "step", x: 8.8, y: 2.6 },
  { id: "dashboard", label: "Live report", prop: "dashboard", kind: "step", x: 8.8, y: 5.6 },
  { id: "review", label: "Human check", prop: "reviewer", kind: "human", x: 6, y: 7.9 },
  { id: "chat", label: "Notify team", prop: "phone", kind: "step", x: 8.8, y: 8.4 },
];

// Packets travel along the floor in an L: along x first, or along y first when yFirst is set
export const heroEdges: { from: string; to: string; yFirst?: boolean }[] = [
  { from: "inbox", to: "classify" },
  { from: "scanner", to: "vision" },
  { from: "form", to: "vision" },
  { from: "classify", to: "core", yFirst: true },
  { from: "vision", to: "core", yFirst: true },
  { from: "core", to: "crm" },
  { from: "core", to: "dashboard" },
  { from: "core", to: "review", yFirst: true },
  { from: "review", to: "chat" },
];

// The agent asks a tool and waits for its answer; delay is seconds after the agent starts
export const heroToolCalls: { agent: string; tool: string; delay: number }[] = [
  { agent: "core", tool: "database", delay: 0.2 },
  { agent: "core", tool: "knowledge", delay: 0.9 },
];
