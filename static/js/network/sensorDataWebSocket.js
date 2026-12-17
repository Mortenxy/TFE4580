// sensorDataWebSocket.js — the websocket connection.

import { gameState } from '../core/gameState.js';
import {
    updateConnectionStatusIndicator,
    resetMeasurementReadoutsToPlaceholder,
} from '../ui/connectionStatusPanel.js';
import {
    applyToEachMatchingElement,
    setTextContentForEachMatching,
} from '../core/utilityHelpers.js';
import {
    PACKET_INTERVAL_EMA_WEIGHT,
    MAX_PACKET_INTERVAL_SECONDS,
    INTENSITY_AXIS_MAX_COUNTS,
    WAVELENGTHS_NANOMETERS,
    WAVELENGTH_AXIS_MIN_NANOMETERS,
    WAVELENGTH_AXIS_MAX_NANOMETERS,
} from '../config/spectrumGraphConfig.js';
import { checkSensorReadingForAutoWin } from '../game/questController.js';

let activeSensorSocket = null;

function wavelengthNmForSampleIndex(sampleIndex, sampleCount) {
    if (sampleCount === WAVELENGTHS_NANOMETERS.length) {
        return WAVELENGTHS_NANOMETERS[sampleIndex];
    }
    const lastSampleIndex = sampleCount - 1;
    if (lastSampleIndex <= 0) return WAVELENGTH_AXIS_MIN_NANOMETERS;
    return WAVELENGTH_AXIS_MIN_NANOMETERS
        + (sampleIndex / lastSampleIndex)
        * (WAVELENGTH_AXIS_MAX_NANOMETERS - WAVELENGTH_AXIS_MIN_NANOMETERS);
}

export function connectToSensorDataStream() {
    const webSocketProtocol =
        window.location.protocol === 'https:' ? 'wss://' : 'ws://';
    const socketUrl = webSocketProtocol + window.location.host + '/ws';

    activeSensorSocket = new WebSocket(socketUrl);

    activeSensorSocket.onopen = () => {
        gameState.isWebSocketConnected = true;
        updateConnectionStatusIndicator();
    };

    activeSensorSocket.onmessage = (messageEvent) => {
        const payload = JSON.parse(messageEvent.data);

        if (payload.status) {
            gameState.isSensorTransmitting = (payload.status === 'connected');
            updateConnectionStatusIndicator();
            if (!gameState.isSensorTransmitting) resetMeasurementReadoutsToPlaceholder();
            return;
        }

        if (!payload.intensityList || payload.intensityList.length === 0) return;

        if (gameState.isPaused || gameState.isIntroDialogueActive) {
            gameState.lastPacketTimestampSeconds = performance.now() / 1000;
            return;
        }

        gameState.hasReceivedActiveSensorReading = true;

        const currentTimestampSeconds = performance.now() / 1000;
        if (gameState.lastPacketTimestampSeconds > 0) {
            const rawIntervalSeconds =
                currentTimestampSeconds - gameState.lastPacketTimestampSeconds;
            const clampedIntervalSeconds =
                Math.min(rawIntervalSeconds, MAX_PACKET_INTERVAL_SECONDS);

            gameState.smoothedPacketIntervalSeconds =
                (gameState.smoothedPacketIntervalSeconds === null)
                    ? clampedIntervalSeconds
                    : gameState.smoothedPacketIntervalSeconds
                        * (1 - PACKET_INTERVAL_EMA_WEIGHT)
                      + clampedIntervalSeconds
                        * PACKET_INTERVAL_EMA_WEIGHT;
        }
        gameState.lastPacketTimestampSeconds = currentTimestampSeconds;

        gameState.rawIntensityCounts = payload.intensityList;

        if (!gameState.animatedIntensityCounts ||
            gameState.animatedIntensityCounts.length !==
                gameState.rawIntensityCounts.length) {
            gameState.animatedIntensityCounts = gameState.rawIntensityCounts.slice();
        }

        const maximumIntensityCount = Math.max(...gameState.rawIntensityCounts);
        const peakValueIndex        = gameState.rawIntensityCounts.indexOf(maximumIntensityCount);
        const peakWavelengthNm      = wavelengthNmForSampleIndex(
            peakValueIndex,
            gameState.rawIntensityCounts.length,
        );

        setTextContentForEachMatching(
            '.peakWavelengthValue',
            `${parseFloat(peakWavelengthNm).toFixed(1)} nm`,
        );

        const intensityPercent =
            (maximumIntensityCount / INTENSITY_AXIS_MAX_COUNTS) * 100;
        setTextContentForEachMatching(
            '.peakIntensityValue',
            `${intensityPercent.toFixed(1)} %`,
        );

        let colorName = '';

        if (Array.isArray(payload.rgb) && payload.rgb.length === 3) {
            const redChannel   = Math.round(payload.rgb[0]);
            const greenChannel = Math.round(payload.rgb[1]);
            const blueChannel  = Math.round(payload.rgb[2]);

            gameState.mostRecentRgbValues = [redChannel, greenChannel, blueChannel];

            applyToEachMatchingElement('.lightbulbPanel',
                element => element.style.setProperty(
                    '--lightbulb-glow-color-rgb',
                    `${redChannel}, ${greenChannel}, ${blueChannel}`,
                ));
            applyToEachMatchingElement('.rgbColorSwatch',
                element => element.style.backgroundColor =
                    `rgb(${redChannel}, ${greenChannel}, ${blueChannel})`);

            colorName = payload.colorName;
            gameState.mostRecentColorName = colorName;

            checkSensorReadingForAutoWin();
        }

        setTextContentForEachMatching('#sensorTutorialScreen .colorName', colorName);
    };

    activeSensorSocket.onclose = () => {
        gameState.isWebSocketConnected = false;
        gameState.isSensorTransmitting = false;
        updateConnectionStatusIndicator();
        resetMeasurementReadoutsToPlaceholder();

        gameState.lastPacketTimestampSeconds    = 0;
        gameState.smoothedPacketIntervalSeconds = null;

        setTimeout(connectToSensorDataStream, 2000);
    };

    activeSensorSocket.onerror = (errorEvent) =>
        console.error('WebSocket error:', errorEvent);
}