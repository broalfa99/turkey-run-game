// Turkey Run — everything the player sees.
// One clear job: draw the autumn world (farmyard, barn, kitchen), the
// obstacles, the HUD and the title/end screens on the canvas.
import { VIEW_W, VIEW_H, GROUND_Y, STAGES, PALETTE, WIN_DISTANCE } from './config.js';

// ---- scenery ------------------------------------------------------------

function drawSky(ctx, stage, distance) {
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, stage.skyTop);
  g.addColorStop(0.55, stage.skyMid);
  g.addColorStop(1, stage.skyBot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y + 2);
  // Low autumn sun.
  ctx.fillStyle = stage.sun;
  ctx.beginPath();
  ctx.arc(1060, 130, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 243, 196, 0.35)';
  ctx.beginPath();
  ctx.arc(1060, 130, 76, 0, Math.PI * 2);
  ctx.fill();
  // Drifting clouds, parallaxed by distance.
  ctx.fillStyle = 'rgba(255, 250, 235, 0.85)';
  for (let i = 0; i < 4; i++) {
    const base = i * 420 + 120;
    const x = (((base - distance * 4) % (VIEW_W + 360)) + VIEW_W + 360) % (VIEW_W + 360) - 180;
    const y = 70 + i * 42;
    ctx.beginPath();
    ctx.ellipse(x, y, 66, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 40, y + 8, 48, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 44, y + 8, 42, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rolling hills on the horizon.
  ctx.fillStyle = 'rgba(122, 90, 40, 0.35)';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y - 40);
  ctx.quadraticCurveTo(320, GROUND_Y - 130, 640, GROUND_Y - 50);
  ctx.quadraticCurveTo(960, GROUND_Y + 10, VIEW_W, GROUND_Y - 70);
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.lineTo(0, GROUND_Y);
  ctx.closePath();
  ctx.fill();
}

function drawFarmhouse(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Walls and roof.
  ctx.fillStyle = '#f3e2c2';
  ctx.fillRect(-70, -40, 140, 64);
  ctx.fillStyle = '#a34a24';
  ctx.beginPath();
  ctx.moveTo(-84, -38);
  ctx.lineTo(0, -96);
  ctx.lineTo(84, -38);
  ctx.closePath();
  ctx.fill();
  // Door, windows, chimney.
  ctx.fillStyle = '#6b421e';
  ctx.fillRect(-16, 2, 32, 22);
  ctx.fillStyle = '#ffd23e';
  ctx.fillRect(-52, -24, 24, 20);
  ctx.fillRect(30, -24, 24, 20);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(48, -84, 16, 34);
  ctx.restore();
}

function drawBarn(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#a33327';
  ctx.fillRect(-90, -70, 180, 94);
  ctx.fillStyle = '#7d241c';
  ctx.beginPath();
  ctx.moveTo(-100, -68);
  ctx.quadraticCurveTo(0, -140, 100, -68);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f3e2c2';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-40, 24);
  ctx.lineTo(40, 24);
  ctx.moveTo(0, 24);
  ctx.lineTo(0, -56);
  ctx.moveTo(-40, -56);
  ctx.lineTo(40, -56);
  ctx.stroke();
  ctx.fillStyle = '#5d1a12';
  ctx.fillRect(-34, -20, 68, 44);
  ctx.restore();
}

function drawTree(ctx, x, kind) {
  ctx.save();
  ctx.translate(x, GROUND_Y);
  ctx.fillStyle = '#6b421e';
  ctx.fillRect(-6, -52, 12, 52);
  if (kind === 'pine') {
    ctx.fillStyle = '#3f6b2f';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-34 + i * 6, -40 - i * 26);
      ctx.lineTo(0, -86 - i * 26);
      ctx.lineTo(34 - i * 6, -40 - i * 26);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    const leaf = kind === 'maple' ? '#d95f2e' : '#c98a2e';
    ctx.fillStyle = leaf;
    ctx.beginPath();
    ctx.arc(0, -72, 34, 0, Math.PI * 2);
    ctx.arc(-26, -52, 24, 0, Math.PI * 2);
    ctx.arc(26, -52, 24, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawKitchenInterior(ctx, distance) {
  // Warm wall, a window onto the autumn yard, and a shelf of jars.
  ctx.fillStyle = '#a8542a';
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
  ctx.fillStyle = '#c97b3f';
  ctx.fillRect(0, 0, VIEW_W, 26);
  // Window.
  ctx.fillStyle = '#7a3b1e';
  ctx.fillRect(880, 90, 260, 210);
  const wg = ctx.createLinearGradient(0, 100, 0, 290);
  wg.addColorStop(0, '#ff9a3d');
  wg.addColorStop(1, '#ffe9a8');
  ctx.fillStyle = wg;
  ctx.fillRect(896, 106, 228, 178);
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath();
  ctx.arc(1060, 150, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a3b1e';
  ctx.fillRect(1000, 106, 10, 178);
  ctx.fillRect(896, 188, 228, 10);
  // Shelf with jars.
  ctx.fillStyle = '#6e3f22';
  ctx.fillRect(90, 210, 300, 14);
  const jars = ['#d9a441', '#7fae4c', '#c65a2e', '#e8c96a'];
  jars.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(110 + i * 68, 168, 40, 42);
    ctx.fillStyle = '#4e2a15';
    ctx.fillRect(118 + i * 68, 160, 24, 8);
  });
  // Hanging copper pots, swaying gently with the run.
  for (let i = 0; i < 3; i++) {
    const px = 520 + i * 90;
    const sway = Math.sin(distance * 0.02 + i) * 4;
    ctx.strokeStyle = '#4e2a15';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px, 26);
    ctx.lineTo(px + sway, 90);
    ctx.stroke();
    ctx.fillStyle = '#b0703a';
    ctx.beginPath();
    ctx.arc(px + sway, 112, 26, 0, Math.PI);
    ctx.fill();
    ctx.fillRect(px + sway - 26, 108, 52, 6);
  }
}

function drawGround(ctx, stage, distance, indoor) {
  if (indoor) {
    // Checkered kitchen floor.
    ctx.fillStyle = '#e8d9b8';
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.fillStyle = '#c9a86a';
    const tile = 46;
    const off = Math.floor(distance * 6) % (tile * 2);
    for (let x = -off; x < VIEW_W; x += tile) {
      for (let y = GROUND_Y; y < VIEW_H; y += tile) {
        const even = (Math.floor((x + off) / tile) + Math.floor(y / tile)) % 2 === 0;
        if (even) ctx.fillRect(x, y, tile, tile);
      }
    }
    ctx.fillStyle = '#8a6a3b';
    ctx.fillRect(0, GROUND_Y, VIEW_W, 6);
    return;
  }
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 16);
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y + 16, VIEW_W, VIEW_H - GROUND_Y - 16);
  ctx.fillStyle = stage.groundDark;
  const off = Math.floor(distance * 6) % 90;
  for (let x = -off; x < VIEW_W; x += 90) {
    ctx.beginPath();
    ctx.ellipse(x, GROUND_Y + 52, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Grass tufts.
  ctx.strokeStyle = stage.grass;
  ctx.lineWidth = 3;
  for (let x = 30; x < VIEW_W; x += 130) {
    const gx = x - (Math.floor(distance * 6) % 130);
    ctx.beginPath();
    ctx.moveTo(gx, GROUND_Y);
    ctx.lineTo(gx - 5, GROUND_Y - 12);
    ctx.moveTo(gx + 4, GROUND_Y);
    ctx.lineTo(gx + 8, GROUND_Y - 10);
    ctx.stroke();
  }
}

// ---- obstacles, corn, knives --------------------------------------------

function drawObstacle(ctx, o) {
  const top = GROUND_Y - o.h;
  ctx.save();
  if (o.type === 'fence') {
    ctx.fillStyle = '#8a6a3b';
    ctx.fillRect(o.x, top, 5, o.h);
    ctx.fillRect(o.x + o.w - 5, top, 5, o.h);
    ctx.fillRect(o.x - 4, top + 8, o.w + 8, 7);
    ctx.fillRect(o.x - 4, top + 28, o.w + 8, 7);
  } else if (o.type === 'hay') {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2, top + o.h / 2 + 6, o.w / 2, o.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a87c1e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2, top + o.h / 2 + 6, o.w / 2 - 10, o.h / 2 - 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(o.x + 14, top + 12);
    ctx.lineTo(o.x + o.w - 14, top + 12);
    ctx.stroke();
  } else if (o.type === 'pumpkin') {
    ctx.fillStyle = '#e8862e';
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2, top + o.h / 2 + 4, o.w / 2, o.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b85f14';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(o.x + o.w / 2, top + 2);
    ctx.lineTo(o.x + o.w / 2, top + o.h);
    ctx.stroke();
    ctx.fillStyle = '#3f6b2f';
    ctx.fillRect(o.x + o.w / 2 - 3, top - 6, 6, 10);
  } else if (o.type === 'crate') {
    ctx.fillStyle = '#a87c4a';
    ctx.fillRect(o.x, top, o.w, o.h);
    ctx.strokeStyle = '#7a5a30';
    ctx.lineWidth = 4;
    ctx.strokeRect(o.x + 2, top + 2, o.w - 4, o.h - 4);
    ctx.beginPath();
    ctx.moveTo(o.x, top);
    ctx.lineTo(o.x + o.w, top + o.h);
    ctx.moveTo(o.x + o.w, top);
    ctx.lineTo(o.x, top + o.h);
    ctx.stroke();
  } else if (o.type === 'barrel') {
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2, top + o.h / 2, o.w / 2, o.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6b421e';
    ctx.fillRect(o.x + 4, top + 10, o.w - 8, 6);
    ctx.fillRect(o.x + 4, top + o.h - 16, o.w - 8, 6);
  } else if (o.type === 'pitchfork') {
    ctx.strokeStyle = '#8a6a3b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(o.x + o.w / 2, GROUND_Y);
    ctx.lineTo(o.x + o.w / 2, top + 14);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.knifeBlade;
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(o.x + o.w / 2 + i * 7, top + 14);
      ctx.lineTo(o.x + o.w / 2 + i * 7, top);
      ctx.stroke();
    }
  } else if (o.type === 'oven') {
    // The big kitchen oven, fire glowing in its door.
    ctx.fillStyle = PALETTE.ovenBody;
    ctx.fillRect(o.x, top, o.w, o.h);
    ctx.fillStyle = '#2a2a31';
    ctx.fillRect(o.x + 8, top + 8, o.w - 16, 26);
    ctx.fillStyle = '#c9c9c9';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.fillText('OVEN 450°F', o.x + 14, top + 25);
    const flick = 6 + Math.sin(Date.now() / 90) * 3;
    ctx.fillStyle = PALETTE.ovenFire;
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2, top + 66, 26, 22 + flick * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ovenFireHot;
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2, top + 70, 14, 12 + flick * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1c22';
    ctx.fillRect(o.x + 10, top + 44, o.w - 20, 4);
    ctx.fillStyle = '#888';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(o.x + 24 + i * 24, top + 98, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (o.type === 'pot') {
    ctx.fillStyle = '#5d5d66';
    ctx.beginPath();
    ctx.arc(o.x + o.w / 2, top + 24, o.w / 2, 0, Math.PI);
    ctx.fill();
    ctx.fillRect(o.x, top + 22, o.w, 6);
    ctx.fillStyle = '#e8b23e';
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2, top + 26, o.w / 2 - 8, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCorn(ctx, c, frame) {
  const bob = Math.sin(frame * 0.08 + c.x * 0.05) * 3;
  ctx.save();
  ctx.translate(c.x, c.y + bob);
  ctx.fillStyle = PALETTE.cornHusk;
  ctx.beginPath();
  ctx.moveTo(-4, 10);
  ctx.lineTo(-12, 22);
  ctx.lineTo(2, 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.corn;
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 15, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9a41e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-5, -8);
  ctx.lineTo(-5, 8);
  ctx.moveTo(0, -11);
  ctx.lineTo(0, 11);
  ctx.moveTo(5, -8);
  ctx.lineTo(5, 8);
  ctx.stroke();
  ctx.restore();
}

function drawKnife(ctx, k) {
  ctx.save();
  if (k.state === 'warn') {
    // Telegraph: a pulsing shadow where the knife will land.
    const pulse = 0.35 + Math.abs(Math.sin(Date.now() / 120)) * 0.3;
    ctx.fillStyle = `rgba(214, 58, 47, ${pulse})`;
    ctx.beginPath();
    ctx.ellipse(k.x, GROUND_Y + 4, 34, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d63a2f';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText('!', k.x - 6, GROUND_Y - 40);
    // A glint high above.
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(k.x, 60, 4 + Math.sin(Date.now() / 90) * 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // A falling (or stuck) carving knife, blade down.
    ctx.translate(k.x, k.y);
    ctx.rotate(k.state === 'stuck' ? 0.12 : 0);
    ctx.fillStyle = PALETTE.knifeBlade;
    ctx.beginPath();
    ctx.moveTo(-7, -30);
    ctx.lineTo(7, -30);
    ctx.lineTo(0, 34);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4a2f1a';
    ctx.fillRect(-6, -52, 12, 24);
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fillRect(-4, -28, 3, 44);
  }
  ctx.restore();
}

function drawLeaf(ctx, l) {
  ctx.save();
  ctx.translate(l.x, l.y);
  ctx.rotate(l.rot);
  ctx.fillStyle = l.color;
  ctx.beginPath();
  ctx.ellipse(0, 0, l.size, l.size * 0.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ---- HUD ----------------------------------------------------------------

function drawFeatherIcon(ctx, x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = filled ? '#ffffff' : 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 5, 11, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = filled ? '#d63a2f' : 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(3, 10);
  ctx.stroke();
  ctx.restore();
}

function drawHud(ctx, hud) {
  const { score, distance, feathers, stageName, gap, maxGap, dashReady, muted } = hud;
  ctx.save();
  // Top bar.
  ctx.fillStyle = 'rgba(30, 18, 8, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, 64);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(`SCORE ${String(score).padStart(4, '0')}`, 24, 34);
  ctx.fillStyle = '#ffd23e';
  ctx.fillText(`${Math.floor(distance)} m / ${WIN_DISTANCE} m`, 330, 34);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText(stageName, 640, 34);
  // Feathers (lives).
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('FEATHERS', 1000, 34);
  for (let i = 0; i < 3; i++) drawFeatherIcon(ctx, 1110 + i * 26, 32, i < feathers);
  ctx.fillStyle = muted ? '#ffb3a0' : 'rgba(255,255,255,0.6)';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText(muted ? 'MUTED (M)' : 'M: mute', 1190, 34);

  // Bottom: the farmer proximity bar.
  ctx.fillStyle = 'rgba(30, 18, 8, 0.55)';
  ctx.fillRect(0, VIEW_H - 46, VIEW_W, 46);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('FARMER', 24, VIEW_H - 22);
  const trackX = 120;
  const trackW = VIEW_W - 240;
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(trackX, VIEW_H - 30, trackW, 14);
  const danger = gap < 90;
  ctx.fillStyle = danger ? '#d63a2f' : '#ffd23e';
  const farmerPos = trackX + (1 - gap / maxGap) * trackW;
  ctx.fillRect(trackX, VIEW_H - 30, farmerPos - trackX + 10, 14);
  // Farmer marker and turkey marker.
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath();
  ctx.arc(farmerPos, VIEW_H - 23, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('F', farmerPos - 4, VIEW_H - 22);
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.arc(trackX + trackW, VIEW_H - 23, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillText('T', trackX + trackW - 4, VIEW_H - 22);
  ctx.fillStyle = danger ? '#ffb3a0' : '#ffffff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText(danger ? "HE'S RIGHT BEHIND YOU!" : 'keep running…', trackX + trackW - 210, VIEW_H - 22);

  // Dash readiness.
  if (dashReady) {
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText('SHIFT: GOBBLE DASH READY!', 24, VIEW_H - 62);
  }
  ctx.restore();
}

function drawBanner(ctx, text, sub) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(30, 18, 8, 0.6)';
  const w = 560;
  ctx.fillRect(VIEW_W / 2 - w / 2, 120, w, sub ? 96 : 70);
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.fillText(text, VIEW_W / 2, 158);
  if (sub) {
    ctx.fillStyle = '#ffffff';
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText(sub, VIEW_W / 2, 196);
  }
  ctx.restore();
}

// ---- screens --------------------------------------------------------------

function drawTitle(ctx, best) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(30, 18, 8, 0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 96px system-ui, sans-serif';
  ctx.fillText('TURKEY RUN', VIEW_W / 2, 170);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText('Escape Thanksgiving Dinner!', VIEW_W / 2, 224);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText('The farmer is coming for you. Jump the fences, dodge the', VIEW_W / 2, 292);
  ctx.fillText('carving knives, leap the oven — and make it to the woods.', VIEW_W / 2, 320);
  // Controls card.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.fillRect(VIEW_W / 2 - 300, 360, 600, 130);
  ctx.fillStyle = '#3a2a18';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SPACE / CLICK  —  jump', VIEW_W / 2 - 270, 392);
  ctx.fillText('← → / A D  —  dodge left & right', VIEW_W / 2 - 270, 420);
  ctx.fillText('↓ / S  —  duck          SHIFT  —  gobble dash', VIEW_W / 2 - 270, 448);
  ctx.fillText('P  —  pause          M  —  mute', VIEW_W / 2 - 270, 476);
  ctx.textAlign = 'center';
  const blink = Math.floor(Date.now() / 500) % 2 === 0;
  if (blink) {
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText('PRESS SPACE OR CLICK TO RUN', VIEW_W / 2, 548);
  }
  if (best > 0) {
    ctx.fillStyle = '#ffffff';
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText(`Best escape so far: ${Math.floor(best)} m`, VIEW_W / 2, 592);
  }
  ctx.restore();
}

function drawEnd(ctx, kind, score, distance, best) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = kind === 'escaped' ? 'rgba(20, 50, 20, 0.55)' : 'rgba(60, 10, 5, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (kind === 'escaped') {
    ctx.fillStyle = '#7ddc5f';
    ctx.font = 'bold 92px system-ui, sans-serif';
    ctx.fillText('ESCAPED!', VIEW_W / 2, 200);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText('You outran Thanksgiving dinner!', VIEW_W / 2, 256);
    ctx.font = '22px system-ui, sans-serif';
    ctx.fillText('The turkey is free in the woods, eating corn in peace.', VIEW_W / 2, 296);
  } else {
    ctx.fillStyle = '#ff6b5e';
    ctx.font = 'bold 92px system-ui, sans-serif';
    ctx.fillText('CAUGHT!', VIEW_W / 2, 200);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText('Thanksgiving dinner is served… this year.', VIEW_W / 2, 256);
    ctx.font = '22px system-ui, sans-serif';
    ctx.fillText('The farmer got you. Shake those feathers off and run again!', VIEW_W / 2, 296);
  }
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText(`SCORE ${score}    •    ${Math.floor(distance)} m`, VIEW_W / 2, 380);
  ctx.fillStyle = '#ffffff';
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText(`Best escape: ${Math.floor(best)} m`, VIEW_W / 2, 420);
  const blink = Math.floor(Date.now() / 500) % 2 === 0;
  if (blink) {
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', VIEW_W / 2, 500);
  }
  ctx.restore();
}

// ---- main entry -----------------------------------------------------------

export function drawWorld(ctx, game) {
  const { stageIndex, distance, world, turkey, farmer, frame } = game;
  const stage = STAGES[stageIndex];
  const indoor = stageIndex === 2;
  if (indoor) drawKitchenInterior(ctx, distance);
  else drawSky(ctx, stage, distance);

  // Distant buildings, parallaxed.
  if (!indoor) {
    const houseX = (((1000 - distance * 1.4) % 2400) + 2400) % 2400 - 400;
    drawFarmhouse(ctx, houseX, GROUND_Y - 24, 1);
    if (stageIndex >= 1) {
      const barnX = (((1700 - distance * 1.4) % 2400) + 2400) % 2400 - 400;
      drawBarn(ctx, barnX, GROUND_Y - 24, 1);
    }
    for (const t of world.trees) drawTree(ctx, t.x, t.kind);
  }

  drawGround(ctx, stage, distance, indoor);
  for (const l of world.leaves) drawLeaf(ctx, l);
  for (const c of world.corns) drawCorn(ctx, c, frame);
  for (const o of world.obstacles) drawObstacle(ctx, o);
  for (const k of world.knives) drawKnife(ctx, k);

  farmer.draw(ctx, turkey.state.x);
  turkey.draw(ctx);
}

export { drawHud, drawBanner, drawTitle, drawEnd };
