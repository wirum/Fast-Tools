/* Claude's keyboard */
(() => {
    // [code, legend "shift|base|altgr", x, row, width, height, accessible name]
    const K = [];
    const add = (code, legend, x, y, w = 1, h = 1, name) => K.push({ code, legend, x, y, w, h, name });
    const run = (list, x, y) => list.forEach(([c, l, w = 1, n]) => { add(c, l, x, y, w, 1, n); x += w; });
    const letters = s => [...s].map(c => ['Key' + c, c]);

    // Function row
    add('Escape', 'Esc', 0, 0, 1, 1, 'Escape');
    for (let i = 1; i <= 12; i++) add('F' + i, 'F' + i, 2 + (i - 1) + Math.floor((i - 1) / 4) * .5, 0);
    run([['PrintScreen', 'PrtSc', 1, 'Print Screen'], ['ScrollLock', 'ScrLk', 1, 'Scroll Lock'], ['Pause', 'Pause']], 15.25, 0);

    // Main block
    run([['Backquote', '"|\''], ['Digit1', '!|1|¹'], ['Digit2', '@|2|²'], ['Digit3', '#|3|³'], ['Digit4', '$|4|£'],
    ['Digit5', '%|5|¢'], ['Digit6', '¨|6|¬'], ['Digit7', '&|7'], ['Digit8', '*|8'], ['Digit9', '(|9'], ['Digit0', ')|0'],
    ['Minus', '_|-'], ['Equal', '+|=|§'], ['Backspace', '⌫ Backspace', 2, 'Backspace']], 0, 1);
    const q = letters('QWERTYUIOP');
    q[0][1] = 'Q||/'; q[1][1] = 'W||?'; q[2][1] = 'E||°';
    run([['Tab', '↹ Tab', 1.5, 'Tab'], ...q, ['BracketLeft', '`|´'], ['BracketRight', '{|[|ª']], 0, 2);
    add('Enter', '↵ Enter', 13.5, 2, 1.5, 2, 'Enter');
    run([['CapsLock', 'Caps Lock', 1.75], ...letters('ASDFGHJKL'), ['Semicolon', 'Ç', 1, 'C cedilla'],
    ['Quote', '^|~'], ['Backslash', '}|]|º']], 0, 3);
    run([['ShiftLeft', '⇧ Shift', 1.25, 'Left Shift'], ['IntlBackslash', '||\\'], ...letters('ZXCVBNM'),
    ['Comma', '<|,'], ['Period', '>|.'], ['Slash', ':|;'], ['IntlRo', '?|/|°'], ['ShiftRight', '⇧ Shift', 1.75, 'Right Shift']], 0, 4);
    // "|\" uses the separator character itself, so set it explicitly
    K.find(k => k.code === 'IntlBackslash').legend = ['|', '\\'];
    run([['ControlLeft', 'Ctrl', 1.25, 'Left Control'], ['MetaLeft', '⊞ Win', 1.25, 'Left Windows'], ['AltLeft', 'Alt', 1.25, 'Left Alt'],
    ['Space', '', 6.25, 'Space'], ['AltRight', 'Alt Gr', 1.25], ['MetaRight', '⊞ Win', 1.25, 'Right Windows'],
    ['ContextMenu', '☰', 1.25, 'Context menu'], ['ControlRight', 'Ctrl', 1.25, 'Right Control']], 0, 5);

    // Navigation and arrows
    run([['Insert', 'Ins', 1, 'Insert'], ['Home', 'Home'], ['PageUp', 'PgUp', 1, 'Page Up']], 15.25, 1);
    run([['Delete', 'Del', 1, 'Delete'], ['End', 'End'], ['PageDown', 'PgDn', 1, 'Page Down']], 15.25, 2);
    add('ArrowUp', '↑', 16.25, 4, 1, 1, 'Up arrow');
    run([['ArrowLeft', '←', 1, 'Left arrow'], ['ArrowDown', '↓', 1, 'Down arrow'], ['ArrowRight', '→', 1, 'Right arrow']], 15.25, 5);

    // Numeric keypad
    const n = d => ['Numpad' + d, String(d), 1, 'Numpad ' + d];
    run([['NumLock', 'Num Lock'], ['NumpadDivide', '/', 1, 'Numpad divide'], ['NumpadMultiply', '*', 1, 'Numpad multiply'], ['NumpadSubtract', '-', 1, 'Numpad subtract']], 18.5, 1);
    run([n(7), n(8), n(9), ['NumpadAdd', '+', 1, 'Numpad add']], 18.5, 2);
    run([n(4), n(5), n(6), ['NumpadComma', '.', 1, 'Numpad period']], 18.5, 3);
    run([n(1), n(2), n(3)], 18.5, 4);
    add('NumpadEnter', 'Enter', 21.5, 4, 1, 2, 'Numpad Enter');
    run([['Numpad0', '0', 2, 'Numpad 0'], ['NumpadDecimal', ',', 1, 'Numpad comma']], 18.5, 5);

    const root = document.querySelector('.keyboard');
    if (!root) return;
    const board = document.createElement('div');
    board.className = 'kb';
    board.setAttribute('role', 'group');
    board.setAttribute('aria-label', 'Brazilian ABNT2 keyboard');
    const els = new Map();

    for (const k of K) {
        const el = document.createElement('div');
        el.id = 'key-' + k.code;
        el.className = 'key';
        el.dataset.code = k.code;
        el.style.gridColumn = `${k.x * 4 + 1} / span ${k.w * 4}`;
        el.style.gridRow = `${k.y ? k.y + 2 : 1} / span ${k.h}`;
        const parts = Array.isArray(k.legend) ? k.legend : k.legend.split('|');
        const name = k.name || parts.filter(Boolean).join(' ');
        el.dataset.name = name;
        el.setAttribute('role', 'img');
        el.setAttribute('aria-label', name);
        if (k.code === 'Enter') {
            el.innerHTML = '<svg viewBox="0 0 150 200" preserveAspectRatio="none" aria-hidden="true"><path d="M3 3H147V197H28V97H3Z"/></svg>';
        }
        const slots = parts.length === 1 ? ['single'] : ['top', 'base', 'alt'];
        parts.forEach((text, i) => {
            if (!text) return;
            const s = document.createElement('span');
            s.className = slots[i];
            s.textContent = text;
            s.setAttribute('aria-hidden', 'true');
            el.append(s);
        });
        els.set(k.code, el);
        board.append(el);
    }
    root.replaceChildren(board);

    const set = (code, pressed) => {
        const el = els.get(code);
        if (!el) return false;
        el.classList.toggle('is-pressed', pressed);
        if (pressed) {
            el.classList.add('is-tested');
            el.setAttribute('aria-label', el.dataset.name + ', tested');
        }
        return true;
    };
    window.KeyCheckKeyboard = {
        press: code => set(code, true),
        release: code => set(code, false),
        reset: () => els.forEach(el => {
            el.classList.remove('is-pressed', 'is-tested');
            el.setAttribute('aria-label', el.dataset.name);
        })
    };

    addEventListener('keydown', e => { if (set(e.code, true)) e.preventDefault(); });
    addEventListener('keyup', e => {
        // Windows sends only keyup for Print Screen
        if (e.code === 'PrintScreen') set(e.code, true);
        if (set(e.code, false)) e.preventDefault();
    });
    addEventListener('blur', () => els.forEach(el => el.classList.remove('is-pressed')));
})();