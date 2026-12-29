export default function getFullSizeUs(keys) {
    const rows = [
        {
            id: "function",
            keys: [
                "Escape", { spacer: 1 },
                "F1", "F2", "F3", "F4", { spacer: 0.5 },
                "F5", "F6", "F7", "F8", { spacer: 0.5 },
                "F9", "F10", "F11", "F12", { spacer: 0.25 },
                "PrintScreen", "ScrollLock", "Pause"
            ]
        },
        {
            id: "number",
            keys: [
                ["Backquote", { label: ["`", "~"] }],
                "Digit1", "Digit2", "Digit3", "Digit4", "Digit5",
                ["Digit6", { label: ["6", "^"] }], "Digit7", "Digit8", "Digit9", "Digit0",
                "Minus", "Equal",
                ["Backspace", { width: 2 }],
                { spacer: 0.25 },
                "Insert", "Home", "PageUp",
                { spacer: 0.25 },
                "NumLock", "NumpadDivide", "NumpadMultiply", "NumpadSubtract"
            ]
        },
        {
            id: "top",
            keys: [
                ["Tab", { width: 1.5 }],
                "KeyQ", "KeyW", "KeyE", "KeyR", "KeyT",
                "KeyY", "KeyU", "KeyI", "KeyO", "KeyP",
                ["BracketLeft", { label: ["[", "{"] }],
                ["BracketRight", { label: ["]", "}"] }],
                ["Backslash", { width: 1.5, label: ["\\", "|"] }],
                { spacer: 0.25 },
                "Delete", "End", "PageDown",
                { spacer: 0.25 },
                "Numpad7", "Numpad8", "Numpad9",
                ["NumpadAdd", { height: 2 }]
            ]
        },
        {
            id: "home",
            keys: [
                ["CapsLock", { width: 1.75 }],
                "KeyA", "KeyS", "KeyD", "KeyF", "KeyG",
                "KeyH", "KeyJ", "KeyK", "KeyL",
                ["Semicolon", { label: [";", ":"] }],
                ["Quote", { label: ["'", "\""] }],
                ["Enter", { width: 2.25 }],
                { spacer: 0.25 },
                { spacer: 3 },
                { spacer: 0.25 },
                "Numpad4", "Numpad5", "Numpad6"
            ]
        },
        {
            id: "bottom",
            keys: [
                ["ShiftLeft", { width: 2.25 }],
                "KeyZ", "KeyX", "KeyC", "KeyV", "KeyB", "KeyN", "KeyM",
                "Comma", "Period", ["Slash", { label: ["/", "?"] }],
                ["ShiftRight", { width: 2.75 }],
                { spacer: 1.25 },
                "ArrowUp",
                { spacer: 1.25 },
                "Numpad1", "Numpad2", "Numpad3",
                ["NumpadEnter", { height: 2 }]
            ]
        },
        {
            id: "modifier",
            keys: [
                ["ControlLeft", { width: 1.25 }],
                ["MetaLeft", { width: 1.25 }],
                ["AltLeft", { width: 1.25 }],
                ["Space", { width: 6.25 }],
                ["AltRight", { width: 1.25, label: "Alt" }],
                ["MetaRight", { width: 1.25 }],
                ["ContextMenu", { width: 1.25 }],
                ["ControlRight", { width: 1.25 }],
                { spacer: 0.25 },
                "ArrowLeft", "ArrowDown", "ArrowRight",
                { spacer: 0.25 },
                ["Numpad0", { width: 2 }],
                ["NumpadDecimal", { label: [".", "Del"] }]
            ]
        }
    ];

    function createKey(item) {
        if (typeof item === "object" && !Array.isArray(item)) {
            return item;
        }

        const [code, geometry = {}] = Array.isArray(item) ? item : [item];
        const definition = keys[code];

        if (!definition) {
            throw new Error(`Unknown key: ${code}`);
        }

        return {
            ...definition,
            ...geometry,
            code,
            width: geometry.width ?? 1,
            height: geometry.height ?? 1
        };
    }

    return {
        name: "Full-size (US ANSI)",
        rows: rows.map(row => ({
            ...row,
            keys: row.keys.map(createKey)
        }))
    };
}