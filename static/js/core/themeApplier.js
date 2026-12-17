// themeApplier.js — applies the theme color.

import {
    THEME_ACCENT_COLOR_HEX,
    THEME_ACCENT_LIGHT_COLOR_HEX,
    INTERFACE_SCALE_FACTOR,
} from '../config/themeConfig.js';
import { hexColorToRgbTriplet } from './colorConversion.js';

export function applyThemeToDocument() {
    const documentRootStyle = document.documentElement.style;

    documentRootStyle.setProperty('--interface-scale-factor', INTERFACE_SCALE_FACTOR);
    documentRootStyle.setProperty(
        '--theme-accent-color-rgb',
        hexColorToRgbTriplet(THEME_ACCENT_COLOR_HEX),
    );
    documentRootStyle.setProperty(
        '--theme-accent-highlight-color-rgb',
        hexColorToRgbTriplet(THEME_ACCENT_LIGHT_COLOR_HEX),
    );
}