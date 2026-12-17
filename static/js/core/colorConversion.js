// colorConversion.js — color formatting.

export function hexColorToRgbTriplet(hexColor) {
    const digits = hexColor.replace('#', '');
    const red    = parseInt(digits.slice(0, 2), 16);
    const green  = parseInt(digits.slice(2, 4), 16);
    const blue   = parseInt(digits.slice(4, 6), 16);
    return `${red}, ${green}, ${blue}`;
}