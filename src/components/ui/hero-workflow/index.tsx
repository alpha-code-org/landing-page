"use client";

import { useEffect, useRef } from "react";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { heroStations, type HeroStation } from "@/data/hero-workflow";
import { cn } from "@/utils/cn";
import { ORIGIN_X, ORIGIN_Y, TILE_X, TILE_Y, centeredBox, isoEllipse, project } from "./iso";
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

const GRID_TILES = 10;
const HEADER_ROOM = 70;
const PROP_SCALE = 0.35;
const LABEL_SCALE = 0.65;
// Framed tightly around the station grid so "slice" stretches the scene across the full hero width
// Pulls the frame left so the scene sits right of the headline
const SCENE_SHIFT_X = 130;
const VIEW_BOX = [
  ORIGIN_X - GRID_TILES * TILE_X - SCENE_SHIFT_X,
  ORIGIN_Y - HEADER_ROOM,
  2 * GRID_TILES * TILE_X,
  2 * GRID_TILES * TILE_Y + HEADER_ROOM,
].join(" ");

// Farther stations are drawn first so nearer ones overlap them
const stationsByDepth = [...heroStations].sort((a, b) => a.x + a.y - (b.x + b.y));

export function HeroWorkflow({ className, faded }: { className?: string; faded?: boolean }) {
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
        <linearGradient id="hero-face-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.12} />
        </linearGradient>
        <radialGradient id="hero-brain" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ede9fe" />
          <stop offset="1" stopColor="#a78bfa" />
        </radialGradient>
        {/* Mixes colors toward the page background but keeps alpha, so the scene looks faded yet still hides the dots */}
        <FadeFilter id="hero-fade-light" background={[245, 245, 244]} />
        <FadeFilter id="hero-fade-dark" background={[18, 18, 18]} />
        <filter id="hero-soft-shadow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={4} />
        </filter>
      </defs>

      <g
        className={cn(faded && "[filter:url(#hero-fade-light)] dark:[filter:url(#hero-fade-dark)]")}
      >
        <g filter="url(#hero-soft-shadow)" className="fill-slate-900/15 dark:fill-black/40">
          {heroStations.map((station) => (
            <ellipse
              key={station.id}
              {...isoEllipse(station.x, station.y, 0, PROPS[station.prop].footprint * PROP_SCALE)}
            />
          ))}
        </g>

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
      </g>
    </svg>
  );
}

const FADE_STRENGTH = 0.2;

function FadeFilter({ id, background }: { id: string; background: [number, number, number] }) {
  const channel = (i: number) => {
    const row = [0, 0, 0, 0, ((1 - FADE_STRENGTH) * background[i]) / 255];
    row[i] = FADE_STRENGTH;
    return row.join(" ");
  };
  return (
    <filter id={id} colorInterpolationFilters="sRGB">
      <feColorMatrix
        type="matrix"
        values={[channel(0), channel(1), channel(2), "0 0 0 1 0"].join(" ")}
      />
    </filter>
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
    <g transform={`translate(${x} ${y}) scale(${LABEL_SCALE}) translate(${-x} ${-y})`}>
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
