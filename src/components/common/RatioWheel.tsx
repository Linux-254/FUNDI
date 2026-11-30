/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * INTERACTIVE RATIO WHEEL
 * Radial SVG ratio showcase wheel for construction budget & analytics breakdowns.
 * Supports hover/click slice inspection, dark & light material themes, and symmetric tabular readout.
 */

import React, { useState } from 'react';

export interface RatioWheelSegment {
  id: string;
  label: string;
  pct: number;
  valueLabel: string;
  color: string;
}

interface RatioWheelProps {
  segments: RatioWheelSegment[];
  centerTitle: string;
  centerValue: string;
  centerHint?: string;
  theme?: 'dark' | 'light';
  size?: number;
}

export const RatioWheel: React.FC<RatioWheelProps> = ({
  segments,
  centerTitle,
  centerValue,
  centerHint,
  theme = 'dark',
  size = 196,
}) => {
  const [activeId, setActiveId] = useState<string | null>(null);

  const totalPct = segments.reduce((sum, s) => sum + s.pct, 0) || 100;
  const strokeWidth = 22;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const gapPx = segments.length > 1 ? 3.5 : 0;

  let cumulativeOffset = 0;
  const arcs = segments.map((seg) => {
    const fraction = seg.pct / totalPct;
    const rawLen = fraction * circumference;
    const dashLen = Math.max(2, rawLen - gapPx);
    const dashOffset = -cumulativeOffset;
    cumulativeOffset += rawLen;
    return {
      ...seg,
      dashLen,
      dashOffset,
    };
  });

  const activeSegment = arcs.find((a) => a.id === activeId) || null;
  const isDark = theme === 'dark';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-5 items-center">
      {/* Radial SVG Donut Wheel */}
      <div className="sm:col-span-5 flex items-center justify-center">
        <div className="relative flex items-center justify-center select-none w-[112px] h-[112px] sm:w-[148px] sm:h-[148px]">
          <svg
            viewBox={`0 0 ${size} ${size}`}
            className="w-full h-full -rotate-90 overflow-visible"
            role="img"
            aria-label={`${centerTitle} ratio breakdown wheel`}
          >
            {/* Track Ring */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={isDark ? 'rgba(255,255,255,0.07)' : 'rgba(22,24,29,0.07)'}
              strokeWidth={strokeWidth}
            />

            {arcs.map((arc) => {
              const isFocused = activeId === arc.id;
              const isDimmed = activeId !== null && !isFocused;
              return (
                <circle
                  key={arc.id}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={arc.color}
                  strokeWidth={isFocused ? strokeWidth + 4 : strokeWidth}
                  strokeDasharray={`${arc.dashLen} ${circumference}`}
                  strokeDashoffset={arc.dashOffset}
                  strokeLinecap="butt"
                  opacity={isDimmed ? 0.38 : 1}
                  className="transition-all duration-300 cursor-pointer"
                  onMouseEnter={() => setActiveId(arc.id)}
                  onMouseLeave={() => setActiveId(null)}
                  onClick={() => setActiveId((prev) => (prev === arc.id ? null : arc.id))}
                />
              );
            })}
          </svg>

          {/* Center Symmetric Readout */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4 pointer-events-none">
            <span
              className={`text-[9px] sm:text-[10px] font-semibold leading-tight line-clamp-1 ${
                isDark ? 'text-gray-300' : 'text-[#4A505C]'
              }`}
            >
              {activeSegment ? activeSegment.label : centerTitle}
            </span>
            <span
              className={`font-display font-extrabold text-sm sm:text-lg leading-tight mt-0.5 tabular-nums ${
                isDark ? 'text-white' : 'text-[#16181D]'
              }`}
            >
              {activeSegment ? `${activeSegment.pct}%` : centerValue}
            </span>
            <span
              className={`text-[9px] sm:text-[10px] mt-0.5 tabular-nums line-clamp-1 ${
                activeSegment
                  ? 'text-[#DF551E] font-semibold'
                  : isDark
                  ? 'text-gray-400'
                  : 'text-[#4A505C]'
              }`}
            >
              {activeSegment ? activeSegment.valueLabel : centerHint || 'Tap slice'}
            </span>
          </div>
        </div>
      </div>

      {/* Symmetric Interactive Legend — 2-col compact grid on mobile, hairline rows on sm+ */}
      <div className="sm:col-span-7 grid grid-cols-2 sm:grid-cols-1 gap-1.5 sm:gap-0 sm:divide-y sm:divide-current/10 text-[11px] sm:text-xs">
        {arcs.map((arc) => {
          const isFocused = activeId === arc.id;
          return (
            <button
              key={arc.id}
              type="button"
              onMouseEnter={() => setActiveId(arc.id)}
              onMouseLeave={() => setActiveId(null)}
              onClick={() => setActiveId((prev) => (prev === arc.id ? null : arc.id))}
              className={`w-full py-1.5 px-2 rounded-lg flex items-center justify-between gap-1.5 text-left transition-colors cursor-pointer min-h-[30px] border sm:border-0 ${
                isFocused
                  ? isDark
                    ? 'bg-white/[0.08] border-white/15'
                    : 'bg-black/[0.04] border-black/10'
                  : isDark
                  ? 'bg-white/[0.03] sm:bg-transparent border-white/[0.06] hover:bg-white/[0.04]'
                  : 'bg-black/[0.02] sm:bg-transparent border-black/[0.05] hover:bg-black/[0.025]'
              }`}
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: arc.color }}
                />
                <span
                  className={`truncate ${
                    isDark ? 'text-gray-200' : 'text-[#16181D]'
                  } ${isFocused ? 'font-semibold' : ''}`}
                >
                  {arc.label}
                </span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0 tabular-nums">
                <span className={isDark ? 'text-gray-400' : 'text-[#4A505C]'}>{arc.pct}%</span>
                <span className={`hidden sm:inline font-semibold ${isDark ? 'text-white' : 'text-[#16181D]'}`}>
                  {arc.valueLabel}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
