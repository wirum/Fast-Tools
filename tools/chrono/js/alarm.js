import { setButtonState } from "./utils/ui-utils.js";
import { playAlarm } from "./utils/audio-utils.js";

const setAlarm = document.getElementById("setAlarm");
const clearAlarmButton = document.getElementById("clearAlarm");

let alarmRunning = false;
let alarmTime = null;
let alarmTriggered = false;
let alarmInterval = null;

const alarmShortcuts = document.querySelectorAll(".alarmShortcuts button")

setAlarm.addEventListener("click", () => {
    const alarmInput = document.getElementById("alarmInput").value;
    console.log(alarmInput)

    if (!alarmInput) {
        return;
    }

    alarmTime = alarmInput;
    alarmTriggered = false;

    toggleAlarm();
    updateAlarmDisplay(alarmInput);
});

function updateAlarmDisplay(value) {
    document.getElementById("alarmTime").textContent = value;
}

function toggleAlarm() {
    console.log("Toggle:", alarmRunning);
    if (alarmRunning) {
        stopAlarm()
        setButtonState(setAlarm, "play", "Start alarm")
    }
    else {
        document.querySelector(".alarmStatus").textContent = "Alarm Set";
        alarmRunning = true;
        setButtonState(setAlarm, "pause", "Stop alarm")
        alarmInterval = setInterval(checkAlarm, 1000)
    }
}

clearAlarmButton.addEventListener("click", clearAlarm);

function clearAlarm() {
    alarmRunning = false;
    setButtonState(setAlarm, "play", "Start alarm");
    alarmTriggered = false;
    alarmTime = null;
    clearInterval(alarmInterval)
    alarmInterval = null;
    document.getElementById("alarmTime").textContent = "00:00";
    document.getElementById("alarmInput").value = "";
    document.querySelector(".alarmStatus").textContent = "Not running.."
}

function getCurrentTime() {
    const now = new Date();

    return now.toLocaleTimeString(navigator.language, {
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23"
    });
}

function checkAlarm() {
    console.log("Verificando alarme...");
    if (!alarmRunning || !alarmTime) {
        return; //previne virar um inferno auditivo
    }
    if (getCurrentTime() === alarmTime && !alarmTriggered) {
        playAlarm();
        alarmTriggered = true;
    }
}

function stopAlarm() {
    alarmRunning = false;
    clearInterval(alarmInterval)
    alarmInterval = null;
    document.querySelector(".alarmStatus").textContent = "Alarm stopped"
}

alarmShortcuts.forEach(button => {
    button.addEventListener("click", () => {
        const minuteOffset = Number(button.getAttribute("alarm-minutes"));

        const alarmInput = document.getElementById("alarmInput");
        if (!alarmInput.value) {
            return;
        }
        let [hours, minutes] = alarmInput.value.split(":").map(Number);

        let totalMinutes = hours * 60 + minutes;
        totalMinutes += minuteOffset;
        totalMinutes = (totalMinutes + 1440) % 1440;

        const newHours = Math.floor(totalMinutes / 60);
        const newMinutes = totalMinutes % 60;

        const formattedTime = `${String(newHours).padStart(2, "0")}:${String(newMinutes).padStart(2, "0")}`;

        alarmInput.value = formattedTime;
        alarmTime = formattedTime;
        updateAlarmDisplay(formattedTime);
        alarmTriggered = false;
    });
});