// Turkey Run — the farmer who chases the turkey.
// One clear job: the chase AI (close in on every stumble, fall back when
// the turkey runs clean, pause to search now and then) and the farmer's
// drawing: straw hat, overalls, pitchfork, angry stride.
import {
  GROUND_Y,
  FARMER_START_GAP,
  FARMER_MAX_GAP,
  FARMER_CATCH_GAP,
  STUMBLE_GAP_COST,
  CLEAN_GAP_GAIN,
  DASH_GAP_GAIN,
  SEARCH_EVERY_FRAMES,
  SEARCH_FRAMES,
  SEARCH_GAP_GAIN,
} from './config.js';

export function createFarmer() {
  const farmer = {
    gap: FARMER_START_GAP,
    searching: 0,
    searchCountdown: SEARCH_EVERY_FRAMES,
    runCycle: 0,
    caught: false,
  };

  return {
    state: farmer,

    reset() {
      farmer.gap = FARMER_START_GAP;
      farmer.searching = 0;
      farmer.searchCountdown = SEARCH_EVERY_FRAMES;
      farmer.runCycle = 0;
      farmer.caught = false;
    },

    get x() {
      return 0; // set by main.js from the turkey's x minus the gap
    },

    get isSearching() {
      return farmer.searching > 0;
    },

    get caughtTurkey() {
      return farmer.gap <= FARMER_CATCH_GAP;
    },

    // Called every frame while the run is live.
    update(dt, turkeyDashing) {
      farmer.runCycle += dt;
      if (farmer.searching > 0) {
        farmer.searching -= dt;
        farmer.gap = Math.min(FARMER_MAX_GAP, farmer.gap + SEARCH_GAP_GAIN * dt);
        if (farmer.searching <= 0) farmer.searchCountdown = SEARCH_EVERY_FRAMES;
        return;
      }
      farmer.searchCountdown -= dt;
      if (farmer.searchCountdown <= 0) {
        farmer.searching = SEARCH_FRAMES;
        return;
      }
      // Clean running pulls the turkey ahead; a dash pulls it ahead faster.
      farmer.gap = Math.min(
        FARMER_MAX_GAP,
        farmer.gap + CLEAN_GAP_GAIN * dt + (turkeyDashing ? DASH_GAP_GAIN * dt : 0),
      );
    },

    // A stumble lets the farmer close in hard.
    onStumble() {
      farmer.gap = Math.max(0, farmer.gap - STUMBLE_GAP_COST);
    },

    draw(ctx, turkeyX) {
      const fx = turkeyX - farmer.gap;
      if (fx < -140) return; // off-screen left: the turkey is safely ahead
      const feetY = GROUND_Y;
      const legSwing = farmer.searching > 0 ? 0 : Math.sin(farmer.runCycle * 0.6) * 12;
      const bodyY = feetY - 52;
      const bob = farmer.searching > 0 ? 0 : Math.abs(Math.sin(farmer.runCycle * 0.6)) * 3;

      ctx.save();
      // Legs: dark trousers, big boots.
      ctx.strokeStyle = '#2f4d7d';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(fx - 8, bodyY + 22);
      ctx.lineTo(fx - 8 + legSwing, feetY - 4);
      ctx.moveTo(fx + 10, bodyY + 22);
      ctx.lineTo(fx + 10 - legSwing, feetY - 4);
      ctx.stroke();
      ctx.fillStyle = '#4a2f1a';
      ctx.fillRect(fx - 14 + legSwing, feetY - 8, 16, 8);
      ctx.fillRect(fx + 4 - legSwing, feetY - 8, 16, 8);

      // Overalls and shirt.
      ctx.fillStyle = '#3e6fb0';
      ctx.fillRect(fx - 16, bodyY - 6, 36, 30);
      ctx.fillStyle = '#2f4d7d';
      ctx.fillRect(fx - 16, bodyY + 8, 36, 16);
      ctx.fillStyle = '#ffd23e';
      ctx.fillRect(fx - 4, bodyY - 6, 5, 14);
      ctx.fillRect(fx + 9, bodyY - 6, 5, 14);

      // One arm reaches forward, grabbing; the other holds the pitchfork.
      ctx.strokeStyle = '#f0c08a';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(fx + 14, bodyY + 2);
      ctx.lineTo(fx + 34, bodyY - 4 - bob);
      ctx.stroke();
      // Pitchfork, held high behind.
      ctx.strokeStyle = '#8a6a3b';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(fx - 22, bodyY + 26);
      ctx.lineTo(fx - 34, bodyY - 52);
      ctx.stroke();
      ctx.strokeStyle = '#dfe6ee';
      ctx.lineWidth = 3;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(fx - 34 + i * 7, bodyY - 52);
        ctx.lineTo(fx - 34 + i * 7, bodyY - 68);
        ctx.stroke();
      }

      // Head: red-faced, moustached, straw hat.
      ctx.fillStyle = '#f0c08a';
      ctx.beginPath();
      ctx.arc(fx + 4, bodyY - 22, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8c96a';
      ctx.beginPath();
      ctx.ellipse(fx + 4, bodyY - 32, 22, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(fx - 10, bodyY - 46, 28, 14);
      // Angry brows and moustache.
      ctx.strokeStyle = '#3a2a18';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(fx + 8, bodyY - 28);
      ctx.lineTo(fx + 16, bodyY - 25);
      ctx.stroke();
      ctx.fillStyle = '#3a2a18';
      ctx.fillRect(fx + 6, bodyY - 16, 16, 4);

      // Searching: a hand on the brow, looking around, with a "?".
      if (farmer.searching > 0) {
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 26px system-ui, sans-serif';
        ctx.fillText('?', fx + 26, bodyY - 52);
        ctx.strokeStyle = '#f0c08a';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(fx - 10, bodyY + 2);
        ctx.lineTo(fx - 2, bodyY - 30);
        ctx.stroke();
      } else if (farmer.gap < 90) {
        // Close behind: a shout bubble, extending left so it never
        // covers the turkey.
        ctx.textAlign = 'end';
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 20px system-ui, sans-serif';
        ctx.fillText('COME BACK HERE!', fx + 44, bodyY - 56);
        ctx.textAlign = 'start';
      }
      ctx.restore();
    },
  };
}
