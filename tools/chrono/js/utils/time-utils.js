export function formatDuration(ms, showCentiseconds = false) {

    if (isNaN(ms) || ms < 0) {
        ms = 0;
    }
    const totalHours = Math.floor(ms / 3600000);
    const totalMinutes = Math.floor(ms / 60000);

    const formattedMinutes = String(totalMinutes % 60).padStart(2, "0");
    const formattedSeconds = String(Math.floor(ms / 1000) % 60).padStart(2, "0");

    if (totalHours > 0 || showCentiseconds) {
        const formattedHours = String(totalHours).padStart(2, "0");
        let result = `${formattedHours}:${formattedMinutes}:${formattedSeconds}`;

        if (showCentiseconds) {
            const formmatedCent = String(Math.floor(ms / 10) % 100).padStart(2, "0");
            result += `.${formmatedCent}`;
        }
        return result;
    }
    return `${totalMinutes}:${formattedSeconds}`;
}
function isNumber(isNum) {
    return ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"].includes(String(isNum)); //calcify calling back lol (reused it)
}

function isDigits(value) {
    return value.length > 0 && value.split("").every(isNumber);
}

function isValidSeconds(value) {
    const parts = value.split(".");

    if (parts.length > 2 || !isDigits(parts[0])) {
        return false;
    }

    if (parts.length === 1) {
        return true;
    }

    if (parts[1].length >= 1 && parts[1].length <= 2 && isDigits(parts[1])) {
        return true;
    }

    return false;
}

function colonParser(value) {
    const parts = value.trim().split(":");

    if (parts.length !== 3 || !isDigits(parts[0]) || !isDigits(parts[1]) || !isValidSeconds(parts[2])) {
        return null;
    }

    const secondParts = parts[2].split(".");
    const centiseconds = secondParts.length === 2 ? Number(secondParts[1].padEnd(2, "0")) : 0;
    const min = Number(parts[1]);
    const sec = Number(secondParts[0]);

    if (min >= 60 || sec >= 60) {
        return null; // pra previnir o 25:60:60
    }

    return Number(parts[0]) * 3600 + Number(parts[1]) * 60 + Number(secondParts[0]) + centiseconds / 100;
}

function textParser(value) {
    const text = value.trim().toLowerCase();

    if (text === "") {
        return null;
    }

    const parts = text.split(" ").filter(part => part !== "");

    let totalSeconds = 0;

    for (const part of parts) {
        const unit = part[part.length - 1];
        const valueStr = part.slice(0, -1);

        if (!isDigits(valueStr)) return null;

        const amount = Number(valueStr);

        if (isNaN(amount) || amount < 0) {
            return null;
        }

        if (unit === "h") {
            totalSeconds += amount * 3600;
        }
        else if (unit === "m") {
            totalSeconds += amount * 60;
        }
        else if (unit === "s") {
            totalSeconds += amount;
        }
        else if (unit === "c") {
            totalSeconds += amount / 100;
        }
        else {
            return null;
        }
    }
    return totalSeconds;
}

export function universalInputParser(value) {
    const input = value.trim().toLowerCase();

    if (input === "") {
        return null; //previne entrada vazia
    }

    if (isDigits(input)) {
        return Number(input) * 60; //consideira minutos
    }

    if (input.includes(":")) //formato colon
    {
        const parts = input.split(":")

        //MM:SS (2 parte)
        if (parts.length === 2 && isDigits(parts[0]) && isDigits(parts[1])) {
            const minutes = Number(parts[0]);
            const seconds = Number(parts[1]);

            if (seconds >= 60) {
                return null;
            }

            return minutes * 60 + seconds;
        }

        //HH:MM:SS (3 parte)
        if (parts.length === 3) {
            return colonParser(input);
        }
    }
    return textParser(input);
}
