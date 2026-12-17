// settingsMenuController.js — the settings menu.

import { abandonCurrentQuest, isQuestCurrentlyInProgress } from '../game/questController.js';
import { setElementHidden } from '../core/utilityHelpers.js';

const settingsGearToggleButton = document.getElementById('settingsGearToggleButton');
const settingsPopupMenu        = document.getElementById('settingsPopupMenu');
const fullscreenToggleSwitch   = document.getElementById('fullscreenToggleSwitch');
const abandonQuestButton       = document.getElementById('abandonQuestButton');

function synchronizeFullscreenToggleWithBrowserState() {
    fullscreenToggleSwitch.checked = !!document.fullscreenElement;
}

function synchronizeAbandonQuestButtonState() {
    abandonQuestButton.disabled = !isQuestCurrentlyInProgress();
}

function enterOrExitFullscreen(shouldEnterFullscreen) {
    if (shouldEnterFullscreen) {
        const documentRootElement = document.documentElement;
        if (documentRootElement.requestFullscreen) {
            documentRootElement.requestFullscreen();
        } else if (documentRootElement.webkitRequestFullscreen) {
            documentRootElement.webkitRequestFullscreen();
        } else if (documentRootElement.msRequestFullscreen) {
            documentRootElement.msRequestFullscreen();
        }
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
        } else if (document.msExitFullscreen) {
            document.msExitFullscreen();
        }
    }
}

export function initializeSettingsMenuController() {
    settingsGearToggleButton.addEventListener('click', () => {
        const isOpening = settingsPopupMenu.classList.contains('isHidden');
        setElementHidden(settingsPopupMenu, !isOpening);
        settingsGearToggleButton.classList.toggle('isMenuOpen', isOpening);

        if (isOpening) {
            synchronizeAbandonQuestButtonState();
        }
    });

    abandonQuestButton.addEventListener('click', () => {
        synchronizeAbandonQuestButtonState();
        if (abandonQuestButton.disabled) return;

        abandonCurrentQuest();
        setElementHidden(settingsPopupMenu, true);
        settingsGearToggleButton.classList.remove('isMenuOpen');
    });

    fullscreenToggleSwitch.addEventListener('change', () => {
        enterOrExitFullscreen(fullscreenToggleSwitch.checked);
    });

    document.addEventListener('fullscreenchange',       synchronizeFullscreenToggleWithBrowserState);
    document.addEventListener('webkitfullscreenchange', synchronizeFullscreenToggleWithBrowserState);
    document.addEventListener('MSFullscreenChange',     synchronizeFullscreenToggleWithBrowserState);
    synchronizeFullscreenToggleWithBrowserState();
    synchronizeAbandonQuestButtonState();
}