import { formatDuration } from "./utils/time-utils.js";
import { setButtonState } from "./utils/ui-utils.js";

const timeDisplay = document.getElementById("timeDisplay");
const lapTimeDisplay = document.getElementById("lapTimeDisplay");
const startButton = document.getElementById("start");

let isRunning = false;
let startTime = 0;
let elapsed = 0;
let intervalId = null;

let lapHistory = [];
let lapCount = 0;
let fastestLap = null;
let slowestLap = null;

let lapElapsed = 0;
let lapStartTime = 0;

let getCurrentTitle = () => null;
let refreshTabOwner = () => { };

export function isStopwatchRunning() {
    return isRunning;
}

export function setStopwatchCallbacks(refreshCallback, titleCallback) {
    refreshTabOwner = refreshCallback;
    getCurrentTitle = titleCallback;
}

function checkLap(lap) {
    if (fastestLap == null) {
        fastestLap = lap;
    }
    else {
        if (lap < fastestLap) {
            fastestLap = lap;
        }
    }
}

function checkSlowestLap(lap) {
    if (slowestLap == null || lap > slowestLap) {
        slowestLap = lap;
    }
}

function resetLapTime(now) {
    lapElapsed = 0;
    lapStartTime = now;
    lapTimeDisplay.textContent = '00:00:00.00';
}

export function markLap() {
    if (!isRunning) {
        return;
    }

    const now = Date.now();
    let lap = lapElapsed + (now - lapStartTime);
    let lapTotal = elapsed + (now - startTime);

    resetLapTime(now);

    lapCount++;
    lapHistory.push({
        number: lapCount,
        time: lap,
        totalTime: lapTotal
    });
    localStorage.setItem("chronoLapHistory", JSON.stringify(lapHistory));
    console.log("Salvou:", localStorage.getItem("chronoLapHistory"));
    checkLap(lap);
    checkSlowestLap(lap);
    console.log("Volta mais rápida: ", formatDuration(fastestLap, true));
    renderLapHistory();
    document.querySelector("#lapTimeDisplay").style.display = "flex";
    document.querySelector(".lapDisplay").style.display = "flex";
}

export function renderLapHistory() {
    document.getElementById("laps").innerHTML = lapHistory.map(
        lap => {
            let lapClass = "";
            let lapIcon = "";

            if (lap.time === fastestLap) {
                lapClass = "fastest-lap";
                lapIcon = "↑ | ";
            }
            else if (lap.time === slowestLap) {
                lapClass = "slowest-lap";
                lapIcon = "↓ | ";
            }

            return `
                <div class="lap-row ${lapClass}">
                    ${lapIcon}Lap ${lap.number}: ${formatDuration(lap.time, true)}
                    | Total: ${formatDuration(lap.totalTime, true)}
                </div>
            `;
        }).join("");
}

export function toggleLapHistory() {
    document.querySelector(".lapDisplay").classList.toggle("collapsed");

    document.getElementById("toggleLaps").setAttribute("aria-expanded", !document.querySelector(".lapDisplay").classList.contains("collapsed"));
}

function updateStopwatch() {
    let total = 0;
    let lapTotal = lapElapsed;
    if (isRunning) {
        total = elapsed + (Date.now() - startTime);
        lapTotal += Date.now() - lapStartTime;

        const formatted = formatDuration(total, true);
        if (getCurrentTitle() === "stopwatch") {
            document.title = `(${formatted.slice(0, -3)}) Stopwatch - Chrono`;
        }
    }
    else {
        total = elapsed;
    }
    timeDisplay.textContent = formatDuration(total, true);
    lapTimeDisplay.textContent = formatDuration(lapTotal, true);
}

export function toggleStopwatch() {
    const now = Date.now();

    if (isRunning) {
        elapsed += now - startTime;
        lapElapsed += now - lapStartTime;
        isRunning = false;
        clearInterval(intervalId);
        updateStopwatch();
        setButtonState(startButton, "play", "Start stopwatch");

        if (getCurrentTitle() === "stopwatch") {
            refreshTabOwner();
        }
    }
    else {
        startTime = now;
        lapStartTime = now;
        isRunning = true;
        intervalId = setInterval(updateStopwatch, 50);
        setButtonState(startButton, "pause", "Pause stopwatch");
        refreshTabOwner();
    }
}

export function resetStopwatch() {
    console.trace("resetStopwatch chamado");
    clearInterval(intervalId);
    isRunning = false;
    lapElapsed = 0;
    lapStartTime = 0;
    lapHistory = [];
    lapCount = 0;
    fastestLap = null;
    slowestLap = null;
    timeDisplay.textContent = '00:00:00.00';
    lapTimeDisplay.textContent = '00:00:00.00';

    localStorage.removeItem("chronoLapHistory");
    elapsed = 0;
    startTime = 0;
    intervalId = null;
    document.getElementById("laps").textContent = "";
    document.querySelector("#lapTimeDisplay").style.display = "none";
    document.querySelector(".lapDisplay").style.display = "none";
    setButtonState(startButton, "play", "Start stopwatch");
    refreshTabOwner();
}

export function restoreLapHistory() {
    console.log("restoreLapHistory executou");
    const savedLaps = localStorage.getItem("chronoLapHistory");

    console.log("savedLaps:", savedLaps);
    if (savedLaps) {
        console.log("Passou pelo if");
        try {
            const parsed = JSON.parse(savedLaps);

            if (Array.isArray(parsed) && parsed.length > 0) {
                lapHistory = parsed;
                lapCount = lapHistory.length;
                fastestLap = Math.min(...lapHistory.map(lap => lap.time));
                slowestLap = Math.max(...lapHistory.map(lap => lap.time));
                renderLapHistory();

                console.log("lapDisplay:", document.querySelector(".lapDisplay").style.display);
                console.log("lapTimeDisplay:", document.querySelector("#lapTimeDisplay").style.display);
                console.log("laps:", document.getElementById("laps").innerHTML);

                document.querySelector("#lapTimeDisplay").style.display = "flex";

                document.querySelector(".lapDisplay").style.display = "flex";
                document.querySelector(".lapDisplay").classList.add("collapsed");
                document.getElementById("toggleLaps").setAttribute("aria-expanded", "false");
            }
        }
        catch {
            console.error("savedLaps inválido");
        }
    }
}