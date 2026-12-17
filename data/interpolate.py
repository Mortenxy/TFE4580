
import numpy as np

def interpolateMeasurements(calData, n = 2000):
    fwhm = 20.0 #Full Width at Half Max
    wavelengths = np.array([410, 435, 460, 485, 510, 535, 560, 585, 610, 645, 680, 705, 730, 760, 810, 860, 900, 940])
    wavelengths_res = np.linspace(wavelengths.min() - 2*fwhm, wavelengths.max() + 2*fwhm, n)
    sigma = fwhm/(2*np.sqrt(2*np.log(2)))
    signal = np.zeros_like(wavelengths_res)
    for data_i, lambda_i in zip(calData, wavelengths):
        signal += data_i*np.exp(-0.5*((wavelengths_res-lambda_i)/sigma)**2)
    return signal.tolist()