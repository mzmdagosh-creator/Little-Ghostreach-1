/**
 * 4-Layer Hand-Painted Gothic Parallax & Offscreen 2D Nocturnal Lighting Engine
 */

import {
  DoorPortal,
  GROUND_Y,
  HazardZone,
  PlayerState,
  ProjectileEntity,
  ShrineRelic,
} from './physics';

export type WingTheme = 'sanctuary' | 'farmland' | 'forest' | 'cavern' | 'spire';

export interface LightSource {
  x: number;
  y: number;
  radius: number;
  color: string;
  intensity: number;
  flicker?: boolean;
}

let offscreenLightCanvas: HTMLCanvasElement | null = null;
let offscreenLightCtx: CanvasRenderingContext2D | null = null;

function ensureLightCanvas(width: number, height: number): CanvasRenderingContext2D {
  if (!offscreenLightCanvas) {
    offscreenLightCanvas = document.createElement('canvas');
    offscreenLightCtx = offscreenLightCanvas.getContext('2d');
  }
  if (offscreenLightCanvas.width !== width || offscreenLightCanvas.height !== height) {
    offscreenLightCanvas.width = width;
    offscreenLightCanvas.height = height;
  }
  return offscreenLightCtx!;
}

/**
 * Renders the 4-layer gothic parallax world backdrop before entities are drawn.
 */
export function renderParallaxBackdrop(
  ctx: CanvasRenderingContext2D,
  cameraX: number,
  viewW: number,
  viewH: number,
  stageWidth: number,
  theme: WingTheme,
  time: number,
  doors: DoorPortal[],
  hazards: HazardZone[],
  shrines: ShrineRelic[],
  crystals: { amber: boolean; emerald: boolean; sapphire: boolean }
): LightSource[] {
  const lights: LightSource[] = [];

  // =========================================================================
  // LAYER 0 (0.12x Parallax): Nocturnal Sky, Moon & Distant Gothic Spires
  // =========================================================================
  const skyGrad = ctx.createLinearGradient(0, 0, 0, viewH);
  if (theme === 'sanctuary') {
    skyGrad.addColorStop(0, '#060812');
    skyGrad.addColorStop(0.55, '#0f1628');
    skyGrad.addColorStop(1, '#151a28');
  } else if (theme === 'farmland') {
    skyGrad.addColorStop(0, '#0a0b14');
    skyGrad.addColorStop(0.6, '#1c1824');
    skyGrad.addColorStop(1, '#261d1a');
  } else if (theme === 'forest') {
    skyGrad.addColorStop(0, '#050e10');
    skyGrad.addColorStop(0.6, '#0b1e22');
    skyGrad.addColorStop(1, '#0f2926');
  } else if (theme === 'cavern') {
    skyGrad.addColorStop(0, '#0c070a');
    skyGrad.addColorStop(0.6, '#1e1014');
    skyGrad.addColorStop(1, '#2d1412');
  } else {
    skyGrad.addColorStop(0, '#080510');
    skyGrad.addColorStop(0.6, '#1d1030');
    skyGrad.addColorStop(1, '#2e1444');
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, viewW, viewH);

  // Full Gothic Moon with Halo
  const moonX = viewW * 0.74 - cameraX * 0.06;
  const moonY = 128;
  const moonRadius = theme === 'spire' ? 62 : 48;
  const moonGlow = ctx.createRadialGradient(moonX, moonY, moonRadius * 0.2, moonX, moonY, moonRadius * 3.2);
  moonGlow.addColorStop(0, theme === 'spire' ? 'rgba(192, 132, 252, 0.35)' : 'rgba(186, 230, 253, 0.28)');
  moonGlow.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = moonGlow;
  ctx.beginPath();
  ctx.arc(moonX, moonY, moonRadius * 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = theme === 'spire' ? '#e9d5ff' : '#e0f2fe';
  ctx.beginPath();
  ctx.arc(moonX, moonY, moonRadius, 0, Math.PI * 2);
  ctx.fill();

  // Distant Cathedral Spires & Jagged Mountain Silhouette (0.15x Parallax)
  ctx.fillStyle = '#090c15';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let i = -1; i < 16; i++) {
    const sx = i * 220 - ((cameraX * 0.15) % 220);
    ctx.lineTo(sx, 320);
    ctx.lineTo(sx + 45, 250);
    ctx.lineTo(sx + 65, 165); // Spire pinnacle
    ctx.lineTo(sx + 85, 250);
    ctx.lineTo(sx + 140, 310);
    ctx.lineTo(sx + 180, 225);
    ctx.lineTo(sx + 220, 320);
  }
  ctx.lineTo(viewW, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // =========================================================================
  // LAYER 1 (0.35x Parallax): Pointed Gothic Arches, Tattered Banners & Trees
  // =========================================================================
  const archSpacing = 280;
  const startArch = Math.floor((cameraX * 0.35) / archSpacing) - 1;
  for (let i = startArch; i < startArch + 8; i++) {
    const ax = i * archSpacing - cameraX * 0.35;

    if (theme === 'sanctuary' || theme === 'spire') {
      // Gothic Vaulted Pillar & Archway
      ctx.fillStyle = '#111625';
      ctx.fillRect(ax - 18, 80, 36, GROUND_Y - 80);

      // Pointed Gothic Rose Window Silhouette
      ctx.strokeStyle = '#1e263b';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(ax + 18, 220);
      ctx.quadraticCurveTo(ax + archSpacing * 0.5, 95, ax + archSpacing - 18, 220);
      ctx.stroke();

      // Tattered Crimson/Indigo Heraldic Banner
      ctx.fillStyle = theme === 'spire' ? '#4c1d95' : '#451a23';
      ctx.beginPath();
      ctx.moveTo(ax - 14, 155);
      ctx.lineTo(ax + 14, 155);
      ctx.lineTo(ax + 14, 290);
      ctx.lineTo(ax, 270);
      ctx.lineTo(ax - 14, 290);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else if (theme === 'farmland') {
      // Ruined Gothic Farmhouse Timber Beams & Windmill Silhouettes
      ctx.fillStyle = '#191414';
      ctx.fillRect(ax - 14, 190, 28, GROUND_Y - 190);
      ctx.strokeStyle = '#29201e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(ax, 230);
      ctx.lineTo(ax + 90, 160);
      ctx.lineTo(ax + 180, 230);
      ctx.stroke();
    } else if (theme === 'forest') {
      // Twisted Elder Grove Trunks & Hanging Vines
      ctx.fillStyle = '#0a1919';
      ctx.beginPath();
      ctx.moveTo(ax - 35, GROUND_Y);
      ctx.quadraticCurveTo(ax - 15, 280, ax - 45, 70);
      ctx.lineTo(ax + 25, 70);
      ctx.quadraticCurveTo(ax + 10, 280, ax + 40, GROUND_Y);
      ctx.fill();
    } else if (theme === 'cavern') {
      // Basalt Fortress Stalactites & Runic Pillars
      ctx.fillStyle = '#1b1113';
      ctx.beginPath();
      ctx.moveTo(ax - 40, 0);
      ctx.lineTo(ax, 240);
      ctx.lineTo(ax + 40, 0);
      ctx.fill();
      ctx.fillRect(ax + 95, 140, 42, GROUND_Y - 140);
    }
  }

  // =========================================================================
  // LAYER 2 (1.0x World Space): Wall Sconces/Torches, Wing Doors & Shrines
  // =========================================================================
  ctx.save();
  ctx.translate(-cameraX, 0);

  // Wall Torches every 360px
  for (let tx = 180; tx < stageWidth - 120; tx += 360) {
    const ty = GROUND_Y - 148;
    // Wrought-iron bracket
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(tx - 4, ty, 8, 28);
    ctx.fillRect(tx - 10, ty + 22, 20, 5);

    // Animated Torch Flame
    const flicker = Math.sin(time * 11 + tx) * 3;
    const flameColor =
      theme === 'forest'
        ? '#34d399'
        : theme === 'spire'
        ? '#c084fc'
        : '#f59e0b';

    ctx.fillStyle = flameColor;
    ctx.beginPath();
    ctx.moveTo(tx - 7, ty);
    ctx.quadraticCurveTo(tx + flicker, ty - 24, tx, ty - 30);
    ctx.quadraticCurveTo(tx - flicker, ty - 20, tx + 7, ty);
    ctx.closePath();
    ctx.fill();

    lights.push({
      x: tx - cameraX,
      y: ty - 12,
      radius: 175 + flicker * 4,
      color: flameColor,
      intensity: 0.65,
      flicker: true,
    });
  }

  // Render Wing Doors & The Tri-Sealed Grand Final Gate
  for (const door of doors) {
    const dx = door.x;
    const dy = GROUND_Y;
    const isGrandGate = door.wing === 4;
    const doorW = isGrandGate ? 156 : 96;
    const doorH = isGrandGate ? 220 : 155;

    // Outer Stone Archway
    ctx.fillStyle = '#1e2436';
    ctx.strokeStyle = isGrandGate ? '#d97706' : '#475569';
    ctx.lineWidth = isGrandGate ? 4 : 3;

    ctx.beginPath();
    ctx.moveTo(dx - doorW / 2 - 12, dy);
    ctx.lineTo(dx - doorW / 2 - 12, dy - doorH * 0.65);
    ctx.quadraticCurveTo(dx, dy - doorH - 28, dx + doorW / 2 + 12, dy - doorH * 0.65);
    ctx.lineTo(dx + doorW / 2 + 12, dy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner Portal Recess
    const portalGrad = ctx.createLinearGradient(dx, dy - doorH, dx, dy);
    portalGrad.addColorStop(0, '#090b12');
    portalGrad.addColorStop(1, door.isCleared ? '#0f291e' : '#131829');
    ctx.fillStyle = portalGrad;
    ctx.beginPath();
    ctx.moveTo(dx - doorW / 2, dy);
    ctx.lineTo(dx - doorW / 2, dy - doorH * 0.62);
    ctx.quadraticCurveTo(dx, dy - doorH - 10, dx + doorW / 2, dy - doorH * 0.62);
    ctx.lineTo(dx + doorW / 2, dy);
    ctx.closePath();
    ctx.fill();

    // Glowing Runic Seal Ring inside Door
    ctx.strokeStyle = door.crystalColor;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(dx, dy - doorH * 0.48, isGrandGate ? 42 : 26, 0, Math.PI * 2);
    ctx.stroke();

    // If Grand Final Gate, render the 3 Crystal Sockets (Amber, Emerald, Sapphire)
    if (isGrandGate) {
      const sockets: Array<{ key: 'amber' | 'emerald' | 'sapphire'; ox: number; oy: number; color: string }> = [
        { key: 'amber', ox: -34, oy: -doorH * 0.72, color: '#f59e0b' },
        { key: 'emerald', ox: 0, oy: -doorH * 0.86, color: '#10b981' },
        { key: 'sapphire', ox: 34, oy: -doorH * 0.72, color: '#3b82f6' },
      ];

      for (const s of sockets) {
        const active = crystals[s.key];
        ctx.fillStyle = active ? s.color : '#1e293b';
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(dx + s.ox, dy + s.oy - 12);
        ctx.lineTo(dx + s.ox + 10, dy + s.oy);
        ctx.lineTo(dx + s.ox, dy + s.oy + 12);
        ctx.lineTo(dx + s.ox - 10, dy + s.oy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        if (active) {
          lights.push({
            x: dx + s.ox - cameraX,
            y: dy + s.oy,
            radius: 95,
            color: s.color,
            intensity: 0.75,
          });
        }
      }
    }

    // Door Title Signplate above Arch
    ctx.fillStyle = 'rgba(10, 12, 20, 0.85)';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.5;
    ctx.fillRect(dx - 82, dy - doorH - 46, 164, 24);
    ctx.strokeRect(dx - 82, dy - doorH - 46, 164, 24);

    ctx.fillStyle = '#f3e8d2';
    ctx.font = 'bold 11px "Cinzel", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(door.title, dx, dy - doorH - 30);

    lights.push({
      x: dx - cameraX,
      y: dy - doorH * 0.5,
      radius: isGrandGate ? 210 : 145,
      color: door.crystalColor,
      intensity: 0.55,
    });
  }

  // Render Relic & Crystal Pedestal Shrines
  for (const shrine of shrines) {
    const sx = shrine.x;
    const sy = GROUND_Y;
    // Stone Altar Pedestal
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.fillRect(sx - 28, sy - 42, 56, 42);
    ctx.strokeRect(sx - 28, sy - 42, 56, 42);
    ctx.fillRect(sx - 36, sy - 48, 72, 10);

    if (!shrine.collected) {
      const bob = Math.sin(time * 3.5) * 7;
      ctx.fillStyle = shrine.color;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 92 + bob);
      ctx.lineTo(sx + 16, sy - 74 + bob);
      ctx.lineTo(sx, sy - 56 + bob);
      ctx.lineTo(sx - 16, sy - 74 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      lights.push({
        x: sx - cameraX,
        y: sy - 74 + bob,
        radius: 165,
        color: shrine.color,
        intensity: 0.85,
      });
    }
  }

  // =========================================================================
  // LAYER 3 (1.0x Ground Flagstones & Environmental Hazards)
  // =========================================================================
  const floorGrad = ctx.createLinearGradient(0, GROUND_Y, 0, viewH);
  if (theme === 'farmland') {
    floorGrad.addColorStop(0, '#292018');
    floorGrad.addColorStop(0.2, '#1c1510');
    floorGrad.addColorStop(1, '#0c0907');
  } else if (theme === 'forest') {
    floorGrad.addColorStop(0, '#132a23');
    floorGrad.addColorStop(0.2, '#0c1c18');
    floorGrad.addColorStop(1, '#050c0a');
  } else if (theme === 'cavern') {
    floorGrad.addColorStop(0, '#2a181a');
    floorGrad.addColorStop(0.2, '#190e10');
    floorGrad.addColorStop(1, '#090506');
  } else {
    floorGrad.addColorStop(0, '#1e2536');
    floorGrad.addColorStop(0.2, '#121622');
    floorGrad.addColorStop(1, '#07090f');
  }

  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, GROUND_Y, stageWidth, viewH - GROUND_Y);

  // Carved Stone Flagstone seams
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  ctx.lineTo(stageWidth, GROUND_Y);
  ctx.stroke();

  for (let fx = 0; fx < stageWidth; fx += 96) {
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.moveTo(fx, GROUND_Y);
    ctx.lineTo(fx - 18, GROUND_Y + 36);
    ctx.stroke();
  }

  // Render Environmental Hazards (Thorn Brambles, Crumbling Spikes, Lava Pools)
  for (const haz of hazards) {
    if (haz.type === 'thorns') {
      ctx.fillStyle = '#14532d';
      ctx.fillRect(haz.x, GROUND_Y - 10, haz.width, 16);
      ctx.fillStyle = '#4ade80';
      for (let tx = haz.x + 8; tx < haz.x + haz.width - 6; tx += 16) {
        ctx.beginPath();
        ctx.moveTo(tx - 6, GROUND_Y + 2);
        ctx.lineTo(tx, GROUND_Y - 22);
        ctx.lineTo(tx + 6, GROUND_Y + 2);
        ctx.closePath();
        ctx.fill();
      }
    } else if (haz.type === 'spikes') {
      ctx.fillStyle = '#94a3b8';
      for (let tx = haz.x + 8; tx < haz.x + haz.width - 6; tx += 18) {
        ctx.beginPath();
        ctx.moveTo(tx - 7, GROUND_Y + 2);
        ctx.lineTo(tx, GROUND_Y - 26);
        ctx.lineTo(tx + 7, GROUND_Y + 2);
        ctx.closePath();
        ctx.fill();
      }
    } else if (haz.type === 'lava') {
      const pulse = Math.sin(time * 6) * 3;
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(haz.x, GROUND_Y - 6, haz.width, 16);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(haz.x + 6, GROUND_Y - 3, haz.width - 12, 6 + pulse * 0.4);
      lights.push({
        x: haz.x + haz.width * 0.5 - cameraX,
        y: GROUND_Y - 4,
        radius: 130,
        color: '#f97316',
        intensity: 0.7,
      });
    }
  }

  ctx.restore();
  return lights;
}

/**
 * Composites the offscreen 2D nocturnal lightmap ('multiply' shadow + 'lighter' spectral bloom)
 * and drifting foreground silhouette motes.
 */
export function renderLightingPass(
  ctx: CanvasRenderingContext2D,
  cameraX: number,
  viewW: number,
  viewH: number,
  player: PlayerState,
  projectiles: ProjectileEntity[],
  worldLights: LightSource[],
  time: number
): void {
  const lCtx = ensureLightCanvas(viewW, viewH);

  // 1. Fill offscreen lightmap with deep nocturnal gothic darkness
  lCtx.globalCompositeOperation = 'source-over';
  lCtx.fillStyle = 'rgba(6, 9, 18, 0.64)';
  lCtx.fillRect(0, 0, viewW, viewH);

  // Add Player Ghost Hero spectral cyan aura
  const allLights: LightSource[] = [
    ...worldLights,
    {
      x: player.x - cameraX,
      y: player.y - 48,
      radius: player.dashTimer > 0 ? 255 : 210,
      color: player.parryEmpowerTimer > 0 ? '#fbbf24' : '#38bdf8',
      intensity: 0.92,
    },
  ];

  // Add active projectile lights
  for (const p of projectiles) {
    allLights.push({
      x: p.x - cameraX,
      y: p.y,
      radius: 85,
      color: p.color,
      intensity: 0.7,
    });
  }

  // 2. Cut out soft radial illumination holes using 'destination-out'
  lCtx.globalCompositeOperation = 'destination-out';
  for (const light of allLights) {
    if (light.x < -light.radius || light.x > viewW + light.radius) continue;
    const grad = lCtx.createRadialGradient(light.x, light.y, 6, light.x, light.y, light.radius);
    grad.addColorStop(0, `rgba(0, 0, 0, ${light.intensity})`);
    grad.addColorStop(0.55, `rgba(0, 0, 0, ${light.intensity * 0.45})`);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    lCtx.fillStyle = grad;
    lCtx.beginPath();
    lCtx.arc(light.x, light.y, light.radius, 0, Math.PI * 2);
    lCtx.fill();
  }

  // 3. Draw shadow mask over main canvas
  ctx.save();
  ctx.drawImage(offscreenLightCanvas!, 0, 0);

  // 4. Additive 'lighter' colored glow pass for spectral aura & torch bloom
  ctx.globalCompositeOperation = 'lighter';
  for (const light of allLights) {
    if (light.x < -light.radius || light.x > viewW + light.radius) continue;
    const bloom = ctx.createRadialGradient(light.x, light.y, 4, light.x, light.y, light.radius * 0.75);
    bloom.addColorStop(0, hexToRgba(light.color, 0.16 * light.intensity));
    bloom.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = bloom;
    ctx.beginPath();
    ctx.arc(light.x, light.y, light.radius * 0.75, 0, Math.PI * 2);
    ctx.fill();
  }

  // 5. Drifting Foreground Spirit Motes (1.18x Parallax)
  ctx.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 24; i++) {
    const mx = ((i * 197 - cameraX * 1.18 + time * (14 + (i % 5) * 4)) % (viewW + 80) + (viewW + 80)) % (viewW + 80) - 40;
    const my = 90 + ((i * 89 + Math.sin(time * 1.4 + i) * 35) % (viewH - 140));
    const alpha = 0.2 + 0.25 * Math.sin(time * 2.3 + i);
    ctx.fillStyle = i % 3 === 0 ? `rgba(251, 191, 36, ${alpha})` : `rgba(125, 211, 252, ${alpha})`;
    ctx.beginPath();
    ctx.arc(mx, my, i % 4 === 0 ? 2.6 : 1.7, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(56, 189, 248, ${alpha})`;
  const r = parseInt(clean.substring(0, 2), 16);
  const g = parseInt(clean.substring(2, 4), 16);
  const b = parseInt(clean.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
