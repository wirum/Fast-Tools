import { formatDuration, universalInputParser } from "./utils/time-utils.js";
import { setButtonState } from "./utils/ui-utils.js";
import { playAlarm } from "./utils/audio-utils.js";

let pomodoroFocusTime = 25 * 60;
let pomodoroBreakTime = 5 * 60;

let pomodoroRemaining = pomodoroFocusTime;
let pomodoroEndTime = 0;
let pomodoroInterval = null;

let pomodoroRunning = false;
let pomodoroFocus = true;

let getCurrentTitle = () => null;
let refreshTabOwner = () => { };
let setActiveModule = () => { };

const savedPomodoro = localStorage.getItem("chronoPomodoroState");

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

updatePomodoroDisplay();



export function setPomodoroCallbacks(refreshCallback, moduleCallback, titleCallback) {
    refreshTabOwner = refreshCallback;
    setActiveModule = moduleCallback;
    getCurrentTitle = titleCallback;
}

export function savePomodoroState() {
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

export function updatePomodoroDisplay() {
    let status;
    const formatted = formatDuration(pomodoroRemaining * 1000, false)
    document.getElementById("pomodoroTime").textContent = formatted;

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

    if (pomodoroRunning && getCurrentTitle() === "pomodoro") {
        document.title = `(${formatted}) Pomodoro (${status}) - Chrono`;
    }
}

export function stopPomodoroTimer() {
    clearInterval(pomodoroInterval);
    pomodoroInterval = null;
    pomodoroRunning = false;
    setButtonState(document.getElementById("pomodoroToggle"), "play", "Start Pomodoro");
}

export function isPomodoroRunning() {
    return pomodoroRunning;
}


export function togglePomodoro() {
    setActiveModule("pomodoro");
    if (pomodoroRunning) {
        pomodoroRemaining = (pomodoroEndTime - Date.now()) / 1000;
        stopPomodoroTimer();

        if (getCurrentTitle() === "pomodoro") {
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

document.getElementById("pomodoroToggle").addEventListener("click", togglePomodoro);

export function updatePomodoro() {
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

export function resetPomodoro() {
    stopPomodoroTimer();

    pomodoroFocus = true;
    pomodoroRemaining = pomodoroFocusTime;
    pomodoroEndTime = 0;

    if (getCurrentTitle() === "pomodoro") {
        refreshTabOwner();
    }
    updatePomodoroDisplay();
    savePomodoroState()
}

document.getElementById("pomodoroReset").addEventListener("click", resetPomodoro)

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

        setActiveModule("pomodoro");
        savePomodoroState();
        updatePomodoroDisplay();
    });
});

const pomodoroInput = document.getElementById("pomodoroInput");
pomodoroInput.addEventListener("input", () => pomodoroInput.setCustomValidity(""));

document.getElementById("pomodoroSet").addEventListener("click", () => {
    if (pomodoroRunning) {
        return;
    }

    const input = pomodoroInput.value;
    let seconds = universalInputParser(input); //agora  com o nosso parser geral

    if (seconds === null || seconds <= 0) // checa por invalidos
    {
        pomodoroInput.setCustomValidity("Enter a positive duration, such as 5m or 00:00:05.");
        pomodoroInput.reportValidity();
        return;
    }

    pomodoroFocusTime = seconds;
    pomodoroBreakTime = pomodoroFocusTime * 0.2;

    if (pomodoroFocus) //se tiver no focus atualiza
    {
        pomodoroRemaining = pomodoroFocusTime;
    }

    setActiveModule("pomodoro");
    updatePomodoroDisplay();
    savePomodoroState();

    document.getElementById("pomodoroInput").value = "";
})
