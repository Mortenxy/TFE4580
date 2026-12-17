// connectionStatusPanel.js — the connection indicator.

import { gameState } from '../core/gameState.js';
import {
    applyToEachMatchingElement,
    setTextContentForEachMatching,
} from '../core/utilityHelpers.js';

const connectionStatusIndicatorLed  = document.getElementById('connectionStatusIndicatorLed');

export function updateConnectionStatusIndicator() {
    const isFullyOnline = gameState.isWebSocketConnected && gameState.isSensorTransmitting;
    connectionStatusIndicatorLed.classList.toggle('isConnected', isFullyOnline);
}

export function resetMeasurementReadoutsToPlaceholder() {
    setTextContentForEachMatching('.peakWavelengthValue', '\u2013 nm');
    setTextContentForEachMatching('.peakIntensityValue', '\u2013');
    setTextContentForEachMatching('.colorName', '\u2013');

    applyToEachMatchingElement('.rgbColorSwatch',
        element => element.style.backgroundColor = '#000');
    applyToEachMatchingElement('.lightbulbPanel',
        element => element.style.setProperty('--lightbulb-glow-color-rgb', '0, 0, 0'));
}