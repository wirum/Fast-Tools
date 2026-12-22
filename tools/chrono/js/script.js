import {
    formatDuration,
    universalInputParser
} from "./utils/time-utils.js";

import {
    renderIcons,
    setButtonState
} from "./utils/ui-utils.js";

import {
    playAlarm
} from "./utils/audio-utils.js";

import "./clock.js";

import "./seasonal.js";

import {
    toggleStopwatch,
    resetStopwatch,
    markLap,
    toggleLapHistory,
    setStopwatchCallbacks,
    restoreLapHistory,
    isStopwatchRunning
} from "./stopwatch.js";

import {
    setTimerCallbacks,
    timerToggle,
    timerReset,
    isTimerRunning,
    isTimerPaused,
    setupTimerListeners
} from "./timer.js";

const savedPomodoro = localStorage.getItem("chronoPomodoroState");

let pomodoroFocusTime = 25 * 60; //25m * 60 = 1500 segundos
let pomodoroBreakTime = 5 * 60; // 5m * 60 = 300s

let pomodoroRemaining = pomodoroFocusTime;
let pomodoroEndTime = 0;
let pomodoroInterval = null;

let pomodoroRunning = false;
let pomodoroFocus = true;

let currentTitle = null;
setStopwatchCallbacks(refreshTabOwner, () => currentTitle);
let activeModule = "stopwatch";

setTimerCallbacks(
    refreshTabOwner,
    (module) => {
        activeModule = module;
    },
    () => currentTitle
);

setupTimerListeners();

const setAlarm = document.getElementById("setAlarm");
const clearAlarmButton = document.getElementById("clearAlarm");

let alarmRunning = false;
let alarmTime = null;
let alarmTriggered = false;
let alarmInterval = null;

const alarmShortcuts = document.querySelectorAll(".alarmShortcuts button")

renderIcons();

restoreLapHistory();

if (savedPomodoro) //blitz SINISTRA (passa NADA mlk)
{
    try {
        const pomodoroState = JSON.parse(savedPomodoro);
        if (typeof pomodoroState !== "object" || pomodoroState === null || Array.isArray(pomodoroState)) {
            throw new Error("Estado do pomodoro inválido")
        }
        if (typeof pomodoroState.focus === "boolean") {
            pomodoroFocus = pomodoroState.focus;
        }
        else {
            pomodoroFocus = true;
        }
        console.log(pomodoroState);

        if (typeof pomodoroState.focusTime === "number" && pomodoroState.focusTime > 0) {
            pomodoroFocusTime = pomodoroState.focusTime;
        }

        if (typeof pomodoroState.breakTime === "number" && pomodoroState.breakTime > 0) {
            pomodoroBreakTime = pomodoroState.breakTime;
        }

        if (typeof pomodoroState.running === "boolean" && pomodoroState.running) {
            if (typeof pomodoroState.endTime !== "number" || pomodoroState.endTime <= 0) {
                throw new Error("endtime inválido");
            }
            const timeLeft = (pomodoroState.endTime - Date.now()) / 1000;
            if (timeLeft > 0) {
                pomodoroRemaining = timeLeft;
                pomodoroEndTime = pomodoroState.endTime;
                pomodoroRunning = true;
                pomodoroInterval = setInterval(updatePomodoro, 50);
                setButtonState(document.getElementById("pomodoroToggle"), "pause", "Pause pomodoro");
            }
            else {
                pomodoroRemaining = pomodoroFocus ? pomodoroFocusTime : pomodoroBreakTime; //Se pomodoroFocus for verdadeiro (true), a variável pomodoroRemaining recebe o valor de pomodoroFocusTime.
                pomodoroRunning = false;
            }
        }
        else {
            pomodoroRunning = false;
            if (typeof pomodoroState.remaining === "number" && Number.isFinite(pomodoroState.remaining) && pomodoroState.remaining >= 0) {
                pomodoroRemaining = pomodoroState.remaining;
            }
            else {
                if (pomodoroFocus) {
                    pomodoroRemaining = pomodoroFocusTime;
                }
                else {
                    pomodoroRemaining = pomodoroBreakTime;
                }
            }
        }
        updatePomodoroDisplay();
    }
    catch (error) {
        console.error("Erro ao recuperar pomodoro:", error);

        pomodoroFocus = true;
        pomodoroRunning = false;
        pomodoroRemaining = pomodoroFocusTime;
        pomodoroEndTime = 0;

        localStorage.removeItem("chronoPomodoroState");
    }
}

function updatePomodoroDisplay() {
    let status;
    const formatted = formatDuration(pomodoroRemaining * 1000, false)
    document.getElementById("pomodoroTime").textContent = formatDuration(pomodoroRemaining * 1000, false);

    if (!pomodoroRunning) {
        document.querySelector(".pomodoroStatus").textContent = "Not Running..";
    }
    else {
        if (!pomodoroFocus) {
            document.querySelector(".pomodoroStatus").textContent = "BREAK";
            status = "Break";
        }
        else {
            document.querySelector(".pomodoroStatus").textContent = "FOCUS";
            status = "Focus";
        }
    }

    if (pomodoroRunning && currentTitle === "pomodoro") {
        document.title = `(${formatted}) Pomodoro (${status}) - Chrono`;
    }
}

document.getElementById("pomodoroToggle").addEventListener("click", togglePomodoro);

function togglePomodoro() {
    activeModule = "pomodoro";
    if (pomodoroRunning) {
        pomodoroRemaining = (pomodoroEndTime - Date.now()) / 1000;
        stopPomodoroTimer();

        if (currentTitle === "pomodoro") {
            refreshTabOwner();
        }
    }
    else {
        pomodoroEndTime = Date.now() + pomodoroRemaining * 1000;
        pomodoroRunning = true;
        pomodoroInterval = setInterval(updatePomodoro, 50);
        setButtonState(document.getElementById("pomodoroToggle"), "pause", "Pause Pomodoro");
        refreshTabOwner();
    }
    savePomodoroState()
    updatePomodoroDisplay();
}

function stopPomodoroTimer() {
    clearInterval(pomodoroInterval);
    pomodoroInterval = null;
    pomodoroRunning = false;
    setButtonState(document.getElementById("pomodoroToggle"), "play", "Start Pomodoro");
}

function updatePomodoro() {
    pomodoroRemaining = Math.max(0, (pomodoroEndTime - Date.now()) / 1000);

    if (pomodoroRemaining == 0) {
        playAlarm();
        pomodoroFocus = !pomodoroFocus;
        if (pomodoroFocus) {
            pomodoroRemaining = pomodoroFocusTime;
        }
        else {
            pomodoroRemaining = pomodoroBreakTime;
        }
        pomodoroEndTime = Date.now() + pomodoroRemaining * 1000;
        savePomodoroState();
    }
    updatePomodoroDisplay();
}

document.getElementById("pomodoroReset").addEventListener("click", resetPomodoro)

function resetPomodoro() {
    stopPomodoroTimer();

    pomodoroFocus = true;
    pomodoroRemaining = pomodoroFocusTime;
    pomodoroEndTime = 0;

    if (currentTitle === "pomodoro") {
        refreshTabOwner();
    }
    updatePomodoroDisplay();
    savePomodoroState()
}

function refreshTabOwner() {
    if (isStopwatchRunning()) {
        currentTitle = "stopwatch";
    }
    else if (isTimerRunning()) {
        currentTitle = "timer";
    }
    else if (pomodoroRunning) {
        currentTitle = "pomodoro";
    }
    else if (isTimerPaused()) {
        currentTitle = "timer";
        const formatted = document.getElementById("timerTime").textContent;
        document.title = `(${formatted.slice(0, -3)}) Timer - Chrono`;
    }
    else {
        currentTitle = null;
        document.title = "Chrono";
    }
}

document.addEventListener("keydown", (key) => {

    if (["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
        return;
    }

    if (key.code === "Space") {
        key.preventDefault();

        if (activeModule === "stopwatch") {
            toggleStopwatch();
        }
        else if (activeModule === "timer") {
            timerToggle();
        }
        else if (activeModule === "pomodoro") {
            togglePomodoro();
        }
        else {
            toggleStopwatch();
        }
    }
    if (key.code === "KeyR" && !key.ctrlKey && !key.altKey && !key.shiftKey) {
        if (activeModule === "stopwatch") {
            resetStopwatch();
        }
        else if (activeModule === "timer") {
            timerReset();
        }
        else if (activeModule === "pomodoro") {
            resetPomodoro();
        }
        else {
            resetStopwatch();
        }
    }
})

const pomodoroButtons = document.querySelectorAll("[data-pomodoro]");

pomodoroButtons.forEach(button => {
    button.addEventListener("click", () => {
        if (pomodoroRunning) {
            return; // nao deve alterar se tiver rodando
        }

        const minutes = Number(button.dataset.pomodoro);

        if (minutes <= 0) {
            return; //trava contra zeros raivosos
        }
        pomodoroFocusTime = minutes * 60;
        pomodoroBreakTime = pomodoroFocusTime * 0.2;

        if (pomodoroFocus) {
            pomodoroRemaining = pomodoroFocusTime;
        }

        activeModule = "pomodoro";
        savePomodoroState();
        updatePomodoroDisplay();
    });
});

document.getElementById("pomodoroSet").addEventListener("click", () => {
    if (pomodoroRunning) {
        return;
    }

    const input = document.getElementById("pomodoroInput").value;
    let seconds = universalInputParser(input); //agora  com o nosso parser geral

    if (seconds === null || seconds <= 0) // checa por invalidos
    {
        return;
    }

    pomodoroFocusTime = seconds;
    pomodoroBreakTime = pomodoroFocusTime * 0.2;

    if (pomodoroFocus) //se tiver no focus atualiza
    {
        pomodoroRemaining = pomodoroFocusTime;
    }

    activeModule = "pomodoro"
    updatePomodoroDisplay();
    savePomodoroState();

    document.getElementById("pomodoroInput").value = "";
})

function savePomodoroState() {
    const state = {
        remaining: pomodoroRemaining,
        focus: pomodoroFocus,
        running: pomodoroRunning,
        endTime: pomodoroEndTime,
        focusTime: pomodoroFocusTime,
        breakTime: pomodoroBreakTime
    };
    localStorage.setItem("chronoPomodoroState", JSON.stringify(state));
}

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

window.toggleStopwatch = toggleStopwatch;
window.resetStopwatch = resetStopwatch;
window.markLap = markLap;
window.toggleLapHistory = toggleLapHistory;