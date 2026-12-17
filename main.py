# main.py
from asyncio import create_task, sleep, to_thread
from contextlib import asynccontextmanager
from threading import Event, Lock

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles

from uvicorn import run

import data.spectrometer as sensor
from data.interpolate import interpolateMeasurements
from data.RGB import sRGB


# Configuration
POINT_COUNT = 2000
SERVER_HOST = "0.0.0.0"
SERVER_PORT = 8000

SENSOR_CHECK_INTERVAL = 0.5
SENSOR_ERROR_INTERVAL = 0.2
WEBSOCKET_INTERVAL = 0.01

# Shared state
state_lock = Lock()

latest_payload = {
    "intensityList": [0] * POINT_COUNT,
    "rgb": [0] * 3,
    "colorName": ""
}

latest_state = (0, False, latest_payload)


# Sensor operations
def initializeSensor():
    sensor.init()
    sensor.setBlueLED(False)
    sensor.setGain(3)
    sensor.setIntegrationTime(255)

def readSensorData():
    raw_data = sensor.readRAW()
    rgb, color_name = sRGB(raw_data)

    return {
        "intensityList": interpolateMeasurements(raw_data),
        "rgb": rgb,
        "colorName": color_name
    }


# Background sensor reader
def sensorReader(stop_event):
    global latest_state

    print("[reader] Started")

    version = 0
    connected = False
    payload = latest_payload

    while not stop_event.is_set():

        if not sensor.boardPresent():
            if connected:
                connected = False

                with state_lock:
                    latest_state = (version, connected, payload)

                print("[reader] Sensor disconnected")

            stop_event.wait(SENSOR_CHECK_INTERVAL)
            continue

        if not connected:
            try:
                initializeSensor()
                connected = True

                with state_lock:
                    latest_state = (version, connected, payload)

                print("[reader] Sensor initialized")

            except Exception as exc:
                print(f"[reader] Initialization failed: {exc}")
                stop_event.wait(SENSOR_CHECK_INTERVAL)
                continue

        try:
            payload = readSensorData()
            version += 1

            with state_lock:
                latest_state = (version, connected, payload)

        except Exception as exc:
            print(f"[reader] Read error: {exc}")
            connected = False

            with state_lock:
                latest_state = (version, connected, payload)

            stop_event.wait(SENSOR_ERROR_INTERVAL)


# Application lifecycle
@asynccontextmanager
async def lifespan(app):
    stop_event = Event()

    reader_task = create_task(
        to_thread(sensorReader, stop_event)
    )

    yield

    stop_event.set()
    await reader_task


# FastAPI application
app = FastAPI(lifespan=lifespan)
app.mount("/static", StaticFiles(directory="static"), name="static")


# HTTP endpoint
@app.get("/")
async def getAppInterface():
    with open("app.html", encoding="utf-8") as file:
        return HTMLResponse(file.read())


# WebSocket endpoint
@app.websocket("/ws")
async def websocketEndpoint(websocket: WebSocket):
    await websocket.accept()

    print("[websocket] Browser connected")

    last_version = -1
    last_connected = None

    try:
        while True:

            with state_lock:
                version, connected, payload = latest_state

            if connected != last_connected:
                last_connected = connected

                await websocket.send_json({
                    "status": "connected" if connected else "disconnected"
                })

            if connected and version != last_version:
                last_version = version
                await websocket.send_json(payload)

            await sleep(WEBSOCKET_INTERVAL)

    except WebSocketDisconnect:
        print("[websocket] Browser disconnected")

    except Exception as exc:
        print(f"[websocket] Error: {exc}")


# Start server
if __name__ == "__main__":
    run(
        app,
        host=SERVER_HOST,
        port=SERVER_PORT,
        log_level="info"
    )