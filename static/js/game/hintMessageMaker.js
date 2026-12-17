// hintMessageMaker.js — put variables in hint message.

export const UNIQUE_READINGS_REQUIRED_PER_HINT_TIER = [3, 3, 3];

export const COLOR_LOWER_CASE = {
    'Rød':     'rødt',
    'Oransje': 'oransje',
    'Gul':     'gult',
    'Grønn':   'grønt',
    'Cyan':    'cyan',
    'Blå':     'blått',
    'Lilla':   'lilla',
    'Rosa':    'rosa',
    'Hvit':    'hvitt',
    'Mørk':    'mørkt',
};

export const REPRESENTATIVE_COLOR_WAVELENGTHS_NM = {
    'Rød':     650,
    'Oransje': 605,
    'Gul':     580,
    'Grønn':   530,
    'Cyan':    495,
    'Blå':     470,
    'Lilla':   420,
    'Rosa':    500,
    'Hvit':    550,
    'Mørk':    0,
};

export function substituteColorPlaceholdersInHint(hintTemplate, colorName) {
    const lowerCaseColorForm = COLOR_LOWER_CASE[colorName];
    const capitalizedColorForm =
        lowerCaseColorForm.charAt(0).toUpperCase() + lowerCaseColorForm.slice(1);

    return hintTemplate
        .replace(/\{Color\}/g, capitalizedColorForm)
        .replace(/\{color\}/g, lowerCaseColorForm);
}

export function compareColorWavelengthDirection(targetColorName, currentColorName) {
    const targetWavelength  = REPRESENTATIVE_COLOR_WAVELENGTHS_NM[targetColorName];
    const currentWavelength = REPRESENTATIVE_COLOR_WAVELENGTHS_NM[currentColorName];
    return targetWavelength >= currentWavelength ? 'longer' : 'shorter';
}