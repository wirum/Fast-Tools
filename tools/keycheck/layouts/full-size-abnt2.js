export default function getFullSizeAbnt2(keys) {
    const rows = [
        {
            id: "function",
            offset: 0,
            keys: [
                "Escape",
                { spacer: 1 },
                "F1", "F2", "F3", "F4",
                { spacer: 0.5 },
                "F5", "F6", "F7", "F8",
                { spacer: 0.5 },
                "F9", "F10", "F11", "F12",
                { spacer: 0.5 },
                "PrintScreen", "ScrollLock", "Pause"
            ]
        }
    ];

    return {
        name: "Full-size (ABNT2)",
        rows: rows.map(row => ({
            ...row,
            keys: row.keys.map(item => {
                if (typeof item === "object") {
                    return item;
                }

                const definition = keys[item];

                if (!definition) {
                    throw new Error(`Unknown key: ${item}`);
                }

                return {
                    ...definition,
                    code: item,
                    width: 1,
                    height: 1
                };
            })
        }))
    };
}