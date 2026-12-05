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
      <g stroke="none" fill="url(#hero-face-shade)">
        <polygon points={faces.left} />
        <polygon points={faces.right} />
      </g>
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

const LEG_CORNERS = [
  [-1, -1],
  [1, -1],
  [-1, 1],
  [1, 1],
];

function Legs({ x, y, w, d, h, size = 0.07 }: Omit<Box, "z"> & { size?: number }) {
  return LEG_CORNERS.map(([sx, sy]) => (
    <IsoBox
      key={`${sx}${sy}`}
      box={centeredBox(x + sx * (w / 2 - size), y + sy * (d / 2 - size), size, size, h)}
      material="dark"
    />
  ));
}

function Table({ x, y, w, d, h }: Omit<Box, "z">) {
  const top = 3;
  return (
    <>
      <Legs x={x} y={y} w={w} d={d} h={h - top} />
      <IsoBox box={centeredBox(x, y, w, d, top, h - top)} material="wood" />
    </>
  );
}

const flatRect = (cx: number, cy: number, w: number, d: number, z: number) =>
  boxFaces(centeredBox(cx, cy, w, d, 0, z)).top;

function Inbox({ x, y, anim }: PropProps) {
  const tableHeight = 22;
  const tray = centeredBox(x, y, 1.1, 0.8, 2, tableHeight);
  const wall = 0.05;
  const wallHeight = 9;
  const envelopes = [0, 1, 2].map((i) =>
    centeredBox(x + i * 0.02, y - i * 0.02, 0.9, 0.6, 2.5, tableHeight + 2 + i * 2.5),
  );
  const flapZ = tableHeight + 9.5;
  return (
    <g>
      <Table x={x} y={y} w={1.4} d={1.05} h={tableHeight} />
      <IsoBox box={tray} material="dark" />
      <IsoBox box={{ ...tray, d: wall, h: wallHeight }} material="dark" />
      <IsoBox box={{ ...tray, w: wall, h: wallHeight }} material="dark" />
      {envelopes.map((box, i) => (
        <IsoBox key={i} box={box} material="paper" />
      ))}
      <polyline
        points={points([
          [x - 0.41, y - 0.31, flapZ],
          [x + 0.04, y + 0.02, flapZ],
          [x + 0.49, y - 0.31, flapZ],
        ])}
        fill="none"
        strokeWidth={1}
        className="stroke-neutral-300"
      />
      <IsoBox
        box={{ ...tray, y: tray.y + tray.d - wall, d: wall, h: wallHeight - 4 }}
        material="dark"
      />
      <IsoBox
        box={{ ...tray, x: tray.x + tray.w - wall, w: wall, h: wallHeight - 4 }}
        material="dark"
      />
      <Lit animation={anim.busy}>
        <IsoBox box={centeredBox(x, y, 0.9, 0.6, 2.5, flapZ + 14)} material="brand" />
      </Lit>
    </g>
  );
}

function Scanner({ x, y, anim }: PropProps) {
  const body = centeredBox(x, y, 1.2, 1, 22, 3);
  const lid = centeredBox(x, y - 0.05, 1.2, 0.9, 3, 25);
  return (
    <g>
      <Legs x={x} y={y} w={1.15} d={0.95} h={3} size={0.1} />
      <IsoBox box={body} material="light" />
      <IsoBox box={lid} material="dark" />
      <IsoBox box={centeredBox(x + 0.45, y - 0.05, 0.12, 0.7, 1.5, 28)} material="light" />
      <polygon points={frontRect(body, 0.08, 4, 1.12, 5)} className="fill-neutral-400/60" />
      <IsoBox box={{ x: x - 0.4, y: y + 0.5, z: 11, w: 0.8, d: 0.4, h: 1.5 }} material="light" />
      <IsoBox
        box={{ x: x - 0.32, y: y + 0.48, z: 12.5, w: 0.64, d: 0.38, h: 0.8 }}
        material="paper"
      />
      <polygon points={frontRect(body, 0.72, 15, 1.05, 19)} className="fill-slate-700" />
      <polygon points={frontRect(body, 0.77, 16, 0.9, 18)} className="fill-emerald-400" />
      <Lit animation={anim.busy}>
        <polygon points={boxFaces(lid).top} className="fill-blue-400/60" />
        <polygon points={frontRect(body, 0.05, 18, 0.6, 20)} className="fill-blue-400" />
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
  const bezel = frontRect(box, 0.05, 2.5, box.w - 0.05, box.h - 2.5);
  return (
    <>
      <polygon points={bezel} className="fill-slate-500 dark:fill-slate-900" />
      <Lit animation={anim.active}>
        <polygon points={bezel} className="fill-blue-500" />
        {children}
      </Lit>
      <polygon
        points={frontRect(box, 0.05, box.h * 0.55, box.w * 0.45, box.h - 2.5)}
        className="fill-white/10"
      />
    </>
  );
}

function Desk({ x, y, anim, screen }: PropProps & { screen: (monitor: Box) => ReactNode }) {
  const deskHeight = 28;
  const monitor = centeredBox(x, y - 0.25, 1.1, 0.06, 32, deskHeight + 9);
  return (
    <g>
      <Table x={x} y={y} w={1.7} d={1} h={deskHeight} />
      <IsoBox box={centeredBox(x, y - 0.25, 0.4, 0.22, 1, deskHeight)} material="dark" />
      <IsoBox box={centeredBox(x, y - 0.27, 0.08, 0.05, 9, deskHeight)} material="dark" />
      <IsoBox box={monitor} material="dark" />
      <Screen box={monitor} anim={anim}>
        {screen(monitor)}
      </Screen>
      <IsoBox box={centeredBox(x - 0.05, y + 0.18, 0.75, 0.22, 1.2, deskHeight)} material="light" />
      {[0, 1, 2].map((row) => (
        <polygon
          key={row}
          points={flatRect(x - 0.05, y + 0.11 + row * 0.07, 0.65, 0.03, deskHeight + 1.2)}
          className="fill-neutral-300 dark:fill-neutral-500"
        />
      ))}
      <IsoBox box={centeredBox(x + 0.5, y + 0.2, 0.09, 0.14, 1.5, deskHeight)} material="light" />
      <IsoBox box={centeredBox(x - 0.6, y - 0.2, 0.14, 0.14, 6, deskHeight)} material="paper" />
    </g>
  );
}

const formScreen = (monitor: Box) => (
  <>
    <polygon points={frontRect(monitor, 0.15, 21, 0.65, 24)} className="fill-white" />
    <polygon points={frontRect(monitor, 0.15, 15, 0.95, 18.5)} className="fill-white/70" />
    <polygon points={frontRect(monitor, 0.15, 9, 0.95, 12.5)} className="fill-white/70" />
    <polygon points={frontRect(monitor, 0.6, 4, 0.95, 7)} className="fill-emerald-300" />
  </>
);

const approveScreen = (monitor: Box) => (
  <>
    <polygon points={frontRect(monitor, 0.12, 6, 0.98, 27)} className="fill-white" />
    <polygon points={frontRect(monitor, 0.2, 21, 0.7, 24)} className="fill-slate-300" />
    <polygon points={frontRect(monitor, 0.2, 16, 0.85, 18)} className="fill-slate-200" />
    <polygon points={frontRect(monitor, 0.5, 9, 0.9, 13)} className="fill-emerald-500" />
  </>
);

function Reviewer(props: PropProps) {
  const { x, y } = props;
  const seatZ = 15;
  const [sx, sy] = project([x, y + 0.75, seatZ + 3]);
  return (
    <g>
      <Desk {...props} screen={approveScreen} />
      <IsoBox box={centeredBox(x, y + 0.75, 0.08, 0.08, seatZ - 2, 2)} material="dark" />
      <IsoBox box={centeredBox(x, y + 0.75, 0.5, 0.5, 2)} material="dark" />
      <IsoBox box={centeredBox(x, y + 0.75, 0.55, 0.55, 3, seatZ)} material="dark" />
      <path
        d={`M${sx - 13} ${sy} V${sy - 20} Q${sx - 13} ${sy - 30} ${sx - 3} ${sy - 31} H${sx + 3} Q${sx + 13} ${sy - 30} ${sx + 13} ${sy - 20} V${sy} Z`}
        className="fill-blue-600"
      />
      <rect x={sx - 3} y={sy - 35} width={6} height={5} className="fill-amber-200" />
      <circle cx={sx} cy={sy - 42} r={8.5} className="fill-slate-800" />
      <IsoBox box={centeredBox(x, y + 1.02, 0.5, 0.05, 20, seatZ + 3)} material="dark" />
    </g>
  );
}

function Chip({ x, y, anim }: PropProps) {
  const boardZ = 4;
  const board = centeredBox(x, y, 1.1, 1.1, 2, boardZ);
  const top = boardZ + 2;
  const chip = centeredBox(x, y, 0.5, 0.5, 5, top);
  const pins = [0.07, 0.17, 0.27, 0.37];
  const traces = [-0.3, -0.1, 0.1, 0.3];
  return (
    <g>
      <Lit animation={anim.busy}>
        <ellipse {...isoEllipse(x, y, 0, 0.9)} className="fill-violet-500/20" />
      </Lit>
      <Legs x={x} y={y} w={1} d={1} h={boardZ} size={0.06} />
      <IsoBox box={board} material="dark" />
      <g fill="none" strokeWidth={1} className="stroke-violet-300/50">
        {traces.map((t) => (
          <g key={t}>
            <polyline
              points={points([
                [x + t, y - 0.25, top],
                [x + t, y - 0.5, top],
              ])}
            />
            <polyline
              points={points([
                [x - 0.25, y + t, top],
                [x - 0.5, y + t, top],
              ])}
            />
          </g>
        ))}
      </g>
      {[-0.38, 0.38].map((dx) => (
        <IsoBox key={dx} box={centeredBox(x + dx, y + 0.38, 0.08, 0.12, 3, top)} material="light" />
      ))}
      <IsoBox box={chip} material="violet" />
      {pins.map((u) => (
        <g key={u} className="fill-neutral-300">
          <polygon points={frontRect(chip, u, 0, u + 0.04, 2)} />
          <polygon points={sideRect(chip, u, 0, u + 0.04, 2)} />
        </g>
      ))}
      <polygon points={flatRect(x, y, 0.28, 0.28, top + 5)} className="fill-violet-200" />
      <Lit animation={anim.busy}>
        <polygon points={boxFaces(chip).top} className="fill-white/60" />
      </Lit>
    </g>
  );
}

const BRAIN_OUTLINE =
  "M-52 8C-62-10-50-40-22-44C-5-52 20-50 34-40C52-34 62-14 56 4C60 16 52 28 40 28C36 38 22 42 12 36C4 42-6 40-10 32C-22 36-40 32-46 22C-54 20-56 14-52 8Z";

const BRAIN_FOLDS = [
  "M4-46C0-30 10-20 2-4C-4 8 6 14 2 24",
  "M-44 14C-30 6-14 10 0 4C12 0 22 6 34 2",
  "M-40-24C-30-30-20-22-14-30",
  "M-48-4C-38-12-28-4-18-14C-12-20-6-14-8-24",
  "M16-40C22-30 32-34 38-24",
  "M12-16C22-20 30-10 44-14",
  "M30-4C38 0 46-6 52 4",
  "M-34 22C-22 18-12 26 2 18C10 14 18 22 26 16",
];

function Brain({ cx, cy, anim }: { cx: number; cy: number; anim: StationAnimations }) {
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <animateTransform
        attributeName="transform"
        type="translate"
        values={`${cx} ${cy};${cx} ${cy - 5};${cx} ${cy}`}
        dur="3s"
        repeatCount="indefinite"
      />
      <Lit animation={anim.busy}>
        <ellipse rx={70} ry={55} className="fill-violet-500/40" filter="url(#hero-soft-shadow)">
          <animate attributeName="opacity" values="0.6;1;0.6" dur="1.2s" repeatCount="indefinite" />
        </ellipse>
      </Lit>
      <path d="M8 34L6 56H16L20 34Z" className="fill-violet-400" />
      <ellipse cx={30} cy={33} rx={17} ry={11} className="fill-violet-400" />
      <path
        d="M16 30Q30 34 44 28M17 36Q30 40 43 34"
        fill="none"
        strokeWidth={1.5}
        className="stroke-violet-600/50"
      />
      <path
        d={BRAIN_OUTLINE}
        fill="url(#hero-brain)"
        strokeWidth={2}
        className="stroke-violet-500"
      />
      <g fill="none" strokeWidth={2.5} strokeLinecap="round" className="stroke-violet-500/60">
        {BRAIN_FOLDS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <Lit animation={anim.busy}>
        <g fill="none" strokeWidth={3} strokeLinecap="round" className="stroke-white">
          {BRAIN_FOLDS.map((d, i) => (
            <path key={d} d={d} pathLength={1} strokeDasharray="0.25 1">
              <animate
                attributeName="stroke-dashoffset"
                from="0.25"
                to="-1"
                dur="1.1s"
                begin={`${(i * 0.17).toFixed(2)}s`}
                repeatCount="indefinite"
              />
            </path>
          ))}
        </g>
      </Lit>
    </g>
  );
}

function Core({ x, y, anim }: PropProps) {
  const plateZ = 22;
  const [plateX, plateY] = project([x, y, plateZ]);
  const [brainX, brainY] = project([x, y, plateZ + 100]);
  const vents = [0.2, 0.45, 0.7, 0.95, 1.2];
  const base = centeredBox(x, y, 1.9, 1.9, 12);
  return (
    <g>
      <Lit animation={anim.busy}>
        <ellipse {...isoEllipse(x, y, 0, 1.6)} className="fill-violet-500/15" />
      </Lit>
      <IsoBox box={base} material="light" />
      {vents.map((u) => (
        <g key={u} className="fill-neutral-400/50">
          <polygon points={frontRect(base, u + 0.1, 4, u + 0.25, 8)} />
          <polygon points={sideRect(base, u + 0.1, 4, u + 0.25, 8)} />
        </g>
      ))}
      <IsoBox box={centeredBox(x, y, 1.4, 1.4, 10, 12)} material="dark" />
      <ellipse {...isoEllipse(x, y, plateZ, 0.45)} className="fill-violet-300" />
      <Lit animation={anim.busy}>
        <ellipse {...isoEllipse(x, y, plateZ, 0.45)} className="fill-white/70" />
        <path
          d={`M${plateX - 30} ${plateY} L${plateX - 20} ${plateY - 60} L${plateX + 20} ${plateY - 60} L${plateX + 30} ${plateY} Z`}
          fill="url(#hero-beam)"
        />
      </Lit>
      <Brain cx={brainX} cy={brainY} anim={anim} />
    </g>
  );
}

function Server({ x, y, anim }: PropProps) {
  const rack = centeredBox(x, y, 0.9, 0.9, 92, 4);
  const slots = [0, 1, 2, 3, 4, 5];
  const slotTop = (i: number) => 8 + i * 14;
  return (
    <g>
      <Legs x={x} y={y} w={0.85} d={0.85} h={4} size={0.1} />
      <IsoBox box={rack} material="dark" />
      {slots.map((i) => (
        <g key={i}>
          <polygon
            points={frontRect(rack, 0.08, slotTop(i), 0.82, slotTop(i) + 10)}
            className="fill-slate-600"
          />
          <polygon
            points={frontRect(rack, 0.12, slotTop(i) + 2, 0.5, slotTop(i) + 8)}
            className="fill-slate-700"
          />
          <polygon
            points={frontRect(rack, 0.62, slotTop(i) + 3, 0.72, slotTop(i) + 7)}
            className="fill-slate-400"
          />
        </g>
      ))}
      <g className="fill-slate-900/40">
        {[0.15, 0.3, 0.45, 0.6, 0.75].map((u) => (
          <polygon key={u} points={sideRect(rack, u, 10, u + 0.06, 82)} />
        ))}
      </g>
      <Lit animation={anim.busy}>
        {slots.map((i) => (
          <polygon
            key={i}
            points={frontRect(rack, 0.62, slotTop(i) + 3, 0.72, slotTop(i) + 7)}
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
  const body = centeredBox(x, y, 0.85, 0.7, 70, 3);
  const drawers = [0, 1, 2];
  const drawerBottom = (i: number) => body.z + 4 + i * 22;
  return (
    <g>
      <Legs x={x} y={y} w={0.8} d={0.65} h={3} size={0.08} />
      <IsoBox box={body} material="light" />
      {drawers.map((i) => (
        <g key={i}>
          <IsoBox
            box={{
              x: body.x + 0.05,
              y: body.y + body.d,
              z: drawerBottom(i),
              w: 0.75,
              d: 0.03,
              h: 20,
            }}
            material="light"
          />
          <IsoBox
            box={{
              x: x - 0.12,
              y: body.y + body.d + 0.03,
              z: drawerBottom(i) + 14,
              w: 0.24,
              d: 0.03,
              h: 2,
            }}
            material="dark"
          />
          <polygon
            points={frontRect(
              { ...body, d: body.d + 0.03 },
              0.36,
              drawerBottom(i) - body.z + 9,
              0.5,
              drawerBottom(i) - body.z + 12,
            )}
            className="fill-white dark:fill-neutral-300"
          />
        </g>
      ))}
      <Lit animation={anim.busy}>
        <IsoBox
          box={{ x: body.x + 0.05, y: y + 0.35, z: drawerBottom(2), w: 0.75, d: 0.4, h: 20 }}
          material="light"
        />
        <IsoBox box={centeredBox(x, y + 0.5, 0.5, 0.3, 4, drawerBottom(2) + 19)} material="paper" />
        <IsoBox box={centeredBox(x, y, 0.55, 0.4, 2, body.z + body.h)} material="paper" />
        <polygon
          points={flatRect(x - 0.05, y, 0.35, 0.08, body.z + body.h + 2)}
          className="fill-violet-400"
        />
      </Lit>
    </g>
  );
}

function Laptop({ x, y, anim }: PropProps) {
  const tableHeight = 22;
  const base = centeredBox(x, y + 0.05, 0.8, 0.5, 1.5, tableHeight);
  const screen = centeredBox(x, y - 0.22, 0.8, 0.04, 28, tableHeight + 1.5);
  return (
    <g>
      <Table x={x} y={y} w={1.2} d={0.9} h={tableHeight} />
      <IsoBox box={screen} material="light" />
      <Screen box={screen} anim={anim}>
        {[20, 14, 8].map((v) => (
          <g key={v}>
            <polygon points={frontRect(screen, 0.1, v, 0.18, v + 4)} className="fill-white" />
            <polygon
              points={frontRect(screen, 0.24, v + 1, 0.7, v + 3)}
              className="fill-white/70"
            />
          </g>
        ))}
      </Screen>
      <IsoBox box={base} material="light" />
      <polygon
        points={flatRect(x, y - 0.04, 0.68, 0.2, tableHeight + 1.5)}
        className="fill-neutral-300 dark:fill-neutral-500"
      />
      <polygon
        points={flatRect(x, y + 0.2, 0.25, 0.13, tableHeight + 1.5)}
        className="fill-neutral-200 dark:fill-neutral-500"
      />
      <IsoBox box={centeredBox(x + 0.45, y + 0.25, 0.18, 0.24, 1.5, tableHeight)} material="dark" />
    </g>
  );
}

function Dashboard({ x, y, anim }: PropProps) {
  const board = centeredBox(x, y, 1.6, 0.08, 62, 18);
  const idleBars = [12, 18, 14, 22, 26];
  const liveBars = [20, 30, 26, 38, 48];
  const bar = (i: number, height: number) =>
    frontRect(board, 0.18 + i * 0.27, 8, 0.36 + i * 0.27, 8 + height);
  return (
    <g>
      {[-0.55, 0.55].map((dx) => (
        <g key={dx}>
          <IsoBox box={centeredBox(x + dx, y, 0.12, 0.5, 2)} material="dark" />
          <IsoBox box={centeredBox(x + dx, y, 0.06, 0.06, 18, 2)} material="dark" />
        </g>
      ))}
      <IsoBox box={board} material="dark" />
      <polygon
        points={frontRect(board, 0.05, 3, 1.55, 59)}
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
              board.z + 14 + height,
            ]),
          )}
          fill="none"
          strokeWidth={1.5}
          className="stroke-emerald-300"
        />
      </Lit>
      <polygon points={frontRect(board, 0.05, 32, 0.6, 59)} className="fill-white/5" />
    </g>
  );
}

function Phone({ x, y, anim }: PropProps) {
  const tableHeight = 22;
  const phone = centeredBox(x, y, 0.42, 0.05, 38, tableHeight + 2);
  const screen = frontRect(phone, 0.03, 2.5, 0.39, 35.5);
  return (
    <g>
      <Table x={x} y={y} w={0.8} d={0.6} h={tableHeight} />
      <IsoBox box={centeredBox(x, y + 0.04, 0.3, 0.2, 2, tableHeight)} material="dark" />
      <IsoBox box={phone} material="dark" />
      <polygon points={screen} className="fill-slate-500 dark:fill-slate-900" />
      <Lit animation={anim.active}>
        <polygon points={screen} className="fill-white dark:fill-slate-200" />
        <polygon points={frontRect(phone, 0.06, 25, 0.27, 31)} className="fill-slate-300" />
        <polygon points={frontRect(phone, 0.14, 16, 0.36, 22)} className="fill-blue-500" />
        <polygon points={frontRect(phone, 0.06, 7, 0.25, 13)} className="fill-emerald-400" />
      </Lit>
      <IsoBox box={centeredBox(x - 0.25, y + 0.1, 0.12, 0.12, 5, tableHeight)} material="light" />
    </g>
  );
}

// height: where the floating label sits above the ground; footprint: contact shadow radius in tiles
export const PROPS: Record<
  HeroProp,
  { Component: (props: PropProps) => ReactNode; height: number; footprint: number }
> = {
  inbox: { Component: Inbox, height: 62, footprint: 0.75 },
  scanner: { Component: Scanner, height: 44, footprint: 0.75 },
  workstation: {
    Component: (props) => <Desk {...props} screen={formScreen} />,
    height: 84,
    footprint: 1,
  },
  chip: { Component: Chip, height: 34, footprint: 0.7 },
  core: { Component: Core, height: 175, footprint: 1.25 },
  server: { Component: Server, height: 110, footprint: 0.65 },
  cabinet: { Component: Cabinet, height: 110, footprint: 0.6 },
  laptop: { Component: Laptop, height: 68, footprint: 0.75 },
  dashboard: { Component: Dashboard, height: 92, footprint: 0.95 },
  reviewer: { Component: Reviewer, height: 84, footprint: 1.1 },
  phone: { Component: Phone, height: 76, footprint: 0.5 },
};
