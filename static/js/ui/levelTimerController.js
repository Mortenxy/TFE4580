// levelTimerController.js — the level countdown.

import { gameState } from '../core/gameState.js';
import { setElementHidden } from '../core/utilityHelpers.js';

const levelCountdownTimer     = document.getElementById('levelCountdownTimer');
const levelCountdownTimerFill = document.getElementById('levelCountdownTimerFill');
const levelCountdownTimerIcon = document.getElementById('levelCountdownTimerIcon');

const LEVEL_COUNTDOWN_DURATION_MS = 100_000;

let countdownAnimationFrameId = null;
let elapsedTimeMs             = 0;
let previousFrameTimestampMs  = null;
let lastRemainingTimeFraction = 1;

function renderCountdownProgress() {
    if (gameState.isPaused || gameState.isIntroDialogueActive) {
        previousFrameTimestampMs  = null;
        countdownAnimationFrameId = requestAnimationFrame(renderCountdownProgress);
        return;
    }

    const currentTimestampMs = performance.now();
    if (previousFrameTimestampMs !== null) {
        elapsedTimeMs += currentTimestampMs - previousFrameTimestampMs;
    }
    previousFrameTimestampMs = currentTimestampMs;

    const remainingFraction = Math.max(
        0,
        1 - elapsedTimeMs / LEVEL_COUNTDOWN_DURATION_MS,
    );

    lastRemainingTimeFraction           = remainingFraction;
    levelCountdownTimerFill.style.width = `${remainingFraction * 100}%`;

    if (remainingFraction > 0) {
        countdownAnimationFrameId = requestAnimationFrame(renderCountdownProgress);
    } else {
        countdownAnimationFrameId = null;
    }
}

export function getRemainingLevelTimeFraction() {
    return lastRemainingTimeFraction;
}

export function setLevelTimerIcon(iconSourcePath) {
    if (!iconSourcePath) return;
    levelCountdownTimerIcon.src = iconSourcePath;
}

export function startLevelCountdownTimer() {
    if (countdownAnimationFrameId !== null) {
        cancelAnimationFrame(countdownAnimationFrameId);
    }

    elapsedTimeMs             = 0;
    previousFrameTimestampMs  = null;
    lastRemainingTimeFraction = 1;

    setElementHidden(levelCountdownTimer, false);
    levelCountdownTimerFill.style.width = '100%';

    countdownAnimationFrameId = requestAnimationFrame(renderCountdownProgress);
}

export function stopLevelCountdownTimer() {
    if (countdownAnimationFrameId !== null) {
        cancelAnimationFrame(countdownAnimationFrameId);
    }

    countdownAnimationFrameId = null;
    previousFrameTimestampMs  = null;

    setElementHidden(levelCountdownTimer, true);
    levelCountdownTimerFill.style.width = '100%';
}