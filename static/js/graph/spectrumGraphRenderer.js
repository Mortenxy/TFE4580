// spectrumGraphRenderer.js — renders the spectrum onto the canvas.

import { gameState } from '../core/gameState.js';
import { viewportScaleUnitInPixels } from '../core/utilityHelpers.js';
import { hexColorToRgbTriplet } from '../core/colorConversion.js';
import {
    WAVELENGTH_AXIS_MIN_NANOMETERS,
    WAVELENGTH_AXIS_MAX_NANOMETERS,
    INTENSITY_AXIS_MIN_COUNTS,
    INTENSITY_AXIS_MAX_COUNTS,
    WAVELENGTH_AXIS_TICK_COUNT,
    INTENSITY_AXIS_TICK_COUNT,
    SMOOTHING_TAU_DIVISOR,
    DEFAULT_SMOOTHING_TAU_SECONDS,
    WAVELENGTHS_NANOMETERS,
    SPECTRUM_COLOR_STOPS,
    CANVAS_LEFT_PADDING_VMIN,
    CANVAS_RIGHT_PADDING_VMIN,
    CANVAS_TOP_PADDING_VMIN,
    CANVAS_BOTTOM_PADDING_VMIN,
} from '../config/spectrumGraphConfig.js';

let activeCanvas          = null;
let canvasContext         = null;
let lastRenderTimestampMs = 0;

let peakMarkerColorHex     = '#00fff2';
let peakMarkerGlowCssColor = 'rgba(0, 255, 242, 0.9)';

export function setPeakMarkerColor(hexColor) {
    if (typeof hexColor !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(hexColor)) return;
    peakMarkerColorHex     = hexColor;
    peakMarkerGlowCssColor = `rgba(${hexColorToRgbTriplet(hexColor)}, 0.9)`;
}

export function selectCanvasForRendering(newCanvas) {
    activeCanvas          = newCanvas;
    canvasContext         = activeCanvas.getContext('2d');
    activeCanvas.width    = activeCanvas.clientWidth;
    activeCanvas.height   = activeCanvas.clientHeight;
    lastRenderTimestampMs = 0;
}

function createSpectrumColorGradient(context, leftPaddingPixels, plotWidthPixels) {
    const gradient = context.createLinearGradient(
        leftPaddingPixels, 0,
        leftPaddingPixels + plotWidthPixels, 0,
    );
    const wavelengthRange =
        WAVELENGTH_AXIS_MAX_NANOMETERS - WAVELENGTH_AXIS_MIN_NANOMETERS;

    for (const colorStop of SPECTRUM_COLOR_STOPS) {
        const normalizedPosition =
            (colorStop.wavelengthNanometers - WAVELENGTH_AXIS_MIN_NANOMETERS)
            / wavelengthRange;
        gradient.addColorStop(
            Math.max(0, Math.min(1, normalizedPosition)),
            colorStop.cssColor,
        );
    }
    return gradient;
}

export function renderSpectrumGraph(currentTimestampMs) {
    if (!activeCanvas || !canvasContext) return;

    if (activeCanvas.width  !== activeCanvas.clientWidth ||
        activeCanvas.height !== activeCanvas.clientHeight) {
        activeCanvas.width  = activeCanvas.clientWidth;
        activeCanvas.height = activeCanvas.clientHeight;
    }

    const deltaSeconds = lastRenderTimestampMs
        ? (currentTimestampMs - lastRenderTimestampMs) / 1000
        : 0.016;
    lastRenderTimestampMs = currentTimestampMs;

    const smoothingTauSeconds =
        (gameState.smoothedPacketIntervalSeconds !== null &&
         gameState.smoothedPacketIntervalSeconds > 0)
            ? gameState.smoothedPacketIntervalSeconds / SMOOTHING_TAU_DIVISOR
            : DEFAULT_SMOOTHING_TAU_SECONDS;

    if (gameState.animatedIntensityCounts && gameState.rawIntensityCounts &&
        gameState.animatedIntensityCounts.length === gameState.rawIntensityCounts.length) {
        const lerpAlpha = smoothingTauSeconds > 0
            ? 1 - Math.exp(-deltaSeconds / smoothingTauSeconds)
            : 1;
        for (let index = 0; index < gameState.animatedIntensityCounts.length; index++) {
            gameState.animatedIntensityCounts[index] +=
                (gameState.rawIntensityCounts[index]
                    - gameState.animatedIntensityCounts[index]) * lerpAlpha;
        }
    }

    const viewportUnitPixels = viewportScaleUnitInPixels();
    const leftPaddingPixels   = CANVAS_LEFT_PADDING_VMIN   * viewportUnitPixels;
    const rightPaddingPixels  = CANVAS_RIGHT_PADDING_VMIN  * viewportUnitPixels;
    const topPaddingPixels    = CANVAS_TOP_PADDING_VMIN    * viewportUnitPixels;
    const bottomPaddingPixels = CANVAS_BOTTOM_PADDING_VMIN * viewportUnitPixels;

    const plotWidthPixels  = activeCanvas.width  - leftPaddingPixels - rightPaddingPixels;
    const plotHeightPixels = activeCanvas.height - topPaddingPixels  - bottomPaddingPixels;

    canvasContext.clearRect(0, 0, activeCanvas.width, activeCanvas.height);
    if (plotWidthPixels <= 0 || plotHeightPixels <= 0) return;

    const wavelengthToPixelX = (wavelengthNm) =>
        leftPaddingPixels
        + ((wavelengthNm - WAVELENGTH_AXIS_MIN_NANOMETERS)
            / (WAVELENGTH_AXIS_MAX_NANOMETERS - WAVELENGTH_AXIS_MIN_NANOMETERS))
        * plotWidthPixels;

    const intensityToPixelY = (intensityCount) =>
        topPaddingPixels + plotHeightPixels
        - ((intensityCount - INTENSITY_AXIS_MIN_COUNTS)
            / (INTENSITY_AXIS_MAX_COUNTS - INTENSITY_AXIS_MIN_COUNTS))
        * plotHeightPixels;

    const axisLabelFontPixels = 1.2 * viewportUnitPixels;
    const axisTitleFontPixels = 1.2 * viewportUnitPixels;

    canvasContext.font = `${axisLabelFontPixels}px "Courier New", monospace`;

    canvasContext.strokeStyle  = '#22222b';
    canvasContext.lineWidth    = 1;
    canvasContext.fillStyle    = '#8a8a99';
    canvasContext.textAlign    = 'right';
    canvasContext.textBaseline = 'middle';
    for (let tickIndex = 0; tickIndex <= INTENSITY_AXIS_TICK_COUNT; tickIndex++) {
        const intensityValue =
            INTENSITY_AXIS_MIN_COUNTS
            + (tickIndex / INTENSITY_AXIS_TICK_COUNT)
            * (INTENSITY_AXIS_MAX_COUNTS - INTENSITY_AXIS_MIN_COUNTS);
        const pixelY = intensityToPixelY(intensityValue);

        canvasContext.beginPath();
        canvasContext.moveTo(leftPaddingPixels, pixelY);
        canvasContext.lineTo(leftPaddingPixels + plotWidthPixels, pixelY);
        canvasContext.stroke();

        const intensityPercent =
            (intensityValue / INTENSITY_AXIS_MAX_COUNTS) * 100;
        canvasContext.fillText(
            `${intensityPercent.toFixed(0)} %`,
            leftPaddingPixels - 0.9 * viewportUnitPixels,
            pixelY,
        );
    }

    canvasContext.textAlign    = 'center';
    canvasContext.textBaseline = 'top';
    for (let tickIndex = 0; tickIndex <= WAVELENGTH_AXIS_TICK_COUNT; tickIndex++) {
        const wavelengthValue =
            WAVELENGTH_AXIS_MIN_NANOMETERS
            + (tickIndex / WAVELENGTH_AXIS_TICK_COUNT)
            * (WAVELENGTH_AXIS_MAX_NANOMETERS - WAVELENGTH_AXIS_MIN_NANOMETERS);
        const pixelX = wavelengthToPixelX(wavelengthValue);

        canvasContext.beginPath();
        canvasContext.moveTo(pixelX, topPaddingPixels);
        canvasContext.lineTo(pixelX, topPaddingPixels + plotHeightPixels);
        canvasContext.stroke();
        canvasContext.fillText(
            wavelengthValue.toFixed(0),
            pixelX,
            topPaddingPixels + plotHeightPixels + 0.9 * viewportUnitPixels,
        );
    }

    canvasContext.strokeStyle = '#666677';
    canvasContext.lineWidth   = Math.max(1, 0.2 * viewportUnitPixels);
    canvasContext.beginPath();
    canvasContext.moveTo(leftPaddingPixels, topPaddingPixels);
    canvasContext.lineTo(leftPaddingPixels, topPaddingPixels + plotHeightPixels);
    canvasContext.lineTo(leftPaddingPixels + plotWidthPixels, topPaddingPixels + plotHeightPixels);
    canvasContext.stroke();

    canvasContext.fillStyle    = '#b0b0c0';
    canvasContext.font         = `bold ${axisTitleFontPixels}px "Courier New", monospace`;
    canvasContext.textAlign    = 'center';
    canvasContext.textBaseline = 'bottom';
    canvasContext.fillText(
        'Bølgelengde (nm)',
        leftPaddingPixels + plotWidthPixels / 2,
        activeCanvas.height - 0.45 * viewportUnitPixels,
    );

    canvasContext.save();
    canvasContext.translate(1.5 * viewportUnitPixels,
                            topPaddingPixels + plotHeightPixels / 2);
    canvasContext.rotate(-Math.PI / 2);
    canvasContext.textAlign    = 'center';
    canvasContext.textBaseline = 'middle';
    canvasContext.fillText('Intensitet (%)', 0, 0);
    canvasContext.restore();

    if (activeCanvas.id === 'birdQuestSpectrumGraphCanvas' &&
        gameState.isIntroDialogueActive) {
        return;
    }

    if (!gameState.animatedIntensityCounts ||
        gameState.animatedIntensityCounts.length === 0) {
        return;
    }

    canvasContext.save();
    canvasContext.beginPath();
    canvasContext.rect(leftPaddingPixels, topPaddingPixels,
                       plotWidthPixels, plotHeightPixels);
    canvasContext.clip();

    canvasContext.shadowColor = 'rgba(255,255,255,0.35)';
    canvasContext.shadowBlur  = 0.55 * viewportUnitPixels;

    canvasContext.beginPath();
    canvasContext.lineWidth   = Math.max(1, 0.23 * viewportUnitPixels);
    canvasContext.lineJoin    = 'round';
    canvasContext.lineCap     = 'round';
    canvasContext.strokeStyle = createSpectrumColorGradient(
        canvasContext, leftPaddingPixels, plotWidthPixels,
    );

    const intensitySampleCount = gameState.animatedIntensityCounts.length;
    const isIntensitySampleCountMatching =
        WAVELENGTHS_NANOMETERS.length === intensitySampleCount;
    const lastDataIndex = intensitySampleCount - 1;

    for (let index = 0; index < intensitySampleCount; index++) {
        const wavelengthValue = isIntensitySampleCountMatching
            ? WAVELENGTHS_NANOMETERS[index]
            : WAVELENGTH_AXIS_MIN_NANOMETERS
                + (lastDataIndex === 0
                    ? 0
                    : (index / lastDataIndex)
                        * (WAVELENGTH_AXIS_MAX_NANOMETERS - WAVELENGTH_AXIS_MIN_NANOMETERS));
        const pixelX = wavelengthToPixelX(wavelengthValue);
        const pixelY = intensityToPixelY(gameState.animatedIntensityCounts[index]);
        if (index === 0) canvasContext.moveTo(pixelX, pixelY);
        else             canvasContext.lineTo(pixelX, pixelY);
    }
    canvasContext.stroke();
    canvasContext.restore();

    if (activeCanvas.id === 'sensorTutorialSpectrumGraphCanvas' &&
        gameState.animatedIntensityCounts &&
        gameState.animatedIntensityCounts.length > 0) {
        let peakValue      = gameState.animatedIntensityCounts[0];
        let peakValueIndex = 0;
        for (let index = 1; index < gameState.animatedIntensityCounts.length; index++) {
            if (gameState.animatedIntensityCounts[index] > peakValue) {
                peakValue      = gameState.animatedIntensityCounts[index];
                peakValueIndex = index;
            }
        }

        if (peakValue > 200) {
            const peakWavelengthValue =
                WAVELENGTHS_NANOMETERS[
                    Math.min(peakValueIndex, WAVELENGTHS_NANOMETERS.length - 1)
                ];
            const markerPixelX        = wavelengthToPixelX(peakWavelengthValue);
            const markerPixelY        = intensityToPixelY(peakValue);
            const markerRadiusPixels  = 0.5 * viewportUnitPixels;

            canvasContext.save();
            canvasContext.shadowColor = peakMarkerGlowCssColor;
            canvasContext.shadowBlur  = 0.9 * viewportUnitPixels;
            canvasContext.beginPath();
            canvasContext.arc(markerPixelX, markerPixelY, markerRadiusPixels, 0, Math.PI * 2);
            canvasContext.fillStyle = peakMarkerColorHex;
            canvasContext.fill();
            canvasContext.restore();

            canvasContext.beginPath();
            canvasContext.arc(markerPixelX, markerPixelY, markerRadiusPixels, 0, Math.PI * 2);
            canvasContext.strokeStyle = '#ffffff';
            canvasContext.lineWidth   = Math.max(1, 0.12 * viewportUnitPixels);
            canvasContext.stroke();
        }
    }
}

export function runSpectrumGraphRenderLoop(currentTimestampMs) {
    renderSpectrumGraph(currentTimestampMs);
    requestAnimationFrame(runSpectrumGraphRenderLoop);
}