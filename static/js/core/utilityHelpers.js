// utilityHelpers.js — shared helpers.

import { INTERFACE_SCALE_FACTOR } from '../config/themeConfig.js';

export function viewportScaleUnitInPixels() {
    return (Math.min(window.innerWidth, window.innerHeight) / 100)
        * INTERFACE_SCALE_FACTOR;
}

export function applyToEachMatchingElement(cssSelector, applyAction) {
    document.querySelectorAll(cssSelector).forEach(applyAction);
}

export function setTextContentForEachMatching(cssSelector, textContent) {
    applyToEachMatchingElement(cssSelector, (element) => {
        element.innerText = textContent;
    });
}

export function setElementHidden(element, shouldBeHidden) {
    element.classList.toggle('isHidden', shouldBeHidden);
}