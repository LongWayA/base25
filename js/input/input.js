// @ts-check
/** 
 * @copyright Copyright (c) 2026, AnBr75. All rights reserved.
 * @author AnBr75
 * @name input.js
 * @version created 20.12m.2026 
 * Code review: Gemini AI
*/

/**
 * @fileoverview Обработка ввода пользователя.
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

  // объект с массивом кодов клавиш т.е. парой строка - логич знач. заходим по типу нажатой кнопки и смотрим активно ли значение
  /** @type {Record<string, boolean>} */
  keys : {},

  iniM() {

    this.keys = {};

    window.addEventListener('keydown', (/** @type {KeyboardEvent} */ e) => {
      this.keys[e.code] = true;
      //console.log('Текущие клавиши:', this.keys);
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
    // идем по code и смотрим что там записано тру или фолс. если ничего то это фолс
    return keyCodes.some((code) => Boolean(this.keys[code]));
  }

}

export { input };
