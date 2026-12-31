// @ts-check
/** 
 * @copyright Copyright (c) 2026, AnBr75. All rights reserved.
 * @author AnBr75
 * @name enemies.js
 * @version created 31.12m.2026 
 * Code review: Gemini AI
*/

/**
 * @fileoverview 
 */

/* ==================== ВРАГИ И ВЫХОД ==================== */
const enemies2 = [
  { x: 6.5,  y: 5.5, alive: true },
  { x: 13.5, y: 8.5, alive: true },
  { x: 10.0, y: 2.5, alive: true },
];
const exitPos = { x: 18.5, y: 10.5 };

// @ts-ignore
function makeCanvas(w, h) { const c = document.createElement("canvas"); c.width=w; c.height=h; return c; }

function makeEnemySprite() { // зелёный солдатик-биллборд
  const c = makeCanvas(64,64), g = c.getContext("2d");
  // @ts-ignore
  g.fillStyle = "#2e5e2e"; g.fillRect(22, 26, 20, 30);          // тело
  // @ts-ignore
  g.fillStyle = "#e8c090"; g.beginPath(); g.arc(32, 18, 9, 0, 7); g.fill(); // голова
  // @ts-ignore
  g.fillStyle = "#1a1a1a";                                        // глаза
  // @ts-ignore
  g.fillRect(27, 16, 3, 3); g.fillRect(34, 16, 3, 3);
  // @ts-ignore
  g.fillStyle = "#244a24"; g.fillRect(16, 28, 6, 18); g.fillRect(42, 28, 6, 18); // руки
  // @ts-ignore
  g.fillStyle = "#111"; g.fillRect(24, 56, 6, 8); g.fillRect(34, 56, 6, 8);      // ноги
  return c;
}

const enemyTex = makeEnemySprite();

/**
 * @typedef {Object} Enemies
 * 
 * 
 * @property {() => void} iniM
 
 */


/** @type {Enemies} */
const enemies = {


  iniM() {

  },

}

export { enemies };
