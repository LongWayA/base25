// @ts-check
/** 
 * @copyright Copyright (c) 2026, AnBr75. All rights reserved.
 * @author AnBr75
 * @name input.js
 * @version created 20.12m.2026 
 * Code review: Gemini AI
*/

/**
 * @fileoverview 
 */

/**
 * @typedef {Object} Input
 * 
 *  @property {any} keys
 * 
 * @property {() => void} iniM
 * @property {(keyCodes : string[]) => void} isAnyPressed 
 */


/** @type {Input} */
const input = {

  keys : {},

  iniM() {

    /** @type {Record<string, boolean>} */
    this.keys = {};

    window.addEventListener('keydown', (/** @type {KeyboardEvent} */ e) => {
      this.keys[e.code] = true;
    });

    window.addEventListener('keyup', (/** @type {KeyboardEvent} */ e) => {
      this.keys[e.code] = false;
    });
  },

  /**
   * @param {string[]} keyCodes
   * @returns {boolean}
   */
  isAnyPressed(keyCodes) {
    return keyCodes.some((code) => Boolean(this.keys[code]));
  }

}


export { input };
