// pauseController.js — the pause toggle.

import { gameState } from '../core/gameState.js';
import { birdSpriteAnimator } from '../core/birdSpriteController.js';

const pauseToggleButton = document.getElementById('pauseToggleButton');

export function setGamePausedState(shouldBePaused) {
    if (gameState.isPauseLocked)         return;
    if (gameState.isIntroDialogueActive) return;
    if (gameState.isPaused === shouldBePaused) return;

    gameState.isPaused = shouldBePaused;

    document.body.classList.toggle('isPaused', shouldBePaused);
    pauseToggleButton.classList.toggle('isPaused', shouldBePaused);

    if (shouldBePaused) {
        birdSpriteAnimator?.pauseAnimationPlayback();
    } else {
        birdSpriteAnimator?.resumeAnimationPlayback();
    }
}

export function setPauseButtonAvailable(isAvailable) {
    if (isAvailable && gameState.isPauseLocked) return;
    pauseToggleButton.disabled = !isAvailable;
}

export function enterWinPauseState() {
    gameState.isPaused      = true;
    gameState.isPauseLocked = true;

    document.body.classList.add('isPaused');
    pauseToggleButton.classList.add('isPaused');
    pauseToggleButton.disabled = true;
}

export function exitWinPauseState() {
    if (!gameState.isPauseLocked) return;

    gameState.isPauseLocked = false;
    pauseToggleButton.disabled = false;

    setGamePausedState(false);
}

export function initializePauseController() {
    pauseToggleButton.classList.remove('isPaused');
    pauseToggleButton.disabled = false;
    document.body.classList.remove('isPaused');

    pauseToggleButton.addEventListener('click', () => {
        setGamePausedState(!gameState.isPaused);
    });
}