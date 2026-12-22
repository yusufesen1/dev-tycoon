import React from 'react';
import { ROLE_MAP } from '../../data/roles';
import type { RoleId } from '../../types/game';

interface PixelAvatarProps {
  seed: number;
  role: RoleId;
  size?: number;
}

const SKIN_TONES = ['#f6d5b0', '#e0a984', '#c6865e', '#8d5524', '#f2c1a0'];
const HAIR_COLORS = ['#1a1c2c', '#5d275d', '#8b4513', '#ef7d57', '#ffcd75', '#3b5dc9', '#4f5d75'];

export const PixelAvatar: React.FC<PixelAvatarProps> = ({ seed, role, size = 36 }) => {
  const skin = SKIN_TONES[seed % SKIN_TONES.length];
  const hair = HAIR_COLORS[(seed >> 2) % HAIR_COLORS.length];
  const shirt = ROLE_MAP[role].color;
  const glasses = (seed >> 4) % 3 === 0;

  return (
    <div
      className="shrink-0 bg-[#141724] border-2 border-[#0e1019] flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 12 12" className="w-full h-full" shapeRendering="crispEdges">
        {/* Hair */}
        <rect x="3" y="1" width="6" height="2" fill={hair} />
        <rect x="2" y="2" width="1" height="3" fill={hair} />
        <rect x="9" y="2" width="1" height="3" fill={hair} />
        {/* Face */}
        <rect x="3" y="3" width="6" height="4" fill={skin} />
        {/* Eyes */}
        <rect x="4" y="4" width="1" height="1" fill="#1a1c2c" />
        <rect x="7" y="4" width="1" height="1" fill="#1a1c2c" />
        {glasses && (
          <>
            <rect x="3" y="4" width="3" height="2" fill="none" stroke="#73eff7" strokeWidth="0.6" />
            <rect x="6" y="4" width="3" height="2" fill="none" stroke="#73eff7" strokeWidth="0.6" />
          </>
        )}
        {/* Mouth */}
        <rect x="5" y="6" width="2" height="1" fill="#7a444a" />
        {/* Body / Shirt */}
        <rect x="2" y="8" width="8" height="4" fill={shirt} />
        <rect x="5" y="8" width="2" height="2" fill="#f4f4f4" opacity="0.25" />
      </svg>
    </div>
  );
};
