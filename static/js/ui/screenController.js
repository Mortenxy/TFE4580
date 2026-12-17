// screenController.js — screen transitions.

import { selectCanvasForRendering, runSpectrumGraphRenderLoop } from '../graph/spectrumGraphRenderer.js';
import { setElementHidden } from '../core/utilityHelpers.js';
import { setGamePausedState } from './pauseController.js';
import { stopLevelCountdownTimer } from './levelTimerController.js';

const startScreen             = document.getElementById('startScreen');
const birdhouseMenuScreen     = document.getElementById('birdhouseMenuScreen');
const sensorTutorialScreen    = document.getElementById('sensorTutorialScreen');
const birdQuestScreen         = document.getElementById('birdQuestScreen');

const sensorTutorialSpectrumGraphCanvas = document.getElementById('sensorTutorialSpectrumGraphCanvas');
const birdQuestSpectrumGraphCanvas      = document.getElementById('birdQuestSpectrumGraphCanvas');

const sensorTutorialLightbulbPanel = document.getElementById('sensorTutorialLightbulbPanel');
const birdQuestLightbulbPanel      = document.getElementById('birdQuestLightbulbPanel');

const pauseToggleButton = document.getElementById('pauseToggleButton');

const startScreenBeginButton            = document.getElementById('startScreenBeginButton');
const birdhouseMenuSensorTutorialButton = document.getElementById('birdhouseMenuSensorTutorialButton');
const sensorTutorialCompleteButton      = document.getElementById('sensorTutorialCompleteButton');

const ALL_SCREEN_ELEMENTS = [
    startScreen,
    birdhouseMenuScreen,
    sensorTutorialScreen,
    birdQuestScreen,
];

function showOnlyScreen(screenToShow) {
    for (const screen of ALL_SCREEN_ELEMENTS) {
        setElementHidden(screen, screen !== screenToShow);
    }
}

export function transitionToBirdhouseMenuScreen() {
    showOnlyScreen(birdhouseMenuScreen);
    setElementHidden(pauseToggleButton, true);
    stopLevelCountdownTimer();
    setGamePausedState(false);
}

export function transitionToSensorTutorialScreen() {
    showOnlyScreen(sensorTutorialScreen);
    setElementHidden(pauseToggleButton, false);

    selectCanvasForRendering(sensorTutorialSpectrumGraphCanvas);

    sensorTutorialLightbulbPanel.classList.remove('shouldPlayDropAnimation');
    sensorTutorialLightbulbPanel.classList.add('shouldResetLightbulbAnimation');
    void sensorTutorialLightbulbPanel.offsetWidth;
    sensorTutorialLightbulbPanel.classList.remove('shouldResetLightbulbAnimation');
    sensorTutorialLightbulbPanel.classList.add('shouldPlayDropAnimation');
}

export function transitionToBirdQuestScreen() {
    showOnlyScreen(birdQuestScreen);
    setElementHidden(pauseToggleButton, false);

    selectCanvasForRendering(birdQuestSpectrumGraphCanvas);

    birdQuestScreen.classList.add('isSuppressingLayoutTransitions');
    birdQuestScreen.classList.add('isUsingNarrowLayout');

    birdQuestLightbulbPanel.classList.remove('isShowingLandedBird');
    birdQuestLightbulbPanel.classList.add('isLightbulbInBirdQuestPosition');

    void birdQuestScreen.offsetWidth;
}

export function initializeScreenController() {
    runSpectrumGraphRenderLoop();

    startScreenBeginButton.addEventListener(
        'click',
        transitionToBirdhouseMenuScreen,
    );
    birdhouseMenuSensorTutorialButton.addEventListener(
        'click',
        transitionToSensorTutorialScreen,
    );
    sensorTutorialCompleteButton.addEventListener('click', () => {
        setGamePausedState(false);
        transitionToBirdhouseMenuScreen();
    });
}