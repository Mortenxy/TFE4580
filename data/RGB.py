import numpy as np
import colour

def colorName(RGB1):
    hsv = colour.RGB_to_HSV(RGB1)
    hue =     hsv[0] * 360
    saturation = hsv[1] * 100
    value = hsv[2] * 100

    if value < 15:
        return "Mørkt"
    if saturation < 50:
        if value > 85:
            return "Hvit"

    if (hue >= 315 or hue < 15) and saturation < 55 and value > 60:
        return "Rosa"

    if hue < 15 or hue >= 345:
        return "Rød"
    if hue < 42:
        return "Oransje"
    if hue < 68:
        return "Gul"
    if hue < 165:
        return "Grønn"
    if hue < 200:
        return "Turkis"
    if hue < 255:
        return "Blå"
    return "Lilla"


def sRGB(dataList, cutoff = 200):
    calData = np.array(dataList)
    if calData.max()<cutoff:
        return [0, 0, 0], "Mørkt"
    calData = np.array(dataList)
    normalized = calData/calData.max()
    wavelengths = np.array([410, 435, 460, 485, 510, 535, 560, 585, 610, 645, 680, 705, 730, 760, 810, 860, 900, 940])
    data = dict(zip(wavelengths, normalized))

    sd = colour.SpectralDistribution(data)
    sd = sd.interpolate(
        colour.SpectralShape(400, 780, 5),
        interpolator=colour.LinearInterpolator,
    )
    xyz = colour.sd_to_XYZ(sd, illuminant=colour.SDS_ILLUMINANTS['E'])
    if xyz[1] == 0:
        return [0, 0, 0], "Mørkt"

    xyz = xyz / xyz[1]
    sRGB1 = colour.XYZ_to_sRGB(xyz)

    sRGB1 = np.clip(sRGB1, 0, None)
    if np.max(sRGB1) > 1:
        sRGB1 = sRGB1 / np.max(sRGB1)

    sRGB255 = np.round(sRGB1 * 255).astype(np.uint8) # sRGB in range from 0-255, needed to visualize color

    name = colorName(sRGB1)

    sRGB255 = sRGB255.astype(int).tolist()

    return sRGB255, name
