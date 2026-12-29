export default function get75Us(keys) {
    const rows = [
        {
            id: "function",
            keys: [
                "Escape",
                "F1", "F2", "F3", "F4",
                "F5", "F6", "F7", "F8",
                "F9", "F10", "F11", "F12",
                "PrintScreen", "Insert", "Delete"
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
                "Home"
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
                "PageUp"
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
                "PageDown"
            ]
        },
        {
            id: "bottom",
            keys: [
                ["ShiftLeft", { width: 2.25 }],
                "KeyZ", "KeyX", "KeyC", "KeyV", "KeyB", "KeyN", "KeyM",
                "Comma", "Period", ["Slash", { label: ["/", "?"] }],
                ["ShiftRight", { width: 1.75 }],
                "ArrowUp",
                "End"
            ]
        },
        {
            id: "modifier",
            keys: [
                ["ControlLeft", { width: 1.25 }],
                ["MetaLeft", { width: 1.25 }],
                ["AltLeft", { width: 1.25 }],
                ["Space", { width: 6.25 }],
                ["AltRight", { width: 1.5, label: "Alt" }],
                ["ControlRight", { width: 1.5 }],
                "ArrowLeft", "ArrowDown", "ArrowRight"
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
        name: "75% (US ANSI)",
        rows: rows.map(row => ({
            ...row,
            keys: row.keys.map(createKey)
        }))
    };
}