import {
  heroEdges,
  heroStations,
  heroToolCalls,
  type HeroStation,
  type HeroStationKind,
} from "@/data/hero-workflow";
import { project, type Point3 } from "./iso";

const BUSY_SECONDS: Record<HeroStationKind, number> = {
  trigger: 0.5,
  step: 0.8,
  ai: 1.2,
  agent: 1.6,
  tool: 0.6,
  human: 1.4,
};

export type Timing = { at: number; doneAt: number };
export type Leg = { start: number; end: number; from: number; to: number };
export type Route = { id: string; path: string; legs: Leg[]; isToolCall: boolean };

const stationsById = new Map(heroStations.map((station) => [station.id, station]));

const floorRoute = (from: HeroStation, to: HeroStation, yFirst = false) => {
  const corner: Point3 = yFirst ? [from.x, to.y, 0] : [to.x, from.y, 0];
  const path = ([[from.x, from.y, 0], corner, [to.x, to.y, 0]] as Point3[])
    .map((point, index) => `${index ? "L" : "M"}${project(point).join(" ")}`)
    .join(" ");
  const tiles = Math.abs(to.x - from.x) + Math.abs(to.y - from.y);
  return { path, travel: 0.3 + tiles * 0.2 };
};

// Each station starts once every input has arrived; the agent stays busy until its tool calls return
export const timings = new Map<string, Timing>();
const toolRoutes: Route[] = [];

for (const station of heroStations) {
  if (station.kind === "tool") continue;

  const arrivals = heroEdges
    .filter((edge) => edge.to === station.id)
    .map((edge) => {
      const from = stationsById.get(edge.from)!;
      return timings.get(from.id)!.doneAt + floorRoute(from, station, edge.yFirst).travel;
    });
  const at = station.start ?? Math.max(...arrivals);
  let doneAt = at + BUSY_SECONDS[station.kind];

  for (const call of heroToolCalls) {
    if (call.agent !== station.id) continue;
    const tool = stationsById.get(call.tool)!;
    const { path, travel } = floorRoute(station, tool);
    const sent = at + call.delay;
    const arrived = sent + travel;
    const answered = arrived + BUSY_SECONDS.tool;
    const returned = answered + travel;

    toolRoutes.push({
      id: `${station.id}-${tool.id}`,
      path,
      isToolCall: true,
      legs: [
        { start: sent, end: arrived, from: 0, to: 1 },
        { start: answered, end: returned, from: 1, to: 0 },
      ],
    });
    timings.set(tool.id, { at: arrived, doneAt: answered });
    doneAt = Math.max(doneAt, returned + 0.2);
  }

  timings.set(station.id, { at, doneAt });
}

export const routes: Route[] = [
  ...heroEdges.map((edge) => {
    const { path, travel } = floorRoute(
      stationsById.get(edge.from)!,
      stationsById.get(edge.to)!,
      edge.yFirst,
    );
    const start = timings.get(edge.from)!.doneAt;
    return {
      id: `${edge.from}-${edge.to}`,
      path,
      isToolCall: false,
      legs: [{ start, end: start + travel, from: 0, to: 1 }],
    };
  }),
  ...toolRoutes,
];

export const CYCLE_SECONDS = Math.ceil(
  Math.max(...[...timings.values()].map((timing) => timing.doneAt)) + 2.6,
);
export const FADE_START = CYCLE_SECONDS - 1.3;
const FADE_END = CYCLE_SECONDS - 0.5;

export type Keyframe = [seconds: number, value: number];
export type Animation = ReturnType<typeof timeline>;

// SMIL keyTimes must start at 0 and end at 1, so the first and last values are held to the edges
export const timeline = (keyframes: Keyframe[]) => {
  const frames: Keyframe[] = [
    [0, keyframes[0][1]],
    ...keyframes,
    [CYCLE_SECONDS, keyframes[keyframes.length - 1][1]],
  ];
  return {
    values: frames.map(([, value]) => value).join(";"),
    keyTimes: frames.map(([seconds]) => (seconds / CYCLE_SECONDS).toFixed(4)).join(";"),
    dur: `${CYCLE_SECONDS}s`,
    repeatCount: "indefinite",
  };
};

export const stationAnimations = ({ at, doneAt }: Timing) => ({
  active: timeline([
    [at, 0],
    [at + 0.2, 1],
    [FADE_START, 1],
    [FADE_END, 0],
  ]),
  busy: timeline([
    [at, 0],
    [at + 0.15, 1],
    [doneAt, 1],
    [doneAt + 0.3, 0],
  ]),
  done: timeline([
    [doneAt, 0],
    [doneAt + 0.2, 1],
    [FADE_START, 1],
    [FADE_END, 0],
  ]),
  idle: timeline([
    [at, 1],
    [at + 0.15, 0],
    [FADE_START, 0],
    [FADE_END, 1],
  ]),
});

export type StationAnimations = ReturnType<typeof stationAnimations>;

export const trailAnimation = ({ start }: Leg, opacity: number) =>
  timeline([
    [start, 0],
    [start + 0.01, opacity],
    [FADE_START, opacity],
    [FADE_END, 0],
  ]);
