// spectrumGraphConfig.js — constants for rendering the spectrum graph.

export const WAVELENGTH_AXIS_MIN_NANOMETERS = 370;
export const WAVELENGTH_AXIS_MAX_NANOMETERS = 980;
export const INTENSITY_AXIS_MIN_COUNTS      = 0;
export const INTENSITY_AXIS_MAX_COUNTS      = 67257.12926058458;
export const WAVELENGTH_AXIS_TICK_COUNT     = 5;
export const INTENSITY_AXIS_TICK_COUNT      = 5;

export const SMOOTHING_TAU_DIVISOR         = 1;
export const PACKET_INTERVAL_EMA_WEIGHT    = 0.2;
export const DEFAULT_SMOOTHING_TAU_SECONDS = 0.08;
export const MAX_PACKET_INTERVAL_SECONDS   = 1.0;

export const CANVAS_LEFT_PADDING_VMIN   = 6.95;
export const CANVAS_RIGHT_PADDING_VMIN  = 2.31;
export const CANVAS_TOP_PADDING_VMIN    = 1.85;
export const CANVAS_BOTTOM_PADDING_VMIN = 4.63;

export const WAVELENGTH_SAMPLE_COUNT = 2000;
const WAVELENGTH_SAMPLE_STEP =
    (WAVELENGTH_AXIS_MAX_NANOMETERS - WAVELENGTH_AXIS_MIN_NANOMETERS)
    / (WAVELENGTH_SAMPLE_COUNT - 1);
export const WAVELENGTHS_NANOMETERS =
    Array.from({ length: WAVELENGTH_SAMPLE_COUNT }, (_, index) =>
        WAVELENGTH_AXIS_MIN_NANOMETERS + index * WAVELENGTH_SAMPLE_STEP);

export const SPECTRUM_COLOR_STOPS = [
    { wavelengthNanometers: 300, cssColor: '#1a0022' },
    { wavelengthNanometers: 410, cssColor: '#7400FF' },
    { wavelengthNanometers: 435, cssColor: '#6800FF' },
    { wavelengthNanometers: 460, cssColor: '#0900FF' },
    { wavelengthNanometers: 485, cssColor: '#00B2FF' },
    { wavelengthNanometers: 510, cssColor: '#00FF57' },
    { wavelengthNanometers: 535, cssColor: '#00FF00' },
    { wavelengthNanometers: 560, cssColor: '#A0FF00' },
    { wavelengthNanometers: 585, cssColor: '#FF9B00' },
    { wavelengthNanometers: 610, cssColor: '#FF0000' },
    { wavelengthNanometers: 645, cssColor: '#A00000' },
    { wavelengthNanometers: 680, cssColor: '#2C0000' },
    { wavelengthNanometers: 705, cssColor: '#150000' },
    { wavelengthNanometers: 730, cssColor: '#010000' },
    { wavelengthNanometers: 760, cssColor: '#000000' },
    { wavelengthNanometers: 810, cssColor: '#000000' },
];