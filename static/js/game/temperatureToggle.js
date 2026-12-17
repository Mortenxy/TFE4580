// temperatureToggle.js — the spring-temperature toggle.

import { gameState } from '../core/gameState.js';
import { setElementHidden } from '../core/utilityHelpers.js';
import { checkSensorReadingForAutoWin } from './questController.js';

const springTemperatureToggleButton = document.getElementById('springTemperatureToggleButton');
const springTemperatureToggleValue  = springTemperatureToggleButton.querySelector('.springTemperatureToggleValue');

const TEMPERATURE_LABELS = {
    cold: 'Kald',
    warm: 'Varm',
};

function renderTemperatureToggleContent() {
    const currentTemperatureSetting = gameState.springTemperatureSetting;
    springTemperatureToggleButton.dataset.temp = currentTemperatureSetting;
    springTemperatureToggleValue.textContent =
        TEMPERATURE_LABELS[currentTemperatureSetting] ?? '?';
}

export function showTemperatureToggleButton() {
    setElementHidden(springTemperatureToggleButton, false);
    springTemperatureToggleButton.disabled = false;
    renderTemperatureToggleContent();
}

export function hideTemperatureToggleButton() {
    setElementHidden(springTemperatureToggleButton, true);
    springTemperatureToggleButton.disabled = false;
}

export function disableTemperatureToggleButton() {
    springTemperatureToggleButton.disabled = true;
}

export function initializeTemperatureToggle() {
    renderTemperatureToggleContent();

    springTemperatureToggleButton.addEventListener('click', () => {
        if (springTemperatureToggleButton.disabled) return;
        gameState.springTemperatureSetting =
            gameState.springTemperatureSetting === 'cold' ? 'warm' : 'cold';
        renderTemperatureToggleContent();
        checkSensorReadingForAutoWin(false);
    });
}