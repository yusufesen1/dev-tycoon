import React, { useEffect, useRef } from 'react';
import { ROLE_MAP } from '../../data/roles';
import type { Employee } from '../../types/game';

interface PixelOfficeCanvasProps {
  infraTier: number; // 0..5
  employees: Employee[];
  isWorking: boolean;
  isOverloaded: boolean;
  day: number;
  compact?: boolean;
}

const VIRTUAL_W = 256;
const VIRTUAL_H = 112;

const WALL_COLORS = ['#2a2c44', '#27314a', '#243548', '#1e2c3f', '#192638', '#151f33'];
const FLOOR_COLORS = ['#4d3b31', '#453b35', '#343c52', '#283347', '#202b3d', '#1b263b'];
const FLOOR_STRIPE = ['#59453a', '#4f443d', '#3c455e', '#2e3b52', '#263347', '#21304a'];

function drawRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
}

function drawPerson(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  shirt: string,
  seed: number,
  tick: number,
  typing: boolean,
) {
  const skins = ['#f6d5b0', '#e0a984', '#c6865e', '#8d5524'];
  const hairs = ['#1a1c2c', '#5d275d', '#8b4513', '#ef7d57', '#ffcd75'];
  const skin = skins[seed % skins.length];
  const hair = hairs[(seed >> 2) % hairs.length];
  const bob = typing ? (Math.floor(tick / 6 + seed) % 2) : 0;

  // Chair back
  drawRect(ctx, x - 1, y + 6, 10, 7, '#1b1d2b');
  // Torso
  drawRect(ctx, x + 1, y + 7 + bob, 6, 6, shirt);
  // Head
  drawRect(ctx, x + 1, y + 1 + bob, 6, 6, skin);
  // Hair
  drawRect(ctx, x + 1, y + bob, 6, 2, hair);
  // Arms typing
  const armOffset = typing && Math.floor(tick / 3 + seed) % 2 === 0 ? -1 : 0;
  drawRect(ctx, x, y + 8 + armOffset, 1, 3, skin);
  drawRect(ctx, x + 7, y + 8 - armOffset, 1, 3, skin);
}

function drawDesk(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  hasDualMonitor: boolean,
  tick: number,
  isWorking: boolean,
) {
  // Desk surface
  drawRect(ctx, x - 4, y + 10, 22, 4, '#8b5a3c');
  drawRect(ctx, x - 4, y + 14, 22, 2, '#5c3a25');
  drawRect(ctx, x - 3, y + 16, 2, 5, '#3b2518');
  drawRect(ctx, x + 15, y + 16, 2, 5, '#3b2518');

  // Monitor glow
  const screenGlow = isWorking ? (Math.floor(tick / 4) % 2 === 0 ? '#73eff7' : '#41a6f6') : '#30445e';
  drawRect(ctx, x + 1, y + 4, 10, 6, '#1a1c2c');
  drawRect(ctx, x + 2, y + 5, 8, 4, screenGlow);
  drawRect(ctx, x + 5, y + 10, 2, 1, '#566c86');

  if (hasDualMonitor) {
    drawRect(ctx, x + 12, y + 5, 6, 5, '#1a1c2c');
    drawRect(ctx, x + 13, y + 6, 4, 3, isWorking ? '#a7f070' : '#30445e');
  }
}

function drawServerRack(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  height: number,
  tick: number,
  isOverloaded: boolean,
  seed: number,
) {
  drawRect(ctx, x, y, 16, height, '#141724');
  drawRect(ctx, x + 1, y + 1, 14, height - 2, '#2b3248');

  const slots = Math.floor((height - 6) / 6);
  for (let i = 0; i < slots; i++) {
    const sy = y + 3 + i * 6;
    drawRect(ctx, x + 2, sy, 12, 4, '#1a1f2e');
    const blink = (Math.floor(tick / 4) + i + seed) % 3 === 0;
    const ledColor = isOverloaded
      ? blink ? '#e0566b' : '#b13e53'
      : blink ? '#a7f070' : '#41a6f6';
    drawRect(ctx, x + 4, sy + 1, 2, 2, ledColor);
    drawRect(ctx, x + 7, sy + 1, 2, 2, isOverloaded ? '#ef7d57' : '#38b764');
    drawRect(ctx, x + 11, sy + 1, 2, 1, '#566c86');
  }
}

export const PixelOfficeCanvas: React.FC<PixelOfficeCanvasProps> = ({
  infraTier,
  employees,
  isWorking,
  isOverloaded,
  day,
  compact = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let tick = 0;
    let lastTime = 0;

    const render = (time: number) => {
      if (time - lastTime >= 110) {
        lastTime = time;
        tick += 1;

        const wall = WALL_COLORS[Math.min(5, infraTier)];
        const floor = FLOOR_COLORS[Math.min(5, infraTier)];
        const stripe = FLOOR_STRIPE[Math.min(5, infraTier)];

        // Sky / window color cycles softly by game day
        const cycle = (day % 12) / 12;
        const isNight = cycle > 0.65;
        const isSunset = cycle > 0.5 && cycle <= 0.65;
        const skyColor = isNight ? '#11162b' : isSunset ? '#d46b57' : '#4ea9e8';

        // Background Wall
        drawRect(ctx, 0, 0, VIRTUAL_W, 56, wall);
        // Baseboard
        drawRect(ctx, 0, 54, VIRTUAL_W, 3, '#121420');

        // Floor with subtle tile stripes
        drawRect(ctx, 0, 57, VIRTUAL_W, VIRTUAL_H - 57, floor);
        for (let fx = 0; fx < VIRTUAL_W; fx += 16) {
          if ((fx / 16) % 2 === 0) {
            drawRect(ctx, fx, 57, 16, VIRTUAL_H - 57, stripe);
          }
        }

        // Window(s)
        const windowCount = infraTier >= 2 ? 2 : 1;
        for (let w = 0; w < windowCount; w++) {
          const wx = 18 + w * 64;
          drawRect(ctx, wx, 12, 34, 24, '#0e1019');
          drawRect(ctx, wx + 2, 14, 30, 20, skyColor);
          if (isNight) {
            drawRect(ctx, wx + 6, 17, 2, 2, '#ffcd75');
            drawRect(ctx, wx + 22, 19, 1, 1, '#f4f4f4');
            drawRect(ctx, wx + 16, 23, 1, 1, '#f4f4f4');
          } else {
            // Tiny moving cloud
            const cx = wx + 3 + ((Math.floor(tick / 6) + w * 9) % 22);
            drawRect(ctx, cx, 18, 7, 3, '#f4f4f4');
          }
          // Window cross frame
          drawRect(ctx, wx + 16, 14, 2, 20, '#0e1019');
          drawRect(ctx, wx + 2, 23, 30, 2, '#0e1019');
        }

        // Tier 5 Giant Global Cloud Globe on the wall
        if (infraTier >= 5) {
          drawRect(ctx, 144, 8, 42, 42, '#0e1019');
          drawRect(ctx, 146, 10, 38, 38, '#10243d');
          drawRect(ctx, 155, 16, 20, 20, '#41a6f6');
          drawRect(ctx, 158, 19, 7, 6, '#38b764');
          drawRect(ctx, 166, 24, 6, 7, '#a7f070');
          // Orbiting data packet pixel
          const angle = tick * 0.4;
          const px = 165 + Math.cos(angle) * 14;
          const py = 26 + Math.sin(angle) * 14;
          drawRect(ctx, px, py, 3, 3, '#ffcd75');
        } else if (infraTier >= 1) {
          // Wall poster / tech chart
          drawRect(ctx, 128, 15, 22, 16, '#0e1019');
          drawRect(ctx, 130, 17, 18, 12, '#1f283d');
          drawRect(ctx, 132, 25, 3, 3, '#38b764');
          drawRect(ctx, 136, 22, 3, 6, '#41a6f6');
          drawRect(ctx, 140, 20, 3, 8, '#ffcd75');
          drawRect(ctx, 144, 18, 2, 10, '#ef7d57');
        }

        // Cozy pixel plant for Home/Studio
        if (infraTier <= 3) {
          drawRect(ctx, 6, 56, 7, 6, '#b15c3e');
          drawRect(ctx, 5, 50, 9, 6, '#38b764');
          drawRect(ctx, 7, 47, 5, 3, '#a7f070');
        }

        // Infrastructure hardware on the right side
        if (infraTier === 0) {
          // Small Home PC tower next to desk
          drawRect(ctx, 196, 58, 10, 16, '#2b3248');
          drawRect(ctx, 198, 60, 6, 2, '#141724');
          drawRect(ctx, 199, 69, 2, 2, isOverloaded ? '#e0566b' : '#a7f070');
          // Bookshelf
          drawRect(ctx, 214, 24, 28, 34, '#4d3124');
          drawRect(ctx, 217, 28, 22, 8, '#2b1b14');
          drawRect(ctx, 218, 30, 4, 6, '#ef7d57');
          drawRect(ctx, 223, 29, 3, 7, '#41a6f6');
          drawRect(ctx, 228, 30, 5, 6, '#ffcd75');
        } else if (infraTier === 1) {
          drawServerRack(ctx, 206, 36, 34, tick, isOverloaded, 1);
          drawServerRack(ctx, 228, 42, 28, tick, isOverloaded, 2);
        } else if (infraTier === 2) {
          drawServerRack(ctx, 188, 28, 44, tick, isOverloaded, 1);
          drawServerRack(ctx, 208, 28, 44, tick, isOverloaded, 3);
          drawServerRack(ctx, 228, 28, 44, tick, isOverloaded, 5);
        } else if (infraTier === 3) {
          // Glass partition frame
          drawRect(ctx, 174, 16, 76, 62, 'rgba(115, 239, 247, 0.14)');
          drawRect(ctx, 174, 16, 2, 62, '#73eff7');
          for (let r = 0; r < 4; r++) {
            drawServerRack(ctx, 180 + r * 17, 24, 50, tick, isOverloaded, r);
          }
        } else {
          // Data center / Global Cloud dense rack corridor
          const racks = infraTier >= 5 ? 5 : 4;
          for (let r = 0; r < racks; r++) {
            drawServerRack(ctx, 164 + r * 18, 20, 56, tick, isOverloaded, r * 2);
          }
          // Glowing fiber cables on floor
          const fiberColor = isOverloaded ? '#e0566b' : '#73eff7';
          drawRect(ctx, 20, 74, 220, 2, fiberColor);
          const packetX = 20 + ((tick * 8) % 210);
          drawRect(ctx, packetX, 73, 6, 4, '#ffcd75');
        }

        // Boss desk (always present!)
        drawDesk(ctx, 32, 64, infraTier >= 1, tick, isWorking);
        drawPerson(ctx, 37, 56, '#ffcd75', 2, tick, isWorking);
        // Tiny golden crown pixel above the boss
        drawRect(ctx, 39, 54, 4, 2, '#ffcd75');
        drawRect(ctx, 39, 53, 1, 1, '#ffcd75');
        drawRect(ctx, 42, 53, 1, 1, '#ffcd75');

        // Hired employees at desks (up to 5 visible in the office scene)
        const visibleSlots = [
          { x: 76, y: 64 },
          { x: 118, y: 64 },
          { x: 32, y: 88 },
          { x: 76, y: 88 },
          { x: 118, y: 88 },
        ];
        const maxShown = Math.min(employees.length, visibleSlots.length);
        for (let i = 0; i < maxShown; i++) {
          const emp = employees[i];
          const slot = visibleSlots[i];
          const shirt = ROLE_MAP[emp.role].color;
          const working = isWorking && !emp.training;
          drawDesk(ctx, slot.x, slot.y, infraTier >= 2, tick, working);
          drawPerson(ctx, slot.x + 5, slot.y - 8, shirt, emp.avatarSeed, tick, working);
          if (emp.training) {
            // Tiny floating book pixel
            drawRect(ctx, slot.x + 12, slot.y - 12 + (tick % 2), 5, 4, '#b68ee8');
          }
        }

        // Floating status pixels when actively developing
        if (isWorking && tick % 4 < 2) {
          drawRect(ctx, 48, 52 - (tick % 4), 2, 2, '#a7f070');
          drawRect(ctx, 51, 50 - (tick % 4), 2, 2, '#73eff7');
        }

        // Warning pixel banner flash if overloaded
        if (isOverloaded && tick % 4 < 2) {
          drawRect(ctx, VIRTUAL_W - 14, 6, 8, 8, '#e0566b');
          drawRect(ctx, VIRTUAL_W - 11, 8, 2, 3, '#fff');
          drawRect(ctx, VIRTUAL_W - 11, 12, 2, 1, '#fff');
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [infraTier, employees, isWorking, isOverloaded, day]);

  return (
    <div className="px-panel-alt p-1.5 bg-[#0e1019] overflow-hidden">
      <canvas
        ref={canvasRef}
        width={VIRTUAL_W}
        height={VIRTUAL_H}
        className={`px-canvas w-full block ${compact ? 'h-[140px] sm:h-[180px]' : 'h-[180px] sm:h-[220px]'}`}
        style={{ objectFit: 'cover' }}
      />
    </div>
  );
};
