# TFE4580 Specialization Project

An Interactive Digital Narrative that uses an **AS7265x spectral sensor** connected to a **Raspberry Pi 4 Model B**. The Raspberry Pi runs the Python backend, reads and processes sensor measurements, and serves the web application to a browser.

## Overview

The project has two main parts:

| Component | Description |
|---|---|
| **Python backend** | Runs on the Raspberry Pi, communicates with the AS7265x over I²C, processes sensor measurements, and serves the data and web application to the browser. |
| **Web frontend** | Built with HTML, CSS, and JavaScript. It runs in the user's browser and contains the user interface. |

## Hardware

### Required hardware

- Raspberry Pi 4 Model B
- AS7265x Spectral Sensor
- Four jumper wires

### AS7265x to Raspberry Pi wiring

Connect the AS7265x to the Raspberry Pi using the pin mapping below.

| AS7265x Pin | AS7265x Signal | Raspberry Pi Signal | Physical Pin |
|---:|---|---|---:|
| 1 | GND | Ground (GND) | 9 |
| 2 | VCC | 3.3V power | 1 |
| 3 | SDA | GPIO 2 (I²C1 SDA) | 3 |
| 4 | SCL | GPIO 3 (I²C1 SCL) | 5 |

## Installation and setup

1. Connect the AS7265x to the Raspberry Pi according to the wiring table.
2. Open a terminal on the Raspberry Pi and navigate to the project directory.
3. Install the Python dependencies:

   ```bash
   python -m pip install fastapi smbus3 numpy uvicorn scipy colour-science
   ```

## Running the application

From the project directory, run:

```bash
python main.py
```

The Python backend starts on the Raspberry Pi and serves the browser application and sensor data. Open the application in a browser using the address and port configured by the application.

## Dependencies

### Python packages

| Dependency | Import name |
|---|---|
| [FastAPI](https://fastapi.tiangolo.com/) | `fastapi` |
| [smbus3](https://pypi.org/project/smbus3/) | `smbus3` |
| [NumPy](https://numpy.org/) | `numpy` |
| [Uvicorn](https://uvicorn.dev/) | `uvicorn` |
| [SciPy](https://scipy.org/) | `scipy` |
| [colour-science](https://www.colour-science.org/) | `colour` |

## Project structure

The repository is organised into the following main directories and files. Links open the corresponding files or directories in the repository.

<details>
<summary><strong>Show project structure</strong></summary>

- [data/](data/)
  - [interpolate.py](data/interpolate.py)
  - [RGB.py](data/RGB.py)
  - [spectrometer.py](data/spectrometer.py)
- [static/](static/)
  - [css/](static/css/)
    - [components/](static/css/components/)
      - [birdDialogueBubble.css](static/css/components/birdDialogueBubble.css)
      - [birdSprite.css](static/css/components/birdSprite.css)
      - [lightbulbPanel.css](static/css/components/lightbulbPanel.css)
      - [measurementDataPanel.css](static/css/components/measurementDataPanel.css)
      - [postQuestInformationPanel.css](static/css/components/postQuestInformationPanel.css)
      - [quizPanel.css](static/css/components/quizPanel.css)
      - [spectrumGraphCanvas.css](static/css/components/spectrumGraphCanvas.css)
    - [hud/](static/css/hud/)
      - [connectionStatusPanel.css](static/css/hud/connectionStatusPanel.css)
      - [currentScoreDisplay.css](static/css/hud/currentScoreDisplay.css)
      - [hudControlButtons.css](static/css/hud/hudControlButtons.css)
      - [levelCountdownTimer.css](static/css/hud/levelCountdownTimer.css)
      - [toggleSwitch.css](static/css/hud/toggleSwitch.css)
    - [screens/](static/css/screens/)
      - [birdhouseMenuScreen.css](static/css/screens/birdhouseMenuScreen.css)
      - [birdQuestScreen.css](static/css/screens/birdQuestScreen.css)
      - [sensorTutorialScreen.css](static/css/screens/sensorTutorialScreen.css)
      - [startScreen.css](static/css/screens/startScreen.css)
    - [foundation.css](static/css/foundation.css)
  - [js/](static/js/)
    - [config/](static/js/config/)
      - [birdAnimationConfig.js](static/js/config/birdAnimationConfig.js)
      - [spectrumGraphConfig.js](static/js/config/spectrumGraphConfig.js)
      - [themeConfig.js](static/js/config/themeConfig.js)
    - [core/](static/js/core/)
      - [birdSpriteController.js](static/js/core/birdSpriteController.js)
      - [colorConversion.js](static/js/core/colorConversion.js)
      - [gameState.js](static/js/core/gameState.js)
      - [spriteAnimator.js](static/js/core/spriteAnimator.js)
      - [themeApplier.js](static/js/core/themeApplier.js)
      - [utilityHelpers.js](static/js/core/utilityHelpers.js)
    - [game/](static/js/game/)
      - [hintMessageMaker.js](static/js/game/hintMessageMaker.js)
      - [questController.js](static/js/game/questController.js)
      - [questDefinitions.js](static/js/game/questDefinitions.js)
      - [quizController.js](static/js/game/quizController.js)
      - [temperatureToggle.js](static/js/game/temperatureToggle.js)
    - [graph/](static/js/graph/)
      - [spectrumGraphRenderer.js](static/js/graph/spectrumGraphRenderer.js)
    - [network/](static/js/network/)
      - [sensorDataWebSocket.js](static/js/network/sensorDataWebSocket.js)
    - [ui/](static/js/ui/)
      - [connectionStatusPanel.js](static/js/ui/connectionStatusPanel.js)
      - [levelTimerController.js](static/js/ui/levelTimerController.js)
      - [pauseController.js](static/js/ui/pauseController.js)
      - [screenController.js](static/js/ui/screenController.js)
      - [settingsMenuController.js](static/js/ui/settingsMenuController.js)
      - [tooltipDisplayer.js](static/js/ui/tooltipDisplayer.js)
    - [main.js](static/js/main.js)
  - [favicon.ico](static/favicon.ico)
- [app.html](app.html)
- [main.py](main.py)
- [README.md](README.md)


</details>

## Attributions

### Sensor driver

[`data/spectrometer.py`](data/spectrometer.py) is adapted from the [AS7265x-spectrometer project](https://github.com/LiamsGitHub/AS7265x-spectrometer/tree/master) by [LiamsGitHub](https://github.com/LiamsGitHub).

### Images

- **[Blue Gear PNG Clip-art](https://myfreedrawings.com/gears-png-clip-art-and-vector-set/blue-gear-png-clip-art/)** by MyFreeDrawings. Licensed under [Creative Commons Attribution 4.0 (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/).
- **[Illuminate your space lightbulb indoor](https://www.vecteezy.com/png/65848812-illuminate-your-space-lightbulb-indoor)** by Chaowat Rittizin via Vecteezy. Used under the [Vecteezy Free License](https://www.vecteezy.com/licensing-agreement).
