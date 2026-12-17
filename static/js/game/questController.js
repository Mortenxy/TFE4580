// questController.js — the quest system.

import { gameState } from '../core/gameState.js';
import {
    birdSpriteAnimator,
    switchBirdAnimationClip,
    pointBirdAnimatorAtImageElement,
    replaceBirdImageElement,
} from '../core/birdSpriteController.js';
import { setElementHidden } from '../core/utilityHelpers.js';
import { BIRD_ANIMATION_CLIPS } from '../config/birdAnimationConfig.js';
import {
    showTemperatureToggleButton,
    hideTemperatureToggleButton,
    disableTemperatureToggleButton,
} from './temperatureToggle.js';
import {
    initializeQuizController,
    beginQuizWithData,
    updateQuizScoreDisplay,
} from './quizController.js';
import { QUEST_DEFINITIONS } from './questDefinitions.js';
import {
    substituteColorPlaceholdersInHint,
    compareColorWavelengthDirection,
    UNIQUE_READINGS_REQUIRED_PER_HINT_TIER,
} from './hintMessageMaker.js';
import {
    startLevelCountdownTimer,
    setLevelTimerIcon,
    getRemainingLevelTimeFraction,
} from '../ui/levelTimerController.js';
import {
    enterWinPauseState,
    exitWinPauseState,
    setPauseButtonAvailable,
} from '../ui/pauseController.js';
import {
    transitionToBirdhouseMenuScreen,
    transitionToBirdQuestScreen,
} from '../ui/screenController.js';
import { resetMeasurementReadoutsToPlaceholder } from '../ui/connectionStatusPanel.js';

const birdSprite                        = document.getElementById('birdSprite');
const birdDialogueBubble                = document.getElementById('birdDialogueBubble');
const birdDialogueBubbleText            = document.getElementById('birdDialogueBubbleText');
const birdDialogueBubbleAdvanceButton   = document.getElementById('birdDialogueBubbleAdvanceButton');

const birdQuestInformationPanelShowButton    = document.getElementById('birdQuestInformationPanelShowButton');
const birdQuestInformationPanelAdvanceButton = document.getElementById('birdQuestInformationPanelAdvanceButton');

const birdQuestInstructionPanelTitle = document.getElementById('birdQuestInstructionPanelTitle');
const birdQuestInstructionPanelBody  = document.getElementById('birdQuestInstructionPanelBody');

const birdQuestScreen                = document.getElementById('birdQuestScreen');
const birdQuestLightbulbPanel        = document.getElementById('birdQuestLightbulbPanel');
const birdQuestInformationPanelTitle = document.getElementById('birdQuestInformationPanelTitle');
const birdQuestInformationPanelBody  = document.getElementById('birdQuestInformationPanelBody');

const currentScoreValue = document.getElementById('currentScoreValue');

const birdhouseMenuVictoryMessage    = document.getElementById('birdhouseMenuVictoryMessage');
const birdhouseMenuTotalScoreValue   = document.getElementById('birdhouseMenuTotalScoreValue');
const birdhouseMenuBirdListContainer = document.getElementById('birdhouseMenuBirdListContainer');

const QUEST_PHASE_INTRO   = 'intro';
const QUEST_PHASE_CHECK   = 'check';
const QUEST_PHASE_CORRECT = 'correct';
const QUEST_PHASE_WON     = 'won';

let questPhase               = QUEST_PHASE_INTRO;
let currentDialogueLineIndex = 0;
let currentQuestIndex        = 0;
let isTransitionInProgress   = false;
let isInformationPanelShowing = false;
let isQuizPanelShowing       = false;

let consecutiveMatchingReadingCount = 0;

const bestScorePerQuest    = QUEST_DEFINITIONS.map(() => 0);
let   currentQuestRunScore = 0;
const questCompletionFlags = QUEST_DEFINITIONS.map(() => false);

let hintTrackingState = null;

function refreshScoreDisplays() {
    let totalScore = 0;
    for (let questIdx = 0; questIdx < bestScorePerQuest.length; questIdx++) {
        if (questIdx === currentQuestIndex &&
            !birdQuestScreen.classList.contains('isHidden')) {
            totalScore += Math.max(bestScorePerQuest[questIdx], currentQuestRunScore);
        } else {
            totalScore += bestScorePerQuest[questIdx];
        }
    }
    gameState.totalAccumulatedScore = totalScore;

    currentScoreValue.textContent            = totalScore;
    birdhouseMenuTotalScoreValue.textContent = totalScore;
    updateQuizScoreDisplay(totalScore);
}

function saveCurrentQuestRunScore() {
    bestScorePerQuest[currentQuestIndex] =
        Math.max(bestScorePerQuest[currentQuestIndex], currentQuestRunScore);
    currentQuestRunScore = 0;
    refreshScoreDisplays();
}

function haveAllQuestsBeenCompleted() {
    return bestScorePerQuest.every((questScore) => questScore >= 100);
}

function resetHintTrackingState() {
    hintTrackingState = {
        uniqueReadingsSeenInTier: new Set(),
        currentHintTier:          1,
        lastEvaluatedColorName:   null,
        lastEvaluatedTemperature: null,
        isWaitingForStateChange:  false,
    };
}

function getCurrentQuestDefinition() {
    return QUEST_DEFINITIONS[currentQuestIndex];
}

function showDialogueBubble(bubbleText, isDialogueVariant = false) {
    birdDialogueBubbleText.textContent = bubbleText;
    birdDialogueBubble.classList.toggle('isDialogueVariant', isDialogueVariant);
    birdDialogueBubble.classList.add('isVisible');
}

function setDialogueBubbleButtonLabel(buttonLabel) {
    birdDialogueBubbleAdvanceButton.textContent = buttonLabel;
}

function hideDialogueBubble() {
    birdDialogueBubble.classList.remove('isVisible');
}

function playBirdShakeEffect() {
    birdSprite.classList.remove('isShaking');
    void birdSprite.offsetWidth;
    birdSprite.classList.add('isShaking');
}

function applyCurrentQuestInstructionPanel() {
    const questDefinition = getCurrentQuestDefinition();

    if (questDefinition.instructionPanel) {
        birdQuestInstructionPanelTitle.textContent = questDefinition.instructionPanel.title;
        birdQuestInstructionPanelBody.textContent  = questDefinition.instructionPanel.body;
    }

    if (questDefinition.menuIconPath) {
        setLevelTimerIcon(questDefinition.menuIconPath);
    }

    if (questDefinition.requiredSpringTemperature) {
        gameState.springTemperatureSetting = 'warm';
        showTemperatureToggleButton();
    } else {
        hideTemperatureToggleButton();
    }
}

function playBirdSpawnAnimationClip() {
    const questDefinition = getCurrentQuestDefinition();
    if (!questDefinition.spawnAnimationKey) return;

    switchBirdAnimationClip(questDefinition.spawnAnimationKey);
    birdSpriteAnimator?.startAnimationPlayback();

    const spawnClipDefinition = BIRD_ANIMATION_CLIPS[questDefinition.spawnAnimationKey];
    if (!spawnClipDefinition) return;

    const spawnDurationMs =
        spawnClipDefinition.framePaths.length * spawnClipDefinition.frameIntervalMs;
    const spawnTargetIndex = currentQuestIndex;

    setTimeout(() => {
        if (currentQuestIndex !== spawnTargetIndex) return;
        if (birdQuestScreen.classList.contains('isHidden')) return;
        if (questPhase === QUEST_PHASE_CORRECT || questPhase === QUEST_PHASE_WON) return;

        switchBirdAnimationClip(questDefinition.idleAnimationKey);
        if (!gameState.isIntroDialogueActive) {
            birdSpriteAnimator?.startAnimationPlayback();
        }
    }, spawnDurationMs);
}

function determineHintSituationType(questDefinition, colorName) {
    if (!questDefinition.requiredSpringTemperature) return 'default';

    const isColorCorrect = (colorName === questDefinition.targetColorName);
    const isTemperatureCorrect =
        (gameState.springTemperatureSetting === questDefinition.requiredSpringTemperature);

    if (isTemperatureCorrect && !isColorCorrect)  return 'rightTemperatureWrongLight';
    if (!isTemperatureCorrect && !isColorCorrect) return 'wrongTemperatureWrongLight';
    if (!isTemperatureCorrect && isColorCorrect)  return 'wrongTemperatureRightLight';
    return 'win';
}

function composeHintMessage(questDefinition, colorName) {
    const hintSituation = determineHintSituationType(questDefinition, colorName);
    const hintTemplatesForSituation =
        questDefinition.hintTemplates[hintSituation]
        || questDefinition.hintTemplates.default;

    if (hintTrackingState.currentHintTier === 1) {
        return substituteColorPlaceholdersInHint(hintTemplatesForSituation.tier1, colorName);
    }

    if (hintTrackingState.currentHintTier === 2) {
        if (typeof hintTemplatesForSituation.tier2 === 'string') {
            return substituteColorPlaceholdersInHint(hintTemplatesForSituation.tier2, colorName);
        }
        const direction = compareColorWavelengthDirection(
            questDefinition.targetColorName, colorName,
        );
        const template =
            direction === 'longer'
                ? hintTemplatesForSituation.tier2.longer
                : hintTemplatesForSituation.tier2.shorter;
        return substituteColorPlaceholdersInHint(template, colorName);
    }

    if (hintTrackingState.currentHintTier === 3) {
        return hintTemplatesForSituation.tier3;
    }

    return hintTemplatesForSituation.tier4 || hintTemplatesForSituation.tier3;
}

function buildReadingStateUniquenessKey(questDefinition, colorName) {
    return questDefinition.requiredSpringTemperature
        ? `${colorName}@${gameState.springTemperatureSetting}`
        : colorName;
}

function registerReadingAndAdvanceHintTier(questDefinition, colorName) {
    const readingKey = buildReadingStateUniquenessKey(questDefinition, colorName);

    hintTrackingState.uniqueReadingsSeenInTier.add(readingKey);

    while (hintTrackingState.currentHintTier < 4) {
        const requiredUniqueReadings =
            UNIQUE_READINGS_REQUIRED_PER_HINT_TIER[hintTrackingState.currentHintTier - 1];
        if (hintTrackingState.uniqueReadingsSeenInTier.size >= requiredUniqueReadings) {
            hintTrackingState.currentHintTier++;
            hintTrackingState.uniqueReadingsSeenInTier.clear();
            hintTrackingState.isWaitingForStateChange = true;
        } else {
            break;
        }
    }
}

function displayIntroDialogueLine(lineIndex) {
    const questDefinition = getCurrentQuestDefinition();
    currentDialogueLineIndex = lineIndex;
    const isLastLine = (lineIndex === questDefinition.introDialogueLines.length - 1);
    showDialogueBubble(questDefinition.introDialogueLines[lineIndex], true);
    setDialogueBubbleButtonLabel(isLastLine ? 'Start' : 'Neste');
}

function displaySuccessDialogueLine(lineIndex) {
    const questDefinition = getCurrentQuestDefinition();
    currentDialogueLineIndex = lineIndex;
    const isLastLine = (lineIndex === questDefinition.successDialogueLines.length - 1);
    showDialogueBubble(questDefinition.successDialogueLines[lineIndex], true);
    setDialogueBubbleButtonLabel(isLastLine ? 'Til info' : 'Neste');
}

export function beginBirdIntroDialogue() {
    const questDefinition = getCurrentQuestDefinition();
    questPhase = QUEST_PHASE_INTRO;
    currentDialogueLineIndex = 0;
    gameState.isIntroDialogueActive          = true;
    gameState.hasReceivedActiveSensorReading = false;
    consecutiveMatchingReadingCount          = 0;

    if (questDefinition.introDialogueLines &&
        questDefinition.introDialogueLines.length > 0) {
        displayIntroDialogueLine(0);
    } else {
        gameState.isIntroDialogueActive = false;
        setPauseButtonAvailable(true);
        if (questDefinition.spawnAnimationKey) playBirdSpawnAnimationClip();
        else birdSpriteAnimator?.startAnimationPlayback();
        questPhase = QUEST_PHASE_CHECK;
    }
}

function enterQuestSuccessState() {
    const questDefinition = getCurrentQuestDefinition();

    gameState.currentQuestTimedScore =
        Math.round(getRemainingLevelTimeFraction() * 100);

    questPhase = QUEST_PHASE_CORRECT;
    currentDialogueLineIndex = 0;
    consecutiveMatchingReadingCount = 0;

    if (questDefinition.successDialogueLines &&
        questDefinition.successDialogueLines.length > 0) {
        displaySuccessDialogueLine(0);
    } else {
        questPhase = QUEST_PHASE_WON;
        questCompletionFlags[currentQuestIndex] = true;
        enterInformationPanelDisplay();
    }

    if (questDefinition.successAnimationKey) {
        switchBirdAnimationClip(questDefinition.successAnimationKey);
        birdSpriteAnimator?.startAnimationPlayback();
    }

    disableTemperatureToggleButton();
    enterWinPauseState();
}

function doesSensorReadingMatchQuestTarget() {
    if (!gameState.hasReceivedActiveSensorReading) return false;

    const questDefinition = getCurrentQuestDefinition();
    const colorName       = gameState.mostRecentColorName;

    const isColorCorrect = (colorName === questDefinition.targetColorName);
    const isTemperatureCorrect =
        !questDefinition.requiredSpringTemperature
        || (gameState.springTemperatureSetting === questDefinition.requiredSpringTemperature);

    return isColorCorrect && isTemperatureCorrect;
}

function evaluateSensorReadingForHint() {
    if (!gameState.hasReceivedActiveSensorReading) return;

    if (doesSensorReadingMatchQuestTarget()) {
        if (consecutiveMatchingReadingCount >= 2) {
            enterQuestSuccessState();
        } else {
            hideDialogueBubble();
        }
        return;
    }

    const questDefinition = getCurrentQuestDefinition();
    const colorName       = gameState.mostRecentColorName;

    if (hintTrackingState.isWaitingForStateChange &&
        colorName === hintTrackingState.lastEvaluatedColorName &&
        gameState.springTemperatureSetting === hintTrackingState.lastEvaluatedTemperature) {
        return;
    }
    hintTrackingState.isWaitingForStateChange = false;

    const hintText = composeHintMessage(questDefinition, colorName);

    showDialogueBubble(hintText);
    hintTrackingState.lastEvaluatedColorName   = colorName;
    hintTrackingState.lastEvaluatedTemperature = gameState.springTemperatureSetting;

    registerReadingAndAdvanceHintTier(questDefinition, colorName);
}

export function checkSensorReadingForAutoWin(isSensorPacket = true) {
    if (isTransitionInProgress)                    return;
    if (isInformationPanelShowing)                 return;
    if (isQuizPanelShowing)                        return;
    if (gameState.isIntroDialogueActive)           return;
    if (!gameState.hasReceivedActiveSensorReading) return;
    if (questPhase !== QUEST_PHASE_CHECK)          return;

    if (doesSensorReadingMatchQuestTarget()) {
        if (isSensorPacket) consecutiveMatchingReadingCount++;
        if (consecutiveMatchingReadingCount >= 2) enterQuestSuccessState();
    } else {
        consecutiveMatchingReadingCount = 0;
    }
}

function handleDialogueBubbleAdvanceClick() {
    if (isTransitionInProgress) return;

    if (questPhase === QUEST_PHASE_INTRO) {
        const questDefinition = getCurrentQuestDefinition();
        if (!questDefinition.introDialogueLines ||
            questDefinition.introDialogueLines.length === 0) return;

        const isLastLine =
            (currentDialogueLineIndex === questDefinition.introDialogueLines.length - 1);
        if (isLastLine) {
            hideDialogueBubble();
            gameState.isIntroDialogueActive          = false;
            gameState.hasReceivedActiveSensorReading = false;
            consecutiveMatchingReadingCount          = 0;
            setPauseButtonAvailable(true);

            if (questDefinition.spawnAnimationKey) playBirdSpawnAnimationClip();
            else birdSpriteAnimator?.startAnimationPlayback();

            questPhase = QUEST_PHASE_CHECK;
        } else {
            displayIntroDialogueLine(currentDialogueLineIndex + 1);
        }
        return;
    }

    if (questPhase === QUEST_PHASE_CORRECT) {
        const questDefinition = getCurrentQuestDefinition();
        if (!questDefinition.successDialogueLines ||
            questDefinition.successDialogueLines.length === 0) return;

        const isLastLine =
            (currentDialogueLineIndex === questDefinition.successDialogueLines.length - 1);
        if (isLastLine) {
            hideDialogueBubble();
            questPhase = QUEST_PHASE_WON;
            questCompletionFlags[currentQuestIndex] = true;
            enterInformationPanelDisplay();
        } else {
            displaySuccessDialogueLine(currentDialogueLineIndex + 1);
        }
    }
}

function handleBirdSpriteClick() {
    if (isTransitionInProgress)           return;
    if (isInformationPanelShowing)        return;
    if (isQuizPanelShowing)               return;
    if (questPhase !== QUEST_PHASE_CHECK) return;

    playBirdShakeEffect();
    evaluateSensorReadingForHint();
}

function enterInformationPanelDisplay() {
    if (isInformationPanelShowing) return;
    isInformationPanelShowing = true;

    currentQuestRunScore = gameState.currentQuestTimedScore;
    refreshScoreDisplays();

    const questDefinition = getCurrentQuestDefinition();
    birdQuestInformationPanelTitle.textContent =
        questDefinition.informationPanelContent?.title ?? '';
    birdQuestInformationPanelBody.innerHTML =
        questDefinition.informationPanelContent?.body ?? '';

    birdQuestInformationPanelAdvanceButton.textContent =
        questDefinition.postSuccessQuiz ? 'Til quiz' : 'Til menyen';

    hideDialogueBubble();
    birdQuestScreen.classList.add('isShowingPostQuestInformationPanel');
    setElementHidden(birdQuestInformationPanelShowButton, true);
    setElementHidden(birdQuestInformationPanelAdvanceButton, false);
}

function handleInformationPanelNextClick() {
    if (isTransitionInProgress) return;
    const questDefinition = getCurrentQuestDefinition();

    if (!questDefinition.postSuccessQuiz) {
        saveScoreAndReturnToMenu();
        return;
    }

    isQuizPanelShowing = true;
    setElementHidden(birdQuestInformationPanelAdvanceButton, true);
    birdQuestScreen.classList.add('isShowingPostQuestQuizPanel');
    beginQuizWithData(questDefinition.postSuccessQuiz, gameState.totalAccumulatedScore);
}

async function beginQuestFromMenuSelection(questIdx) {
    if (isTransitionInProgress) return;
    isTransitionInProgress = true;

    currentQuestIndex          = questIdx;
    questPhase                 = QUEST_PHASE_INTRO;
    currentDialogueLineIndex   = 0;
    currentQuestRunScore       = 0;
    isInformationPanelShowing  = false;
    isQuizPanelShowing         = false;
    consecutiveMatchingReadingCount = 0;

    gameState.isIntroDialogueActive          = true;
    gameState.hasReceivedActiveSensorReading = false;

    setPauseButtonAvailable(false);
    resetHintTrackingState();

    gameState.animatedIntensityCounts = null;
    gameState.rawIntensityCounts      = [];
    gameState.mostRecentRgbValues     = [0, 0, 0];
    gameState.mostRecentColorName     = '';
    resetMeasurementReadoutsToPlaceholder();

    birdQuestScreen.classList.remove(
        'isShowingPostQuestInformationPanel',
        'isShowingPostQuestQuizPanel',
        'isHidingDataPanelContent',
    );
    birdSprite.classList.remove('isFlyingIn', 'isShaking');
    birdQuestLightbulbPanel.classList.remove('isFlyingOverInterface');
    hideDialogueBubble();
    setElementHidden(birdQuestInformationPanelShowButton, true);
    setElementHidden(birdQuestInformationPanelAdvanceButton, true);

    transitionToBirdQuestScreen();

    exitWinPauseState();
    startLevelCountdownTimer();
    refreshScoreDisplays();

    const questDefinition   = getCurrentQuestDefinition();
    const flyInAnimationKey = questDefinition.flyInAnimationKey;
    const flyClipDefinition = flyInAnimationKey ? BIRD_ANIMATION_CLIPS[flyInAnimationKey] : null;

    const flyDurationMs = flyClipDefinition
        ? flyClipDefinition.framePaths.length * flyClipDefinition.frameIntervalMs
        : 750;

    birdSprite.style.setProperty('--bird-flight-animation-duration', `${flyDurationMs}ms`);

    const firstFrameSourcePath = flyClipDefinition?.framePaths?.[0];
    if (firstFrameSourcePath) {
        const newImage = await replaceBirdImageElement(firstFrameSourcePath);
        if (newImage) pointBirdAnimatorAtImageElement(newImage);
    }

    applyCurrentQuestInstructionPanel();

    if (flyInAnimationKey) {
        switchBirdAnimationClip(flyInAnimationKey);
    }

    await new Promise((resolve) => requestAnimationFrame(resolve));

    if (flyInAnimationKey && birdSpriteAnimator) {
        await birdSpriteAnimator.preloadAllAnimationFrames();
    }

    birdQuestScreen.classList.remove('isSuppressingLayoutTransitions');
    birdQuestLightbulbPanel.classList.add('isFlyingOverInterface');
    birdSprite.classList.add('isFlyingIn');
    birdQuestLightbulbPanel.classList.add('isShowingLandedBird');

    if (flyInAnimationKey) {
        birdSpriteAnimator?.startAnimationPlayback();
    }

    await new Promise((resolve) => setTimeout(resolve, flyDurationMs + 100));

    birdQuestLightbulbPanel.classList.remove('isFlyingOverInterface');
    birdSprite.classList.remove('isFlyingIn');

    const initialAnimationKey =
        questDefinition.spawnAnimationKey || questDefinition.idleAnimationKey;
    if (initialAnimationKey) {
        switchBirdAnimationClip(initialAnimationKey);
    }

    beginBirdIntroDialogue();

    isTransitionInProgress = false;
}

function exitQuestToMenu(shouldCommitScore) {
    if (isTransitionInProgress) return;
    isTransitionInProgress = true;

    if (shouldCommitScore) {
        saveCurrentQuestRunScore();
    } else {
        currentQuestRunScore = 0;
        refreshScoreDisplays();
    }

    gameState.isIntroDialogueActive          = false;
    gameState.hasReceivedActiveSensorReading = false;
    consecutiveMatchingReadingCount          = 0;

    birdQuestScreen.classList.add('isHidden');
    birdQuestScreen.classList.remove(
        'isShowingPostQuestInformationPanel',
        'isShowingPostQuestQuizPanel',
        'isHidingDataPanelContent',
    );
    birdQuestLightbulbPanel.classList.remove('isShowingLandedBird', 'isFlyingOverInterface');
    birdSprite.classList.remove('isFlyingIn', 'isShaking');
    hideDialogueBubble();
    setElementHidden(birdQuestInformationPanelShowButton, true);
    setElementHidden(birdQuestInformationPanelAdvanceButton, true);
    isInformationPanelShowing = false;
    isQuizPanelShowing        = false;

    exitWinPauseState();
    setPauseButtonAvailable(true);

    transitionToBirdhouseMenuScreen();
    renderBirdhouseMenuEntries();

    isTransitionInProgress = false;
}

function saveScoreAndReturnToMenu() {
    exitQuestToMenu(true);
}

export function isQuestCurrentlyInProgress() {
    if (isTransitionInProgress)                         return false;
    if (birdQuestScreen.classList.contains('isHidden')) return false;
    if (isInformationPanelShowing)                      return false;
    if (isQuizPanelShowing)                             return false;
    if (questPhase === QUEST_PHASE_CORRECT)             return false;
    if (questPhase === QUEST_PHASE_WON)                 return false;
    return true;
}

export function abandonCurrentQuest() {
    if (!isQuestCurrentlyInProgress()) return;
    exitQuestToMenu(false);
}

function renderBirdhouseMenuEntries() {
    birdhouseMenuBirdListContainer.innerHTML = '';

    QUEST_DEFINITIONS.forEach((questDefinition, questIdx) => {
        const isCompleted = questCompletionFlags[questIdx];

        const entryElement = document.createElement('div');
        entryElement.className =
            'birdhouseMenuBirdEntry' + (isCompleted ? '' : ' isLocked');

        const iconImage = document.createElement('img');
        iconImage.src       = questDefinition.menuIconPath;
        iconImage.alt       = questDefinition.birdName;
        iconImage.draggable = false;

        const infoContainer = document.createElement('div');
        infoContainer.className = 'birdhouseMenuBirdEntryInfo';

        const nameLabel = document.createElement('span');
        nameLabel.className   = 'birdhouseMenuBirdEntryName';
        nameLabel.textContent = questDefinition.birdName;

        const scoreLabel = document.createElement('span');
        scoreLabel.className   = 'birdhouseMenuBirdEntryScore';
        scoreLabel.textContent = isCompleted
            ? `${bestScorePerQuest[questIdx]} poeng`
            : '0 poeng';

        infoContainer.appendChild(nameLabel);
        infoContainer.appendChild(scoreLabel);

        const playButton = document.createElement('button');
        playButton.type        = 'button';
        playButton.className   = 'birdhouseMenuBirdEntryPlayButton';
        playButton.textContent = isCompleted ? 'Spill igjen' : 'Spill';
        playButton.addEventListener('click', () => beginQuestFromMenuSelection(questIdx));

        entryElement.appendChild(iconImage);
        entryElement.appendChild(infoContainer);
        entryElement.appendChild(playButton);
        birdhouseMenuBirdListContainer.appendChild(entryElement);
    });

    refreshScoreDisplays();

    setElementHidden(birdhouseMenuVictoryMessage, !haveAllQuestsBeenCompleted());
}

export function initializeQuestController() {
    resetHintTrackingState();
    applyCurrentQuestInstructionPanel();
    refreshScoreDisplays();
    renderBirdhouseMenuEntries();

    birdSprite.addEventListener('click', handleBirdSpriteClick);
    birdSprite.addEventListener('animationend', () => {
        birdSprite.classList.remove('isShaking');
    });
    birdDialogueBubbleAdvanceButton.addEventListener('click', handleDialogueBubbleAdvanceClick);
    birdQuestInformationPanelAdvanceButton.addEventListener('click', handleInformationPanelNextClick);

    initializeQuizController({
        onCorrectAnswer: () => {
            const bonusPoints = gameState.currentQuestTimedScore;
            currentQuestRunScore += bonusPoints;
            refreshScoreDisplays();
            return bonusPoints;
        },
        onQuizComplete: () => saveScoreAndReturnToMenu(),
    });
}