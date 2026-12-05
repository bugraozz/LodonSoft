"use client";

import * as React from 'react';
import { cn } from '@/lib/utils';
import type { Mount, MountInstance } from './stage';

export type FigureConfig<T extends object> = {
  id: string;
  label: string;
  rest: string;
  range: [number, number, number];
  defaults: T;
  mount: Mount<T>;
};

export type FigureProps = {
  intensity?: number;
  className?: string;
  style?: React.CSSProperties;
};

export function createFigure<T extends object>(
  displayName: string,
  config: FigureConfig<T>
) {
  const { id, label, rest, range, defaults, mount } = config;

  const toReach = (intensity?: number) => {
    if (typeof intensity !== 'number') return range[1];
    const clamped = Math.max(0, Math.min(1, intensity));
    return range[0] + clamped * (range[2] - range[0]);
  };

  function Figure({ intensity, className, style }: FigureProps) {
    const stageRef = React.useRef<HTMLDivElement>(null);
    const svgRef = React.useRef<SVGSVGElement>(null);
    const readRef = React.useRef<HTMLSpanElement>(null);
    const instanceRef = React.useRef<MountInstance | null>(null);
    const initialReach = React.useRef(toReach(intensity));

    React.useEffect(() => {
      const stage = stageRef.current;
      const svg = svgRef.current;
      const read = readRef.current;
      if (!stage || !svg || !read) return;

      const instance = mount({ stage, svg, read }, initialReach.current, defaults);
      instanceRef.current = instance;

      return () => {
        instance.destroy();
        instanceRef.current = null;
      };
    }, []);

    React.useEffect(() => {
      instanceRef.current?.set(toReach(intensity));
    }, [intensity]);

    return (
      <div
        ref={stageRef}
        data-figure={id}
        role="img"
        aria-label={label}
        className={cn('rack-figure relative select-none', className)}
        style={style}
      >
        <style>{`
          .rack-figure .solid .face {
            stroke-width: 0.75;
            stroke-linejoin: round;
            transition: fill 0.16s ease, stroke 0.16s ease;
          }
          .rack-figure .solid .top {
            fill: rgba(255, 255, 255, 0.04);
            stroke: rgba(255, 255, 255, 0.22);
          }
          .rack-figure .solid .left {
            fill: rgba(255, 255, 255, 0.025);
            stroke: rgba(255, 255, 255, 0.18);
          }
          .rack-figure .solid .right {
            fill: rgba(255, 255, 255, 0.015);
            stroke: rgba(255, 255, 255, 0.14);
          }
          .rack-figure .solid.hi .top {
            fill: rgba(255, 255, 255, 0.07);
            stroke: rgba(255, 255, 255, 0.38);
          }
          .rack-figure .solid.hi .left {
            fill: rgba(255, 255, 255, 0.045);
            stroke: rgba(255, 255, 255, 0.30);
          }
          .rack-figure .solid.hi .right {
            fill: rgba(255, 255, 255, 0.03);
            stroke: rgba(255, 255, 255, 0.24);
          }
          .rack-figure .solid.accent .top {
            fill: rgba(255, 255, 255, 0.11);
            stroke: rgba(255, 255, 255, 0.65);
          }
          .rack-figure .solid.accent .left {
            fill: rgba(255, 255, 255, 0.07);
            stroke: rgba(255, 255, 255, 0.50);
          }
          .rack-figure .solid.accent .right {
            fill: rgba(255, 255, 255, 0.05);
            stroke: rgba(255, 255, 255, 0.40);
          }
          .rack-figure .dot {
            fill: rgba(255, 255, 255, 0.72);
            transition: fill 0.15s ease, opacity 0.15s ease;
          }
          .rack-figure .dot.accent {
            fill: #ffffff;
          }
          .rack-figure .dot.off {
            fill: rgba(255, 255, 255, 0.15);
            opacity: 0.35;
          }
        `}</style>
        <svg
          ref={svgRef}
          viewBox="0 0 200 160"
          className="h-full w-full overflow-visible"
          aria-hidden="true"
        />
        <span ref={readRef} className="sr-only">
          {rest}
        </span>
      </div>
    );
  }

  Figure.displayName = displayName;
  return Figure;
}
