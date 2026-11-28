import type { ReactNode } from "react";
import type { HeroProp } from "@/data/hero-workflow";
import {
  boxFaces,
  centeredBox,
  frontRect,
  isoEllipse,
  points,
  project,
  sideRect,
  type Box,
} from "./iso";
import type { Animation, StationAnimations } from "./schedule";

const MATERIALS = {
  light: {
    top: "fill-white dark:fill-neutral-600",
    left: "fill-neutral-200 dark:fill-neutral-700",
    right: "fill-neutral-300 dark:fill-neutral-800",
  },
  paper: {
    top: "fill-white dark:fill-neutral-200",
    left: "fill-neutral-100 dark:fill-neutral-300",
    right: "fill-neutral-200 dark:fill-neutral-400",
  },
  wood: {
    top: "fill-stone-100 dark:fill-stone-600",
    left: "fill-stone-300 dark:fill-stone-700",
    right: "fill-stone-400 dark:fill-stone-800",
  },
  dark: {
    top: "fill-slate-600 dark:fill-slate-600",
    left: "fill-slate-700 dark:fill-slate-700",
    right: "fill-slate-800 dark:fill-slate-800",
  },
  brand: {
    top: "fill-[color-mix(in_oklab,var(--color-brand-code),white_35%)]",
    left: "fill-brand-code",
    right: "fill-[color-mix(in_oklab,var(--color-brand-code),var(--color-brand-alpha))]",
  },
  navy: {
    top: "fill-[color-mix(in_oklab,var(--color-brand-alpha),white_25%)] dark:fill-brand-alpha-dark",
    left: "fill-brand-alpha dark:fill-neutral-200",
    right: "fill-[color-mix(in_oklab,var(--color-brand-alpha),black_30%)] dark:fill-neutral-300",
  },
  violet: {
    top: "fill-violet-300",
    left: "fill-violet-500",
    right: "fill-violet-700",
  },
};

type Material = keyof typeof MATERIALS;

export function IsoBox({ box, material }: { box: Box; material: Material }) {
  const faces = boxFaces(box);
  const { top, left, right } = MATERIALS[material];
  return (
    <g
      strokeWidth={0.75}
      strokeLinejoin="round"
      className="stroke-slate-900/10 dark:stroke-black/30"
    >
      <polygon points={faces.left} className={left} />
      <polygon points={faces.right} className={right} />
      <polygon points={faces.top} className={top} />
    </g>
  );
}

export function Lit({ animation, children }: { animation: Animation; children: ReactNode }) {
  return (
    <g opacity={0}>
      {children}
      <animate attributeName="opacity" {...animation} />
    </g>
  );
}

type PropProps = { x: number; y: number; anim: StationAnimations };

function Inbox({ x, y, anim }: PropProps) {
  const envelopes = [0, 1, 2].map((i) => centeredBox(x, y, 0.95, 0.65, 3, 8 + i * 3.5));
  const flapZ = 18;
  return (
    <g>
      <IsoBox box={centeredBox(x, y, 1.2, 0.9, 8)} material="light" />
      {envelopes.map((box, i) => (
        <IsoBox key={i} box={box} material="paper" />
      ))}
      <polyline
        points={points([
          [x - 0.47, y - 0.32, flapZ],
          [x, y + 0.05, flapZ],
          [x + 0.47, y - 0.32, flapZ],
        ])}
        fill="none"
        strokeWidth={1}
        className="stroke-neutral-300"
      />
      <Lit animation={anim.busy}>
        <IsoBox box={centeredBox(x, y, 0.95, 0.65, 3, 34)} material="brand" />
      </Lit>
    </g>
  );
}

function Scanner({ x, y, anim }: PropProps) {
  const body = centeredBox(x, y, 1.2, 1, 24);
  const lid = centeredBox(x, y - 0.05, 1.2, 0.9, 4, 24);
  return (
    <g>
      <IsoBox box={body} material="light" />
      <IsoBox box={lid} material="dark" />
      <IsoBox box={{ x: x - 0.4, y: y + 0.5, z: 12, w: 0.8, d: 0.35, h: 2 }} material="light" />
      <IsoBox box={{ x: x - 0.32, y: y + 0.45, z: 14, w: 0.64, d: 0.5, h: 1 }} material="paper" />
      <polygon points={frontRect(body, 0.9, 17, 1.1, 20)} className="fill-emerald-400" />
      <Lit animation={anim.busy}>
        <polygon points={boxFaces(lid).top} className="fill-blue-400/60" />
        <polygon points={frontRect(body, 0.05, 20, 1.15, 22)} className="fill-blue-400" />
      </Lit>
    </g>
  );
}

function Screen({
  box,
  anim,
  children,
}: {
  box: Box;
  anim: StationAnimations;
  children: ReactNode;
}) {
  return (
    <>
      <polygon
        points={frontRect(box, 0.05, 2.5, box.w - 0.05, box.h - 2.5)}
        className="fill-slate-500 dark:fill-slate-900"
      />
      <Lit animation={anim.active}>
        <polygon
          points={frontRect(box, 0.05, 2.5, box.w - 0.05, box.h - 2.5)}
          className="fill-blue-500"
        />
        {children}
      </Lit>
    </>
  );
}

function Desk({ x, y, anim, screen }: PropProps & { screen: (monitor: Box) => ReactNode }) {
  const monitor = centeredBox(x, y - 0.25, 1.1, 0.08, 34, 38);
  return (
    <g>
      <IsoBox box={centeredBox(x, y, 1.7, 1, 28)} material="wood" />
      <IsoBox box={centeredBox(x, y - 0.25, 0.12, 0.12, 10, 28)} material="dark" />
      <IsoBox box={monitor} material="dark" />
      <Screen box={monitor} anim={anim}>
        {screen(monitor)}
      </Screen>
      <IsoBox box={{ x: x - 0.35, y: y + 0.1, z: 28, w: 0.7, d: 0.22, h: 1.5 }} material="light" />
    </g>
  );
}

const formScreen = (monitor: Box) => (
  <>
    <polygon points={frontRect(monitor, 0.15, 23, 0.65, 26)} className="fill-white" />
    <polygon points={frontRect(monitor, 0.15, 16, 0.95, 20)} className="fill-white/70" />
    <polygon points={frontRect(monitor, 0.15, 9, 0.95, 13)} className="fill-white/70" />
    <polygon points={frontRect(monitor, 0.6, 4, 0.95, 7)} className="fill-emerald-300" />
  </>
);

const approveScreen = (monitor: Box) => (
  <>
    <polygon points={frontRect(monitor, 0.12, 8, 0.98, 28)} className="fill-white" />
    <polygon points={frontRect(monitor, 0.2, 22, 0.7, 25)} className="fill-slate-300" />
    <polygon points={frontRect(monitor, 0.2, 17, 0.85, 19)} className="fill-slate-200" />
    <polygon points={frontRect(monitor, 0.5, 10, 0.9, 14)} className="fill-emerald-500" />
  </>
);

function Reviewer(props: PropProps) {
  const { x, y } = props;
  const [sx, sy] = project([x, y + 0.75, 14]);
  return (
    <g>
      <Desk {...props} screen={approveScreen} />
      <IsoBox box={centeredBox(x, y + 0.75, 0.55, 0.55, 14)} material="dark" />
      <rect x={sx - 12} y={sy - 30} width={24} height={32} rx={11} className="fill-blue-600" />
      <circle cx={sx} cy={sy - 40} r={9} className="fill-amber-200" />
      <path d={`M${sx - 9} ${sy - 40} a9 9 0 0 1 18 0 z`} className="fill-slate-800" />
      <IsoBox box={centeredBox(x, y + 1.02, 0.55, 0.06, 18, 14)} material="dark" />
    </g>
  );
}

function Chip({ x, y, anim }: PropProps) {
  const chip = centeredBox(x, y, 0.66, 0.66, 9, 8);
  const pins = [0.1, 0.25, 0.4, 0.55];
  return (
    <g>
      <Lit animation={anim.busy}>
        <ellipse {...isoEllipse(x, y, 0, 0.9)} className="fill-violet-500/20" />
      </Lit>
      <IsoBox box={centeredBox(x, y, 1, 1, 8)} material="light" />
      <IsoBox box={chip} material="violet" />
      {pins.map((u) => (
        <g key={u} className="fill-violet-200">
          <polygon points={frontRect(chip, u, 2, u + 0.05, 7)} />
          <polygon points={sideRect(chip, u, 2, u + 0.05, 7)} />
        </g>
      ))}
      <polygon
        points={boxFaces(centeredBox(x, y, 0.34, 0.34, 0, 17)).top}
        className="fill-violet-200"
      />
      <Lit animation={anim.busy}>
        <polygon points={boxFaces(chip).top} className="fill-white/60" />
      </Lit>
    </g>
  );
}

function OrbitRing({
  x,
  y,
  z,
  r,
  reverse,
}: {
  x: number;
  y: number;
  z: number;
  r: number;
  reverse?: boolean;
}) {
  return (
    <ellipse {...isoEllipse(x, y, z, r)} fill="none" strokeWidth={2} strokeDasharray="10 14">
      <animate
        attributeName="stroke-dashoffset"
        from="0"
        to={reverse ? "48" : "-48"}
        dur="1.6s"
        repeatCount="indefinite"
      />
    </ellipse>
  );
}

function Core({ x, y, anim }: PropProps) {
  const chip = centeredBox(x, y, 1, 1, 16, 22);
  const [topX, topY] = project([x, y, 38]);
  return (
    <g>
      <Lit animation={anim.busy}>
        <ellipse {...isoEllipse(x, y, 0, 1.6)} className="fill-violet-500/15" />
      </Lit>
      <IsoBox box={centeredBox(x, y, 1.9, 1.9, 12)} material="light" />
      <IsoBox box={centeredBox(x, y, 1.4, 1.4, 10, 12)} material="dark" />
      <IsoBox box={chip} material="violet" />
      <polygon
        points={boxFaces(centeredBox(x, y, 0.5, 0.5, 0, 38)).top}
        className="fill-violet-200"
      />
      <g className="stroke-violet-400/40">
        <OrbitRing x={x} y={y} z={62} r={0.95} />
        <OrbitRing x={x} y={y} z={78} r={0.65} reverse />
      </g>
      <Lit animation={anim.busy}>
        <polygon
          points={points([
            [x - 0.25, y - 0.25, 38],
            [x + 0.25, y - 0.25, 38],
            [x + 0.25, y + 0.25, 38],
            [x - 0.25, y + 0.25, 38],
          ])}
          className="fill-white/70"
        />
        <path
          d={`M${topX - 22} ${topY} L${topX - 10} ${topY - 110} L${topX + 10} ${topY - 110} L${topX + 22} ${topY} Z`}
          fill="url(#hero-beam)"
        />
        <g className="stroke-violet-500">
          <OrbitRing x={x} y={y} z={62} r={0.95} />
          <OrbitRing x={x} y={y} z={78} r={0.65} reverse />
        </g>
      </Lit>
    </g>
  );
}

function Server({ x, y, anim }: PropProps) {
  const rack = centeredBox(x, y, 0.9, 0.9, 96);
  const slots = [0, 1, 2, 3, 4, 5];
  return (
    <g>
      <IsoBox box={rack} material="dark" />
      {slots.map((i) => (
        <g key={i}>
          <polygon
            points={frontRect(rack, 0.08, 8 + i * 14, 0.82, 18 + i * 14)}
            className="fill-slate-600"
          />
          <polygon
            points={sideRect(rack, 0.08, 8 + i * 14, 0.82, 18 + i * 14)}
            className="fill-slate-700"
          />
          <polygon
            points={frontRect(rack, 0.62, 11 + i * 14, 0.72, 15 + i * 14)}
            className="fill-slate-400"
          />
        </g>
      ))}
      <Lit animation={anim.busy}>
        {slots.map((i) => (
          <polygon
            key={i}
            points={frontRect(rack, 0.62, 11 + i * 14, 0.72, 15 + i * 14)}
            className="fill-emerald-400"
          >
            <animate
              attributeName="opacity"
              values="1;0.2;1"
              dur={`${0.35 + i * 0.07}s`}
              repeatCount="indefinite"
            />
          </polygon>
        ))}
      </Lit>
    </g>
  );
}

function Cabinet({ x, y, anim }: PropProps) {
  const body = centeredBox(x, y, 0.85, 0.7, 72);
  const drawers = [0, 1, 2];
  return (
    <g>
      <IsoBox box={body} material="light" />
      {drawers.map((i) => (
        <g key={i}>
          <polygon
            points={frontRect(body, 0.06, 6 + i * 22, 0.79, 25 + i * 22)}
            className="fill-neutral-100 dark:fill-neutral-600"
          />
          <polygon
            points={frontRect(body, 0.33, 19 + i * 22, 0.52, 21 + i * 22)}
            className="fill-neutral-400"
          />
        </g>
      ))}
      <Lit animation={anim.busy}>
        <IsoBox
          box={{ x: body.x + 0.06, y: y + 0.35, z: 50, w: 0.73, d: 0.4, h: 19 }}
          material="light"
        />
        <IsoBox box={centeredBox(x, y + 0.5, 0.5, 0.3, 4, 69)} material="paper" />
        <IsoBox box={centeredBox(x, y, 0.55, 0.4, 2, 96)} material="paper" />
        <polygon
          points={boxFaces(centeredBox(x - 0.05, y, 0.35, 0.08, 0, 98)).top}
          className="fill-violet-400"
        />
      </Lit>
    </g>
  );
}

function Laptop({ x, y, anim }: PropProps) {
  const screen = centeredBox(x, y - 0.22, 0.8, 0.05, 30, 24.5);
  return (
    <g>
      <IsoBox box={centeredBox(x, y, 1.2, 0.9, 22)} material="wood" />
      <IsoBox box={centeredBox(x, y + 0.05, 0.8, 0.5, 2.5, 22)} material="light" />
      <IsoBox box={screen} material="light" />
      <Screen box={screen} anim={anim}>
        {[22, 16, 10].map((v) => (
          <g key={v}>
            <polygon points={frontRect(screen, 0.1, v, 0.18, v + 4)} className="fill-white" />
            <polygon
              points={frontRect(screen, 0.24, v + 1, 0.7, v + 3)}
              className="fill-white/70"
            />
          </g>
        ))}
      </Screen>
    </g>
  );
}

function Dashboard({ x, y, anim }: PropProps) {
  const board = centeredBox(x, y, 1.6, 0.1, 64, 16);
  const idleBars = [12, 18, 14, 22, 26];
  const liveBars = [20, 30, 26, 38, 48];
  const bar = (i: number, height: number) =>
    frontRect(board, 0.18 + i * 0.27, 8, 0.36 + i * 0.27, 8 + height);
  return (
    <g>
      <IsoBox box={centeredBox(x - 0.6, y, 0.08, 0.4, 16)} material="dark" />
      <IsoBox box={centeredBox(x + 0.6, y, 0.08, 0.4, 16)} material="dark" />
      <IsoBox box={board} material="dark" />
      <polygon
        points={frontRect(board, 0.06, 4, 1.54, 60)}
        className="fill-slate-800 dark:fill-slate-950"
      />
      {idleBars.map((height, i) => (
        <polygon key={i} points={bar(i, height)} className="fill-slate-600" />
      ))}
      <Lit animation={anim.active}>
        {liveBars.map((height, i) => (
          <polygon key={i} points={bar(i, height)} className="fill-blue-400" />
        ))}
        <polyline
          points={points(
            liveBars.map((height, i) => [
              board.x + 0.27 + i * 0.27,
              board.y + board.d,
              16 + 14 + height,
            ]),
          )}
          fill="none"
          strokeWidth={1.5}
          className="stroke-emerald-300"
        />
      </Lit>
    </g>
  );
}

function Phone({ x, y, anim }: PropProps) {
  const phone = centeredBox(x, y, 0.6, 0.07, 56, 8);
  return (
    <g>
      <IsoBox box={centeredBox(x, y, 0.8, 0.55, 8)} material="light" />
      <IsoBox box={phone} material="dark" />
      <polygon
        points={frontRect(phone, 0.04, 3, 0.56, 53)}
        className="fill-slate-500 dark:fill-slate-900"
      />
      <Lit animation={anim.active}>
        <polygon
          points={frontRect(phone, 0.04, 3, 0.56, 53)}
          className="fill-white dark:fill-slate-200"
        />
        <polygon points={frontRect(phone, 0.08, 38, 0.4, 47)} className="fill-slate-300" />
        <polygon points={frontRect(phone, 0.18, 24, 0.52, 33)} className="fill-blue-500" />
        <polygon points={frontRect(phone, 0.08, 10, 0.38, 19)} className="fill-emerald-400" />
      </Lit>
    </g>
  );
}

// height: where the floating label sits above the floor
export const PROPS: Record<
  HeroProp,
  { Component: (props: PropProps) => ReactNode; height: number }
> = {
  inbox: { Component: Inbox, height: 40 },
  scanner: { Component: Scanner, height: 44 },
  workstation: { Component: (props) => <Desk {...props} screen={formScreen} />, height: 84 },
  chip: { Component: Chip, height: 34 },
  core: { Component: Core, height: 100 },
  server: { Component: Server, height: 110 },
  cabinet: { Component: Cabinet, height: 110 },
  laptop: { Component: Laptop, height: 68 },
  dashboard: { Component: Dashboard, height: 92 },
  reviewer: { Component: Reviewer, height: 84 },
  phone: { Component: Phone, height: 76 },
};
