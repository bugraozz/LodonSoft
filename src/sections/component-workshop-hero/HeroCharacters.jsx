import React, { useState } from 'react';

/**
 * Top-right peeking character resting on the top edge of the browser bar.
 * Inspired by minimalist hand-drawn editorial characters: peeks up gently,
 * blinks naturally, tracks the cursor with its eyes, and reacts on hover.
 */
export function TopRightPeeker({ eyeOffset = { x: 0, y: 0 } }) {
  const [hovered, setHovered] = useState(false);

  const px = eyeOffset.x * 3.2;
  const py = eyeOffset.y * 2.4;

  return (
    <div
      className={`hero-peeker-top-right ${hovered ? 'is-hovered' : ''}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-hidden="true"
    >
      {/* Head layer: tucks naturally behind the top edge of the browser bar */}
      <div className="peeker-head-layer">
        <svg
          viewBox="0 0 132 94"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="peeker-svg"
        >
          {/* Subtle light hair halo so dark strokes pop against dark hero bg */}
          <path
            d="M57 18 C54 7, 68 4, 71 13 C75 6, 86 10, 80 18"
            stroke="#f8fafc"
            strokeWidth="6.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M57 18 C54 7, 68 4, 71 13 C75 6, 86 10, 80 18"
            stroke="#0f172a"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Round peeking head */}
          <path
            d="M18 92 C14 48, 30 16, 66 16 C102 16, 118 48, 114 92 Z"
            fill="#fafaf9"
            stroke="#0f172a"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Subtle sketch shading on right side of head */}
          <path
            d="M101 38 C106 48, 108 60, 108 72"
            stroke="#cbd5e1"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          {/* Expressive eyebrows */}
          <g className="peeker-brows">
            <path
              d="M38 43 Q47 36 56 41"
              stroke="#0f172a"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d="M74 39 Q83 33 92 39"
              stroke="#0f172a"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </g>

          {/* Eyes (blink + cursor tracking) */}
          <g className="peeker-eyes">
            <g transform={`translate(${px}, ${py})`}>
              <ellipse cx="48" cy="54" rx="4.1" ry="4.8" fill="#0f172a" />
              <circle cx="49.5" cy="52.3" r="1.25" fill="#ffffff" />

              <ellipse cx="83" cy="52" rx="4.1" ry="4.8" fill="#0f172a" />
              <circle cx="84.5" cy="50.3" r="1.25" fill="#ffffff" />
            </g>
          </g>

          {/* Minimalist hand-drawn curved nose */}
          <path
            d="M65 44 C61 57, 58 66, 62 71 C65 74, 71 70, 74 67"
            stroke="#0f172a"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Subtle rosy cheeks & smile on hover */}
          <g className="peeker-expression">
            <ellipse cx="36" cy="64" rx="5.5" ry="2.8" fill="#fda4af" opacity="0.55" />
            <ellipse cx="95" cy="62" rx="5.5" ry="2.8" fill="#fda4af" opacity="0.55" />
            <path
              d="M57 80 Q66 86 76 79"
              stroke="#0f172a"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </div>

      {/* Gripping hands layer: sits in front of the top border of the browser bar */}
      <div className="peeker-hands-layer">
        <svg
          viewBox="0 0 132 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="peeker-hands-svg"
        >
          {/* Left gripping hand */}
          <path
            d="M20 12 C20 5, 36 5, 36 12 C36 17, 20 17, 20 12 Z"
            fill="#fafaf9"
            stroke="#0f172a"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M25 8 V14 M30 8 V14" stroke="#0f172a" strokeWidth="1.8" strokeLinecap="round" />

          {/* Right gripping hand */}
          <path
            d="M96 12 C96 5, 112 5, 112 12 C112 17, 96 17, 96 12 Z"
            fill="#fafaf9"
            stroke="#0f172a"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M101 8 V14 M106 8 V14" stroke="#0f172a" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
}
