"use client";

import { useEffect, useRef } from "react";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { heroStations, type HeroStation } from "@/data/hero-workflow";
import { cn } from "@/utils/cn";
import { ORIGIN_X, ORIGIN_Y, TILE_X, TILE_Y, centeredBox, points, project } from "./iso";
import { IsoBox, Lit, PROPS } from "./props";
import {
  CYCLE_SECONDS,
  FADE_START,
  routes,
  stationAnimations,
  timeline,
  timings,
  trailAnimation,
  type Keyframe,
  type Route,
} from "./schedule";

const FLOOR_TILES = 10;
const FLOOR_THICKNESS = 18;
const HEADER_ROOM = 70;
const PROP_SCALE = 0.5;
// Framed tightly around the floor so "slice" stretches the scene across the full hero width
const VIEW_BOX = [
  ORIGIN_X - FLOOR_TILES * TILE_X,
  ORIGIN_Y - HEADER_ROOM,
  2 * FLOOR_TILES * TILE_X,
  2 * FLOOR_TILES * TILE_Y + FLOOR_THICKNESS + HEADER_ROOM,
].join(" ");

// Farther stations are drawn first so nearer ones overlap them
const stationsByDepth = [...heroStations].sort((a, b) => a.x + a.y - (b.x + b.y));

export function HeroWorkflow({ className }: { className?: string }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const isInView = useIntersectionObserver(svgRef);
  const reducedMotion = useReducedMotion();

  // SMIL ignores prefers-reduced-motion, so it is paused on a frame where the whole run is done
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    if (reducedMotion) {
      svg.setCurrentTime(FADE_START - 0.1);
      svg.pauseAnimations();
    } else if (isInView) {
      svg.unpauseAnimations();
    } else {
      svg.pauseAnimations();
    }
  }, [isInView, reducedMotion]);

  return (
    <svg
      ref={svgRef}
      aria-hidden
      viewBox={VIEW_BOX}
      preserveAspectRatio="xMidYMid slice"
      className={cn("pointer-events-none select-none", className)}
    >
      <defs>
        <linearGradient id="hero-beam" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#a78bfa" stopOpacity={0.7} />
          <stop offset="1" stopColor="#a78bfa" stopOpacity={0} />
        </linearGradient>
      </defs>

      <Floor />
      {routes.map((route) => (
        <RouteTrack key={route.id} route={route} />
      ))}
      {routes.map((route) => (
        <Packet key={route.id} route={route} />
      ))}
      {stationsByDepth.map((station) => {
        const { Component } = PROPS[station.prop];
        const [baseX, baseY] = project([station.x, station.y, 0]);
        // Scaling around the floor point shrinks the object in place, since the projection is linear
        return (
          <g
            key={station.id}
            transform={`translate(${baseX} ${baseY}) scale(${PROP_SCALE}) translate(${-baseX} ${-baseY})`}
          >
            <Component
              x={station.x}
              y={station.y}
              anim={stationAnimations(timings.get(station.id)!)}
            />
          </g>
        );
      })}
      {heroStations.map((station) => (
        <StationLabel key={station.id} station={station} />
      ))}
    </svg>
  );
}

function Floor() {
  const lines = Array.from({ length: FLOOR_TILES - 1 }, (_, i) => i + 1);
  return (
    <g>
      <IsoBox
        box={{
          x: 0,
          y: 0,
          z: -FLOOR_THICKNESS,
          w: FLOOR_TILES,
          d: FLOOR_TILES,
          h: FLOOR_THICKNESS,
        }}
        material="light"
      />
      <g strokeWidth={1} className="stroke-neutral-200 dark:stroke-neutral-700/70">
        {lines.map((i) => (
          <g key={i}>
            <polyline
              points={points([
                [i, 0, 0],
                [i, FLOOR_TILES, 0],
              ])}
            />
            <polyline
              points={points([
                [0, i, 0],
                [FLOOR_TILES, i, 0],
              ])}
            />
          </g>
        ))}
      </g>
    </g>
  );
}

function RouteTrack({ route }: { route: Route }) {
  const [firstLeg] = route.legs;
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path
        d={route.path}
        strokeWidth={8}
        strokeDasharray={route.isToolCall ? "2 10" : undefined}
        className="stroke-neutral-300/70 dark:stroke-neutral-950/60"
      />
      <path
        d={route.path}
        strokeWidth={3}
        pathLength={1}
        strokeDasharray="1 1"
        className={
          route.isToolCall ? "stroke-brand-alpha dark:stroke-brand-alpha-dark" : "stroke-brand-code"
        }
        opacity={0}
      >
        <animate
          attributeName="stroke-dashoffset"
          {...timeline([
            [firstLeg.start, 1],
            [firstLeg.end, 0],
          ])}
        />
        <animate attributeName="opacity" {...trailAnimation(firstLeg, 0.7)} />
      </path>
    </g>
  );
}

const PACKET_WAVES = [0, 1, 2];

function Packet({ route }: { route: Route }) {
  const pathId = `hero-route-${route.id}`;
  const position = route.legs.flatMap((leg): Keyframe[] => [
    [leg.start, leg.from],
    [leg.end, leg.to],
  ]);
  const visibility = route.legs.flatMap((leg): Keyframe[] => [
    [leg.start, 0],
    [leg.start + 0.08, 1],
    [leg.end - 0.08, 1],
    [leg.end, 0],
  ]);
  const { values: keyPoints, ...motion } = timeline(position);
  const visibilityAnimation = timeline(visibility);

  return (
    <>
      <path id={pathId} d={route.path} fill="none" />
      {PACKET_WAVES.map((wave) => {
        // A negative begin starts each extra wave partway through the cycle, so it trails the main run
        const begin = `-${((wave * CYCLE_SECONDS) / PACKET_WAVES.length).toFixed(2)}s`;
        return (
          <g key={wave} opacity={0}>
            <ellipse
              rx={10}
              ry={5.5}
              className={
                route.isToolCall
                  ? "fill-brand-alpha/25 dark:fill-brand-alpha-dark/25"
                  : "fill-brand-code/30"
              }
            />
            <g transform={`translate(${-ORIGIN_X} ${-ORIGIN_Y})`}>
              <IsoBox
                box={centeredBox(0, 0, 0.16, 0.16, 6, 1.5)}
                material={route.isToolCall ? "navy" : "brand"}
              />
            </g>
            <animateMotion calcMode="linear" keyPoints={keyPoints} {...motion} begin={begin}>
              <mpath href={`#${pathId}`} />
            </animateMotion>
            <animate attributeName="opacity" {...visibilityAnimation} begin={begin} />
          </g>
        );
      })}
    </>
  );
}

function StationLabel({ station }: { station: HeroStation }) {
  const anim = stationAnimations(timings.get(station.id)!);
  const [x, y] = project([station.x, station.y, PROPS[station.prop].height * PROP_SCALE + 16]);
  const width = station.label.length * 6.8 + 34;
  const dotX = x - width / 2 + 13;

  return (
    <g>
      <rect
        x={x - width / 2}
        y={y - 12}
        width={width}
        height={24}
        rx={12}
        strokeWidth={1}
        className="fill-white/90 stroke-neutral-200 dark:fill-neutral-900/90 dark:stroke-neutral-700"
      />
      <circle cx={dotX} cy={y} r={4} className="fill-neutral-300 dark:fill-neutral-600" />
      <Lit animation={anim.busy}>
        <circle cx={dotX} cy={y} r={4} className="fill-brand-code">
          <animate attributeName="r" values="3;5;3" dur="0.8s" repeatCount="indefinite" />
        </circle>
      </Lit>
      <Lit animation={anim.done}>
        <circle cx={dotX} cy={y} r={5.5} className="fill-emerald-500" />
        <path
          d={`M${dotX - 2.5} ${y} l1.8 1.8 l3.2 -3.4`}
          fill="none"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-white"
        />
      </Lit>
      <text
        x={dotX + 10}
        y={y}
        dominantBaseline="central"
        className="fill-neutral-700 text-[12px] font-semibold dark:fill-neutral-200"
      >
        {station.label}
      </text>
    </g>
  );
}
