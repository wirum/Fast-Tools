/* Claude's keyboard */
/* KeyCheck: full-size ABNT2 keyboard, rendered into .keyboard */
(() => {
    // ---------------------------------------------------------------------------
    // Layout data
    // Positions and sizes are in key units. Row 0 is the function row.
    // Legends are [single] or [shifted, base, altGr].
    // ---------------------------------------------------------------------------

    const keyLayout = [];

    function addKey(code, legend, column, row, options = {}) {
        const { width = 1, height = 1, accessibleName } = options;
        keyLayout.push({ code, legend, column, row, width, height, accessibleName });
    }

    // Places keys side by side. Each entry is [code, legend, options].
    function addRow(startColumn, row, entries) {
        let column = startColumn;

        for (const [code, legend, options = {}] of entries) {
            addKey(code, legend, column, row, options);
            column += options.width || 1;
        }
    }

    function createLetterEntries(letters) {
        return [...letters].map((letter) => ['Key' + letter, [letter]]);
    }

    function createNumpadDigitEntry(digit) {
        return ['Numpad' + digit, [String(digit)], { accessibleName: 'Numpad ' + digit }];
    }

    // Function row
    addKey('Escape', ['Esc'], 0, 0, { accessibleName: 'Escape' });

    for (let number = 1; number <= 12; number++) {
        const completedGroups = Math.floor((number - 1) / 4);
        const column = 2 + (number - 1) + completedGroups * 0.5;
        addKey('F' + number, ['F' + number], column, 0);
    }

    addRow(15.25, 0, [
        ['PrintScreen', ['PrtSc'], { accessibleName: 'Print Screen' }],
        ['ScrollLock', ['ScrLk'], { accessibleName: 'Scroll Lock' }],
        ['Pause', ['Pause']],
    ]);

    // Number row
    addRow(0, 1, [
        ['Backquote', ['"', "'"]],
        ['Digit1', ['!', '1', '¹']],
        ['Digit2', ['@', '2', '²']],
        ['Digit3', ['#', '3', '³']],
        ['Digit4', ['$', '4', '£']],
        ['Digit5', ['%', '5', '¢']],
        ['Digit6', ['¨', '6', '¬']],
        ['Digit7', ['&', '7']],
        ['Digit8', ['*', '8']],
        ['Digit9', ['(', '9']],
        ['Digit0', [')', '0']],
        ['Minus', ['_', '-']],
        ['Equal', ['+', '=', '§']],
        ['Backspace', ['⌫ Backspace'], { width: 2, accessibleName: 'Backspace' }],
    ]);

    // Top letter row
    addRow(0, 2, [
        ['Tab', ['↹ Tab'], { width: 1.5, accessibleName: 'Tab' }],
        ['KeyQ', ['Q', '', '/']],
        ['KeyW', ['W', '', '?']],
        ['KeyE', ['E', '', '°']],
        ...createLetterEntries('RTYUIOP'),
        ['BracketLeft', ['`', '´']],
        ['BracketRight', ['{', '[', 'ª']],
    ]);

    // Enter spans two rows. It must stay before Backslash in this list,
    // so that Backslash is drawn on top of the Enter key's empty notch.
    addKey('Enter', ['↵ Enter'], 13.5, 2, { width: 1.5, height: 2, accessibleName: 'Enter' });

    // Home row
    addRow(0, 3, [
        ['CapsLock', ['Caps Lock'], { width: 1.75 }],
        ...createLetterEntries('ASDFGHJKL'),
        ['Semicolon', ['Ç'], { accessibleName: 'C cedilla' }],
        ['Quote', ['^', '~']],
        ['Backslash', ['}', ']', 'º']],
    ]);

    // Bottom letter row
    addRow(0, 4, [
        ['ShiftLeft', ['⇧ Shift'], { width: 1.25, accessibleName: 'Left Shift' }],
        ['IntlBackslash', ['|', '\\']],
        ...createLetterEntries('ZXCVBNM'),
        ['Comma', ['<', ',']],
        ['Period', ['>', '.']],
        ['Slash', [':', ';']],
        ['IntlRo', ['?', '/', '°']],
        ['ShiftRight', ['⇧ Shift'], { width: 1.75, accessibleName: 'Right Shift' }],
    ]);

    // Modifier row
    addRow(0, 5, [
        ['ControlLeft', ['Ctrl'], { width: 1.25, accessibleName: 'Left Control' }],
        ['MetaLeft', ['⊞ Win'], { width: 1.25, accessibleName: 'Left Windows' }],
        ['AltLeft', ['Alt'], { width: 1.25, accessibleName: 'Left Alt' }],
        ['Space', [''], { width: 6.25, accessibleName: 'Space' }],
        ['AltRight', ['Alt Gr'], { width: 1.25 }],
        ['MetaRight', ['⊞ Win'], { width: 1.25, accessibleName: 'Right Windows' }],
        ['ContextMenu', ['☰'], { width: 1.25, accessibleName: 'Context menu' }],
        ['ControlRight', ['Ctrl'], { width: 1.25, accessibleName: 'Right Control' }],
    ]);

    // Navigation and arrows
    addRow(15.25, 1, [
        ['Insert', ['Ins'], { accessibleName: 'Insert' }],
        ['Home', ['Home']],
        ['PageUp', ['PgUp'], { accessibleName: 'Page Up' }],
    ]);

    addRow(15.25, 2, [
        ['Delete', ['Del'], { accessibleName: 'Delete' }],
        ['End', ['End']],
        ['PageDown', ['PgDn'], { accessibleName: 'Page Down' }],
    ]);

    addKey('ArrowUp', ['↑'], 16.25, 4, { accessibleName: 'Up arrow' });

    addRow(15.25, 5, [
        ['ArrowLeft', ['←'], { accessibleName: 'Left arrow' }],
        ['ArrowDown', ['↓'], { accessibleName: 'Down arrow' }],
        ['ArrowRight', ['→'], { accessibleName: 'Right arrow' }],
    ]);

    // Numeric keypad
    addRow(18.5, 1, [
        ['NumLock', ['Num Lock']],
        ['NumpadDivide', ['/'], { accessibleName: 'Numpad divide' }],
        ['NumpadMultiply', ['*'], { accessibleName: 'Numpad multiply' }],
        ['NumpadSubtract', ['-'], { accessibleName: 'Numpad subtract' }],
    ]);

    addRow(18.5, 2, [
        createNumpadDigitEntry(7),
        createNumpadDigitEntry(8),
        createNumpadDigitEntry(9),
        ['NumpadAdd', ['+'], { accessibleName: 'Numpad add' }],
    ]);

    addRow(18.5, 3, [
        createNumpadDigitEntry(4),
        createNumpadDigitEntry(5),
        createNumpadDigitEntry(6),
        ['NumpadComma', ['.'], { accessibleName: 'Numpad period' }],
    ]);

    addRow(18.5, 4, [
        createNumpadDigitEntry(1),
        createNumpadDigitEntry(2),
        createNumpadDigitEntry(3),
    ]);

    addKey('NumpadEnter', ['Enter'], 21.5, 4, { height: 2, accessibleName: 'Numpad Enter' });

    addRow(18.5, 5, [
        ['Numpad0', ['0'], { width: 2, accessibleName: 'Numpad 0' }],
        ['NumpadDecimal', [','], { accessibleName: 'Numpad comma' }],
    ]);

    // ---------------------------------------------------------------------------
    // DOM generation
    // ---------------------------------------------------------------------------

    const ENTER_SHAPE =
        '<svg viewBox="0 0 150 200" preserveAspectRatio="none" aria-hidden="true">' +
        '<path d="M3 3H147V197H28V97H3Z"/></svg>';

    function createLegendElement(text, className) {
        const legendElement = document.createElement('span');
        legendElement.className = className;
        legendElement.textContent = text;
        legendElement.setAttribute('aria-hidden', 'true');
        return legendElement;
    }

    function createKeyElement(key) {
        const keyElement = document.createElement('div');
        keyElement.id = 'key-' + key.code;
        keyElement.className = 'key';
        keyElement.dataset.code = key.code;

        // The CSS grid has 4 columns per key unit, and a spacer as its second row.
        const gridRow = key.row === 0 ? 1 : key.row + 2;
        keyElement.style.gridColumn = `${key.column * 4 + 1} / span ${key.width * 4}`;
        keyElement.style.gridRow = `${gridRow} / span ${key.height}`;

        const accessibleName = key.accessibleName || key.legend.filter(Boolean).join(' ');
        keyElement.dataset.name = accessibleName;
        keyElement.setAttribute('role', 'img');
        keyElement.setAttribute('aria-label', accessibleName);

        if (key.code === 'Enter') {
            keyElement.innerHTML = ENTER_SHAPE;
        }

        const classNames = key.legend.length === 1 ? ['single'] : ['top', 'base', 'alt'];

        key.legend.forEach((text, index) => {
            if (text) {
                keyElement.append(createLegendElement(text, classNames[index]));
            }
        });

        return keyElement;
    }

    // Draws the keyboard and returns its key elements, indexed by code.
    function renderKeyboard(container) {
        const board = document.createElement('div');
        board.className = 'kb';
        board.setAttribute('role', 'group');
        board.setAttribute('aria-label', 'Brazilian ABNT2 keyboard');

        const keyElements = new Map();

        for (const key of keyLayout) {
            const keyElement = createKeyElement(key);
            keyElements.set(key.code, keyElement);
            board.append(keyElement);
        }

        container.replaceChildren(board);
        return keyElements;
    }

    // ---------------------------------------------------------------------------
    // Key state and public API
    // ---------------------------------------------------------------------------

    function createKeyboardApi(keyElements) {
        // Returns false when the code is not on this keyboard.
        function setPressed(code, isPressed) {
            const keyElement = keyElements.get(code);

            if (!keyElement) {
                return false;
            }

            keyElement.classList.toggle('is-pressed', isPressed);

            if (isPressed) {
                keyElement.classList.add('is-tested');
                keyElement.setAttribute('aria-label', keyElement.dataset.name + ', tested');
            }

            return true;
        }

        function press(code) {
            return setPressed(code, true);
        }

        function release(code) {
            return setPressed(code, false);
        }

        function reset() {
            keyElements.forEach((keyElement) => {
                keyElement.classList.remove('is-pressed', 'is-tested');
                keyElement.setAttribute('aria-label', keyElement.dataset.name);
            });
        }

        return { press, release, reset };
    }

    // ---------------------------------------------------------------------------
    // Keyboard event detection
    // ---------------------------------------------------------------------------

    function listenForKeyboardEvents(keyboardApi, keyElements) {
        function handleKeyDown(event) {
            if (keyboardApi.press(event.code)) {
                event.preventDefault();
            }
        }

        function handleKeyUp(event) {
            // Windows sends only keyup for Print Screen
            if (event.code === 'PrintScreen') {
                keyboardApi.press(event.code);
            }

            if (keyboardApi.release(event.code)) {
                event.preventDefault();
            }
        }

        // Keyup events are lost while the window is not focused.
        function handleWindowBlur() {
            keyElements.forEach((keyElement) => keyElement.classList.remove('is-pressed'));
        }

        addEventListener('keydown', handleKeyDown);
        addEventListener('keyup', handleKeyUp);
        addEventListener('blur', handleWindowBlur);
    }

    // ---------------------------------------------------------------------------
    // Startup
    // ---------------------------------------------------------------------------

    const container = document.querySelector('.keyboard');

    if (!container) {
        return;
    }

    const keyElements = renderKeyboard(container);
    const keyboardApi = createKeyboardApi(keyElements);

    window.KeyCheckKeyboard = keyboardApi;
    listenForKeyboardEvents(keyboardApi, keyElements);
})();