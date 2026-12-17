// main.js — entry point

import * as screenController          from './ui/screenController.js';
import * as settingsMenuController    from './ui/settingsMenuController.js';
import * as pauseController           from './ui/pauseController.js';
import * as tooltipDisplayer          from './ui/tooltipDisplayer.js';
import * as questController           from './game/questController.js';
import * as temperatureToggle         from './game/temperatureToggle.js';
import * as sensorDataWebSocket       from './network/sensorDataWebSocket.js';
import { applyThemeToDocument }       from './core/themeApplier.js';
import { setPeakMarkerColor }         from './graph/spectrumGraphRenderer.js';
import { THEME_ACCENT_LIGHT_COLOR_HEX } from './config/themeConfig.js';

document.addEventListener('dragstart', (dragStartEvent) => dragStartEvent.preventDefault());

applyThemeToDocument();
setPeakMarkerColor(THEME_ACCENT_LIGHT_COLOR_HEX);

screenController.initializeScreenController();
settingsMenuController.initializeSettingsMenuController();
pauseController.initializePauseController();
temperatureToggle.initializeTemperatureToggle();
tooltipDisplayer.initializeTooltipDisplayer();
sensorDataWebSocket.connectToSensorDataStream();
questController.initializeQuestController();

requestAnimationFrame(() => {
    requestAnimationFrame(() => {
        document.body.classList.remove('isLoading');
    });
});