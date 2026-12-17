// tooltipDisplayer.js — the tooltip popup.

let tooltipPopup = null;

function positionTooltipNearTarget(targetBoundingRect) {
    if (!tooltipPopup) return;

    void tooltipPopup.offsetWidth;

    const popupBoundingRect = tooltipPopup.getBoundingClientRect();
    const edgeMarginPixels  = 8;

    let topPixels  = targetBoundingRect.top - popupBoundingRect.height - edgeMarginPixels;
    let leftPixels = targetBoundingRect.left
        + targetBoundingRect.width / 2
        - popupBoundingRect.width / 2;

    if (leftPixels < edgeMarginPixels) leftPixels = edgeMarginPixels;
    if (leftPixels + popupBoundingRect.width > window.innerWidth - edgeMarginPixels) {
        leftPixels = window.innerWidth - popupBoundingRect.width - edgeMarginPixels;
    }

    if (topPixels < edgeMarginPixels) {
        topPixels = targetBoundingRect.bottom + edgeMarginPixels;
    }

    tooltipPopup.style.left = `${leftPixels}px`;
    tooltipPopup.style.top  = `${topPixels}px`;
}

export function initializeTooltipDisplayer() {
    tooltipPopup = document.createElement('div');
    tooltipPopup.id = 'tooltipPopup';
    tooltipPopup.classList.add('isHidden');
    document.body.appendChild(tooltipPopup);

    document.addEventListener('mouseover', (mouseOverEvent) => {
        const targetElement = mouseOverEvent.target.closest('[data-tooltip]');
        if (!targetElement) return;

        tooltipPopup.textContent = targetElement.dataset.tooltip;
        tooltipPopup.classList.remove('isHidden');
        positionTooltipNearTarget(targetElement.getBoundingClientRect());
    });

    document.addEventListener('mouseout', (mouseOutEvent) => {
        const targetElement = mouseOutEvent.target.closest('[data-tooltip]');
        if (!targetElement) return;
        if (mouseOutEvent.relatedTarget &&
            targetElement.contains(mouseOutEvent.relatedTarget)) {
            return;
        }
        tooltipPopup.classList.add('isHidden');
    });
}