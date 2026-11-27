// Turkey Run — the turkey itself.
// One clear job: the player's physics (run, jump, duck, dash, move) and
// the hand-drawn turkey: fanned tail, red wattle, running legs.
import {
  GRAVITY,
  JUMP_VELOCITY,
  GROUND_Y,
  MOVE_SPEED,
  TURKEY_MIN_X,
  TURKEY_MAX_X,
  TURKEY_START_X,
  DASH_FRAMES,
  DASH_COOLDOWN,
  DASH_MULTIPLIER,
  MAX_FEATHERS,
  STUMBLE_INVULN_FRAMES,
} from './config.js';

export function createTurkey() {
  const turkey = {
    x: TURKEY_START_X,
    y: GROUND_Y,
    vy: 0,
    onGround: true,
    ducking: false,
    feathers: MAX_FEATHERS,
    dashTimer: 0,
    dashCooldown: 0,
    invuln: 0,
    runCycle: 0,
    gobbleTimer: 0,
    width: 64,
    height: 62,
  };

  function groundY() {
    return GROUND_Y;
  }

  return {
    state: turkey,

    reset() {
      turkey.x = TURKEY_START_X;
      turkey.y = GROUND_Y;
      turkey.vy = 0;
      turkey.onGround = true;
      turkey.ducking = false;
      turkey.feathers = MAX_FEATHERS;
      turkey.dashTimer = 0;
      turkey.dashCooldown = 0;
      turkey.invuln = 0;
      turkey.runCycle = 0;
      turkey.gobbleTimer = 0;
    },

    get height() {
      return turkey.ducking ? 38 : 62;
    },

    get width() {
      return turkey.ducking ? 78 : 64;
    },

    get dashing() {
      return turkey.dashTimer > 0;
    },

    get speedMultiplier() {
      return turkey.dashTimer > 0 ? DASH_MULTIPLIER : 1;
    },

    update(input, dt) {
      // Horizontal drift: the turkey can edge left and right to dodge the
      // falling knives, but never leaves the left third of the screen.
      if (input.left) turkey.x -= MOVE_SPEED * dt;
      if (input.right) turkey.x += MOVE_SPEED * dt;
      turkey.x = Math.max(TURKEY_MIN_X, Math.min(TURKEY_MAX_X, turkey.x));

      turkey.ducking = input.duck && turkey.onGround;

      if (input.jumpPressed && turkey.onGround) {
        turkey.vy = JUMP_VELOCITY;
        turkey.onGround = false;
        turkey.ducking = false;
      }
      if (!turkey.onGround) {
        turkey.vy += GRAVITY * dt;
        turkey.y += turkey.vy * dt;
        if (turkey.y >= groundY()) {
          turkey.y = groundY();
          turkey.vy = 0;
          turkey.onGround = true;
        }
      }

      if (input.dashPressed && turkey.dashCooldown <= 0 && turkey.onGround) {
        turkey.dashTimer = DASH_FRAMES;
        turkey.dashCooldown = DASH_COOLDOWN;
      }
      if (turkey.dashTimer > 0) turkey.dashTimer -= dt;
      if (turkey.dashCooldown > 0) turkey.dashCooldown -= dt;

      if (turkey.invuln > 0) turkey.invuln -= dt;
      if (turkey.gobbleTimer > 0) turkey.gobbleTimer -= dt;
      turkey.runCycle += dt * (turkey.dashTimer > 0 ? 2.2 : 1);
    },

    stumble() {
      if (turkey.invuln > 0) return false;
      turkey.feathers -= 1;
      turkey.invuln = STUMBLE_INVULN_FRAMES;
      turkey.gobbleTimer = 40;
      return true;
    },

    // The collision box: smaller than the drawing, so near misses feel fair.
    box() {
      const h = this.height;
      const w = this.width;
      return {
        x: turkey.x - w / 2 + 8,
        y: turkey.y - h,
        w: w - 16,
        h: h - 4,
      };
    },

    draw(ctx) {
      const t = turkey;
      const blink = t.invuln > 0 && Math.floor(t.invuln / 6) % 2 === 0;
      ctx.save();
      if (blink) ctx.globalAlpha = 0.35;
      const feetY = t.y;
      const legSwing = t.onGround ? Math.sin(t.runCycle * 0.55) * 10 : 6;
      const bodyY = feetY - (t.ducking ? 24 : 34);
      const cx = t.x;

      // Fanned tail: five feathers behind the body.
      ctx.fillStyle = '#5d3a17';
      for (let i = -2; i <= 2; i++) {
        const ang = -Math.PI / 2 + i * 0.32;
        const len = t.ducking ? 26 : 40;
        const tx = cx - 26 + Math.cos(ang) * len;
        const ty = bodyY - 6 + Math.sin(ang) * len * 0.9;
        ctx.beginPath();
        ctx.ellipse(tx, ty, 7, 15, ang + Math.PI / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#8a5a2b';
        ctx.beginPath();
        ctx.ellipse(tx, ty, 4, 10, ang + Math.PI / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#5d3a17';
      }

      // Legs: two orange sticks that run.
      ctx.strokeStyle = '#f2a007';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 6, bodyY + 16);
      ctx.lineTo(cx - 6 + legSwing, feetY);
      ctx.moveTo(cx + 8, bodyY + 16);
      ctx.lineTo(cx + 8 - legSwing, feetY);
      ctx.stroke();

      // Body: a plump brown ellipse.
      ctx.fillStyle = '#8a5a2b';
      ctx.beginPath();
      ctx.ellipse(cx, bodyY, 34, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      // Wing.
      ctx.fillStyle = '#6b421e';
      ctx.beginPath();
      ctx.ellipse(cx - 4, bodyY + 2, 20, 13, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#b07a3e';
      ctx.beginPath();
      ctx.ellipse(cx - 4, bodyY, 14, 8, -0.25, 0, Math.PI * 2);
      ctx.fill();

      // Head and neck, bobbing with the run.
      const bob = t.onGround ? Math.sin(t.runCycle * 0.55) * 2 : 0;
      const hx = cx + 26;
      const hy = bodyY - 26 + bob;
      ctx.strokeStyle = '#8a5a2b';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(cx + 16, bodyY - 14);
      ctx.lineTo(hx, hy + 6);
      ctx.stroke();
      // Head.
      ctx.fillStyle = '#c65a2e';
      ctx.beginPath();
      ctx.arc(hx, hy, 12, 0, Math.PI * 2);
      ctx.fill();
      // Beak.
      ctx.fillStyle = '#f2a007';
      ctx.beginPath();
      ctx.moveTo(hx + 8, hy - 2);
      ctx.lineTo(hx + 22, hy + 3);
      ctx.lineTo(hx + 8, hy + 7);
      ctx.closePath();
      ctx.fill();
      // Wattle.
      ctx.fillStyle = '#d63a2f';
      ctx.beginPath();
      ctx.ellipse(hx + 10, hy + 10, 4, 8, 0.2, 0, Math.PI * 2);
      ctx.fill();
      // Eye: wide and worried, always looking back at the farmer.
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(hx - 2, hy - 4, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1a1a1a';
      ctx.beginPath();
      ctx.arc(hx - 3.5, hy - 4, 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Gobble burst when the turkey is startled.
      if (t.gobbleTimer > 0) {
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 20px system-ui, sans-serif';
        ctx.fillText('GOBBLE!', cx + 30, hy - 26);
      }

      // Dash: speed lines behind the tail.
      if (t.dashTimer > 0) {
        ctx.strokeStyle = 'rgba(255,255,255,0.7)';
        ctx.lineWidth = 3;
        for (let i = 0; i < 3; i++) {
          const ly = bodyY - 14 + i * 12;
          ctx.beginPath();
          ctx.moveTo(cx - 52 - i * 8, ly);
          ctx.lineTo(cx - 84 - i * 8, ly);
          ctx.stroke();
        }
      }
      ctx.restore();
    },
  };
}
