import getFullSizeAbnt2 from "../layouts/full-size-abnt2.js";
import getTklAbnt2 from "../layouts/tkl-abnt2.js";
import getFullSizeUs from "../layouts/full-size-us.js";
import getTklUs from "../layouts/tkl-us.js";
import get75Us from "../layouts/75-us.js";
import get75Abnt2 from "../layouts/75-abnt2.js";
import getFullSizeIso from "../layouts/full-size-iso.js";
import getTklIso from "../layouts/tkl-iso.js";
import get75Iso from "../layouts/75-iso.js";

const keyboard = document.querySelector(".keyboard");
const lastKeyDisplay = document.querySelector("#lastKey");
const layoutSelector = document.querySelector("#keyboard-layout");

const clearHistoryButton = document.querySelector("#clearHistory");

clearHistoryButton.addEventListener("click", () => {
    document.querySelectorAll(".key.is-tested").forEach(element => {
        element.classList.remove("is-tested");
    });
});

async function loadKeyboard() {
    try {
        const response = await fetch("./data/keys.json");

        if (!response.ok) {
            throw new Error("Failed to load keyboard data.");
        }

        const keys = await response.json();
        const layouts = {
            "full-size-abnt2": getFullSizeAbnt2,
            "tkl-abnt2": getTklAbnt2,
            "full-size-us": getFullSizeUs,
            "tkl-us": getTklUs,
            "75-us": get75Us,
            "75-abnt2": get75Abnt2,
            "75-iso": get75Iso,
            "full-size-iso": getFullSizeIso,
            "tkl-iso": getTklIso,
        };

        renderKeyboard(layouts[layoutSelector.value](keys));
    } catch (error) {
        console.error("Failed to initialize KeyCheck:", error);
    }
}

layoutSelector.addEventListener("change", loadKeyboard);

function createElement(key) {
    const element = document.createElement("div");

    if (key.spacer !== undefined) {
        element.classList.add("keyboard-spacer");
        element.style.setProperty("--w", key.spacer);
        return element;
    }

    element.id = `key-${key.code}`;
    element.classList.add("key");
    element.dataset.code = key.code;
    element.dataset.group = key.group;
    element.style.setProperty("--w", key.width);
    element.style.setProperty("--h", key.height);

    [key.label].flat().forEach(text => {
        const label = document.createElement("span");
        label.textContent = text;
        element.appendChild(label);
    });

    return element;
}

function renderKeyboard(layout) {
    const container = document.querySelector(".keyboard-container");
    const previousWidth = container.getBoundingClientRect().width;

    container.getAnimations().forEach(animation => animation.cancel());
    container.classList.remove("is-resizing");

    keyboard.innerHTML = "";

    layout.rows.forEach(row => {
        const rowElement = document.createElement("div");
        rowElement.classList.add("keyboard-row");
        rowElement.dataset.row = row.id;
        rowElement.append(...row.keys.map(createElement));
        keyboard.appendChild(rowElement);
    });

    const newWidth = container.getBoundingClientRect().width;

    container.classList.add("is-resizing");

    const animation = container.animate(
        [
            { width: `${previousWidth}px` },
            { width: `${newWidth}px` }
        ],
        {
            duration: 450,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)"
        }
    );

    animation.onfinish = () => container.classList.remove("is-resizing");
}

function setPressed(event, pressed) {
    const element = document.getElementById(`key-${event.code}`);
    if (!element) return;

    if (event.code === "AltRight" && pressed) {
        document.getElementById("key-ControlLeft")?.classList.remove("is-pressed");
    }

    if (event.code === "ControlLeft") {
        const altRight = document.getElementById("key-AltRight");

        if (altRight?.classList.contains("is-pressed")) {
            return;
        }
    }

    event.preventDefault();
    element.classList.toggle("is-pressed", pressed);

    if (pressed) element.classList.add("is-tested");
}

let lastControl = null;

window.addEventListener("keydown", event => {
    lastKeyDisplay.textContent = `Last key pressed: ${event.key}`;
    if (event.code === "ControlLeft") {
        const element = document.getElementById("key-ControlLeft");

        // Guarda o estado anterior ao evento
        lastControl = element && {
            element,
            time: event.timeStamp,
            pressed: element.classList.contains("is-pressed"),
            tested: element.classList.contains("is-tested")
        };
    } else {
        // Desfaz o Ctrl sintético que o Windows envia antes do AltGr
        if (event.code === "AltRight" && event.key === "AltGraph"
            && lastControl && event.timeStamp - lastControl.time < 100) {
            lastControl.element.classList.toggle("is-pressed", lastControl.pressed);
            lastControl.element.classList.toggle("is-tested", lastControl.tested);
        }

        lastControl = null;
    }

    setPressed(event, true);
});

window.addEventListener("keyup", event => {
    // O Windows envia só o keyup para o Print Screen
    if (event.code === "PrintScreen") setPressed(event, true);
    setPressed(event, false);
});

window.addEventListener("blur", () => {
    document.querySelectorAll(".key.is-pressed")
        .forEach(element => element.classList.remove("is-pressed"));
});

loadKeyboard();