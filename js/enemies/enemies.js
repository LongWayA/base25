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

/** @typedef {import('../maps/map.js').LevelMap} LevelMap */
/** @typedef {import('../player/player.js').Player} Player */

import { sound } from '../sound/sound.js';

/**
 * @typedef {Object} Enemy
 * @property {number} id
 * @property {number} x
 * @property {number} y
 * @property {number} health
 * @property {boolean} isDead
 * @property {number} speed
 * @property {number} shootCooldown   // таймер до следующего выстрела
 * @property {number} shootFlashTimer // таймер вспышки дула при выстреле
 * @property {number} hitFlashTimer   // таймер красной вспышки при получении урона
 */

const enemiesManager = {
    /** @type {Enemy[]} */
    list: [],

    /** @type {number} Таймер красной вспышки экрана при ранении игрока */
    playerDamageFlash: 0,

    iniM() {
        this.playerDamageFlash = 0;
        this.list = [
            { id: 1, x: 45.5, y: 43.5, health: 60, isDead: false, speed: 1.8, shootCooldown: 1.0, shootFlashTimer: 0, hitFlashTimer: 0 },
            { id: 2, x: 25.5, y: 5.5, health: 60, isDead: false, speed: 1.8, shootCooldown: 1.5, shootFlashTimer: 0, hitFlashTimer: 0 }
        ];
    },

    /**
     * Проверка прямой видимости между двумя точками
     * @param {LevelMap} levelMap
     * @param {number} x1
     * @param {number} y1
     * @param {number} x2
     * @param {number} y2
     * @returns {boolean}
     */
    hasLineOfSight(levelMap, x1, y1, x2, y2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const dist = Math.hypot(dx, dy);
        const steps = Math.max(1, Math.ceil(dist * 4));
        const stepX = dx / steps;
        const stepY = dy / steps;

        for (let i = 1; i < steps; i++) {
            const checkX = Math.floor(x1 + stepX * i);
            const checkY = Math.floor(y1 + stepY * i);
            const tile = levelMap.map[(checkY << levelMap.map_shift_in_tiles) | checkX];
            if (tile !== 0) return false;
        }
        return true;
    },

    /**
     * Обновление ИИ врагов
     * @param {LevelMap} levelMap
     * @param {Player} player
     * @param {number} dt
     */
    updateEnemies(levelMap, player, dt) {
        if (this.playerDamageFlash > 0) {
            this.playerDamageFlash = Math.max(0, this.playerDamageFlash - dt);
        }

        for (const enemy of this.list) {
            if (enemy.isDead) continue;

            if (enemy.hitFlashTimer > 0) enemy.hitFlashTimer -= dt;
            if (enemy.shootFlashTimer > 0) enemy.shootFlashTimer -= dt;
            if (enemy.shootCooldown > 0) enemy.shootCooldown -= dt;

            const dx = player.posX - enemy.x;
            const dy = player.posY - enemy.y;
            const dist = Math.hypot(dx, dy);

            if (dist < 14 && this.hasLineOfSight(levelMap, enemy.x, enemy.y, player.posX, player.posY)) {
                // 1. Погоня за игроком
                if (dist > 2.2) {
                    const moveX = enemy.x + (dx / dist) * enemy.speed * dt;
                    const moveY = enemy.y + (dy / dist) * enemy.speed * dt;

                    if (player.canWalk(levelMap, moveX, enemy.y)) enemy.x = moveX;
                    if (player.canWalk(levelMap, enemy.x, moveY)) enemy.y = moveY;
                }

                // 2. Выстрел врага из пистолета
                if (enemy.shootCooldown <= 0 && dist < 11) {
                    enemy.shootCooldown = 1.4;    // Интервал между выстрелами
                    enemy.shootFlashTimer = 0.25; // Включаем спрайт со вспышкой выстрела

                    sound.playEnemyShoot(dist);

                    const hitChance = Math.max(0.35, 1 - dist / 14);
                    if (Math.random() < hitChance) {
                        player.health = Math.max(0, player.health - 10);
                        this.playerDamageFlash = 0.2; // Красная вспышка экрана у игрока

                        sound.playPlayerHurt();
                    }
                }
            }
        }
    }
};

export { enemiesManager };
