import { renderTaskbar } from './taskbar.js';
import { closeStartMenu } from './startMenu.js';

const container = document.getElementById('window-container');
const stacked = matchMedia('(max-width: 939px), (max-height: 559px)');
export const windows = [];
export let activeWindow = null;
let nextZ = 0;
let desktopGroup = [];
const clamp = (n, min, max) => Math.max(min, Math.min(n, max));

// Keep a column of shortcuts and some of the Bliss backdrop visible around the windows.
function initialBounds(name) {
    const w = container.clientWidth;
    const h = container.clientHeight;
    const width = Math.min(w - 134, Math.round(w * 0.86), 1390);
    const height = Math.min(h - 28, Math.max(630, Math.round(h * .85)), 820);
    const x = Math.max(98, Math.round((w - width) / 2 + 33));
    const y = Math.max(10, Math.round((h - height) * .44));
    const gap = clamp(Math.round(width * .022), 16, 32);
    const offset = w > 1140 ? Math.round(gap * 1.3) : 0;
    const left = Math.round((width - gap) * .415);
    const contact = clamp(Math.round(height * .29), 159, 221);
    const space = height < 610 ? 12 : 20;

    switch (name) {
        case 'About Me':
            return [x, y, left, height - contact - space];
        case 'Contact':
            return [x + offset, y + height - contact, left - offset, contact];
        case 'Projects':
            return [x + left + gap, y + space, width - left - gap, height - space * 2];
        default: {
            const appWidth = Math.min(w - 64, name === 'Paint' ? 910 : 780);
            const appHeight = Math.min(h - 50, name === 'Paint' ? 735 : 540);
            return [Math.round((w - appWidth) / 2), Math.round((h - appHeight) / 2), appWidth, appHeight];
        }
    }
}

function position(win) {
    if (stacked.matches) return;
    const [x, y, w, h] = win.bounds ?? initialBounds(win.name);
    const width = Math.min(container.clientWidth, w);
    const height = Math.min(container.clientHeight, h);
    Object.assign(win.el.style, {
        left: `${clamp(x, 0, container.clientWidth - width)}px`,
        top: `${clamp(y, 0, container.clientHeight - height)}px`,
        width: `${width}px`,
        height: `${height}px`
    });
}

new ResizeObserver(() => windows.forEach(position)).observe(container);

function setMaximized(win, value) {
    win.maximized = value;
    win.el.classList.toggle('maximized', value);
    const button = win.el.querySelector('.maximize');
    button.title = value ? 'Restore Down' : 'Maximize';
    button.setAttribute('aria-label', button.title);
}

export function setActiveWindow(win) {
    if (win === activeWindow) return;
    if (activeWindow) activeWindow.el.classList.remove('active');
    activeWindow = win;
    if (win) {
        win.minimized = false;
        win.el.hidden = false;
        win.el.classList.add('active');
        win.el.style.zIndex = ++nextZ;
    }
    renderTaskbar();
}

export function revealWindow(win) {
    setActiveWindow(win);
    if (stacked.matches) win.el.scrollIntoView({ block: 'start' });
}

function activateNext() {
    const visible = windows.filter(win => !win.minimized);
    setActiveWindow(visible.sort((a, b) => b.el.style.zIndex - a.el.style.zIndex)[0] ?? null);
}

export function minimizeWindow(win) {
    win.minimized = true;
    win.el.hidden = true;
    if (activeWindow === win) activateNext();
    else renderTaskbar();
}

function closeWindow(win) {
    windows.splice(windows.indexOf(win), 1);
    desktopGroup = desktopGroup.filter(item => item !== win);
    win.el.remove();
    if (activeWindow === win) activateNext();
    else renderTaskbar();
}

export function toggleDesktop() {
    const visible = windows.filter(win => !win.minimized);
    if (visible.length) {
        desktopGroup = visible.sort((a, b) => a.el.style.zIndex - b.el.style.zIndex);
        desktopGroup.forEach(minimizeWindow);
    } else {
        desktopGroup.filter(win => windows.includes(win)).forEach(setActiveWindow);
        desktopGroup = [];
    }
}

export function arrangePortfolio(group) {
    for (const win of windows) {
        if (!group.includes(win)) {
            minimizeWindow(win);
            continue;
        }
        win.bounds = null;
        setMaximized(win, false);
        position(win);
    }
    setActiveWindow(group[0]);
    container.scrollTop = 0;
}

// Pointer capture keeps the drag alive across window and iframe boundaries.
function makeDraggable(win, handle, edge = '') {
    handle.addEventListener('pointerdown', event => {
        if (stacked.matches || win.maximized || event.button !== 0 || event.target.closest('button')) return;
        const { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h } = win.el;
        const maxX = container.clientWidth;
        const maxY = container.clientHeight;
        handle.setPointerCapture(event.pointerId);

        handle.onpointermove = move => {
            const dx = move.clientX - event.clientX;
            const dy = move.clientY - event.clientY;
            if (!edge) {
                win.bounds = [clamp(x + dx, 0, maxX - w), clamp(y + dy, 0, maxY - h), w, h];
            } else {
                const left = edge.includes('w') ? clamp(x + dx, 0, x + w - 315) : x;
                const top = edge.includes('n') ? clamp(y + dy, 0, y + h - 155) : y;
                const right = edge.includes('e') ? clamp(x + w + dx, x + 315, maxX) : x + w;
                const bottom = edge.includes('s') ? clamp(y + h + dy, y + 155, maxY) : y + h;
                win.bounds = [left, top, right - left, bottom - top];
            }
            position(win);
        };
        handle.onlostpointercapture = () => { handle.onpointermove = null; };
    });
}

export function createWindow(name, title, content, iconUrl) {
    const existing = windows.find(win => win.name === name);
    if (existing) {
        revealWindow(existing);
        return existing;
    }

    const el = document.createElement('section');
    el.className = 'window';
    el.dataset.app = name;
    el.setAttribute('aria-label', title);
    el.innerHTML = `
        <header class="title-bar">
            <img class="window-icon" src="${iconUrl}" alt="">
            <span class="title-text">${title}</span>
            <div class="title-buttons">
                <button class="minimize" aria-label="Minimize" title="Minimize"><img src="Windows XP Icons/Minimize.png" alt=""></button>
                <button class="maximize" aria-label="Maximize" title="Maximize"><img src="Windows XP Icons/Maximize.png" alt=""></button>
                <button class="close" aria-label="Close" title="Close"><img src="Windows XP Icons/Exit.png" alt=""></button>
            </div>
        </header>
        <iframe class="content-area" title="${title}" src="${content}"></iframe>`;
    const frame = el.querySelector('iframe');
    const win = { name, title, iconUrl, el, frame, minimized: false, maximized: false };
    const activate = () => {
        closeStartMenu();
        setActiveWindow(win);
    };
    el.addEventListener('pointerdown', activate);
    frame.addEventListener('load', () => {
        frame.contentDocument?.addEventListener('pointerdown', activate, true);
        frame.contentDocument?.addEventListener('focusin', activate);
    });

    const bar = el.querySelector('.title-bar');
    const maximize = () => {
        setMaximized(win, !win.maximized);
        revealWindow(win);
    };
    bar.querySelector('.minimize').onclick = () => minimizeWindow(win);
    bar.querySelector('.maximize').onclick = maximize;
    bar.querySelector('.close').onclick = () => closeWindow(win);
    bar.ondblclick = event => {
        if (!event.target.closest('button')) maximize();
    };
    makeDraggable(win, bar);
    for (const edge of ['n', 's', 'w', 'e', 'nw', 'ne', 'sw', 'se']) {
        const handle = document.createElement('div');
        handle.className = `resize ${edge}`;
        makeDraggable(win, handle, edge);
        el.append(handle);
    }

    windows.push(win);
    container.append(el);
    position(win);
    revealWindow(win);
    return win;
}
