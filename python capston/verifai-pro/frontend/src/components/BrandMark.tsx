import React from "react";

interface BrandMarkProps {
  size?: number;
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ size = 34, className = "" }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="verifaiGrad" x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8E73FF" />
          <stop offset="55%" stopColor="#7C5CFF" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
      </defs>
      <rect
        x="1"
        y="1"
        width="34"
        height="34"
        rx="10"
        fill="url(#verifaiGrad)"
        fillOpacity="0.14"
        stroke="url(#verifaiGrad)"
        strokeWidth="1.5"
      />
      {/* Gravitational event-horizon aperture ring (homage to Black Hole) */}
      <circle
        cx="18"
        cy="18"
        r="9.5"
        stroke="url(#verifaiGrad)"
        strokeWidth="1.75"
        strokeDasharray="44 12"
        strokeLinecap="round"
      />
      {/* Verified precision check-prism */}
      <path
        d="M13.5 18.2L16.6 21.3L22.8 14.7"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};
