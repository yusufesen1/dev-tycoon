import React from 'react';

interface IconProps {
  className?: string;
}

export const IconOffice: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" fill="currentColor">
    <path d="M2 14V5l6-3 6 3v9h-4v-4H6v4H2zm2-7v2h2V7H4zm6 0v2h2V7h-2z" />
  </svg>
);

export const IconProduct: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" fill="currentColor">
    <path d="M2 3h12v8H2V3zm2 2v4h8V5H4zm2 7h4v2H6v-2z" />
  </svg>
);

export const IconTeam: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" fill="currentColor">
    <path d="M6 3h4v4H6V3zm-2 5h8v5H4V8zm-2 1h1v4H2V9zm11 0h1v4h-1V9z" />
  </svg>
);

export const IconInfra: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" fill="currentColor">
    <path d="M2 2h12v3H2V2zm2 1v1h2V3H4zm6 0v1h2V3h-2zM2 6h12v3H2V6zm2 1v1h2V7H4zm6 0v1h2V7h-2zM2 10h12v3H2v-3zm2 1v1h2v-1H4zm6 0v1h2v-1h-2z" />
  </svg>
);

export const IconCompany: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" fill="currentColor">
    <path d="M3 13V9h2v4H3zm4 0V5h2v8H7zm4 0V2h2v11h-2zM2 14h12v1H2v-1z" />
  </svg>
);

export const IconCoin: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" fill="currentColor">
    <path d="M5 2h6v1h2v2h1v6h-1v2h-2v1H5v-1H3v-2H2V5h1V3h2V2zm2 3v6h2V5H7z" />
  </svg>
);

export const IconUsers: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" fill="currentColor">
    <path d="M5 3h3v3H5V3zm-2 4h7v5H3V7zm7-2h2v2h-2V5zm1 3h3v4h-3V8z" />
  </svg>
);

export const IconBug: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" fill="currentColor">
    <path d="M6 2h4v2H6V2zM5 5h6v6H5V5zm-3 1h2v1H2V6zm10 0h2v1h-2V6zM2 9h2v1H2V9zm10 0h2v1h-2V9zm4-3v0M4 12h2v2H4v-2zm6 0h2v2h-2v-2z" />
  </svg>
);

export const IconStar: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" fill="currentColor">
    <path d="M7 1h2v4h4v2h-2v2h1v4H9v-2H7v2H4V9h1V7H3V5h4V1z" />
  </svg>
);

export const IconBolt: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" fill="currentColor">
    <path d="M9 1H5L3 8h4l-1 7 7-9H8l1-5z" />
  </svg>
);
