import { apps, loadApp } from './appRegistry.js';
import { setActiveWindow, toggleDesktop, windows } from './windowManager.js';

const desktop = document.getElementById('desktop-icons');
const shortcuts = [
    ['Explorer', 'My Computer'],
    ['About Me', 'About Me'],
    ['Projects', 'My Projects'],
    ['Contact', 'Contact Me'],
    ['CV', 'My CV.pdf'],
    ['Paint', 'Paint']
];

function select(el) {
    desktop.querySelector('.selected')?.classList.remove('selected');
    el?.classList.add('selected');
}

function enableDrag(button) {
    button.addEventListener('pointerdown', event => {
        if (event.button !== 0 || event.pointerType === 'touch') return;
        const { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h } = button;
        button.setPointerCapture(event.pointerId);
        button.onpointermove = move => {
            const dx = move.clientX - event.clientX;
            const dy = move.clientY - event.clientY;
            if (Math.hypot(dx, dy) < 5) return;
            button.classList.add('dragging');
            button.style.left = `${Math.max(0, Math.min(x + dx, desktop.clientWidth - w))}px`;
            button.style.top = `${Math.max(0, Math.min(y + dy, desktop.clientHeight - h))}px`;
        };
        button.onlostpointercapture = () => {
            button.onpointermove = null;
            button.classList.remove('dragging');
        };
    });
}

function arrangeIcons() {
    for (const button of desktop.children) {
        button.style.removeProperty('left');
        button.style.removeProperty('top');
    }
}

function enableDesktopMenu() {
    const menu = document.createElement('div');
    if (!menu.showPopover) return;
    menu.id = 'desktop-menu';
    menu.popover = 'auto';
    menu.innerHTML = `
        <button data-open>Open</button>
        <button data-arrange>Line Up Icons</button>
        <button data-toggle>Show Desktop</button>
        <hr>
        <button data-reset>Restore Portfolio Windows</button>
        <button data-cv>Download CV</button>`;
    document.body.append(menu);
    let shortcut;

    desktop.addEventListener('contextmenu', event => {
        event.preventDefault();
        shortcut = event.target.closest('.desktop-icon');
        select(shortcut);
        const open = menu.querySelector('[data-open]');
        open.hidden = !shortcut;
        const toggle = menu.querySelector('[data-toggle]');
        toggle.hidden = !windows.length;
        toggle.textContent = windows.some(win => !win.minimized) ? 'Show Desktop' : 'Restore Windows';
        menu.showPopover();
        menu.style.left = Math.min(event.clientX, innerWidth - menu.offsetWidth) + 'px';
        menu.style.top = Math.min(event.clientY, desktop.clientHeight - menu.offsetHeight) + 'px';
        menu.querySelector('button:not([hidden])').focus();
    });
    menu.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (!button) return;
        menu.hidePopover();
        if (button.hasAttribute('data-open')) loadApp(shortcut.dataset.app);
        if (button.hasAttribute('data-arrange')) arrangeIcons();
        if (button.hasAttribute('data-toggle')) toggleDesktop();
        if (button.hasAttribute('data-reset')) loadApp('Portfolio');
        if (button.hasAttribute('data-cv')) loadApp('CV');
    });
    menu.addEventListener('keydown', event => {
        if (!['ArrowUp', 'ArrowDown'].includes(event.key)) return;
        const items = [...menu.querySelectorAll('button:not([hidden])')];
        const next = items.indexOf(document.activeElement) + (event.key === 'ArrowUp' ? -1 : 1);
        items[(next + items.length) % items.length].focus();
        event.preventDefault();
    });
}

export function renderDesktop() {
    shortcuts.forEach(([app, label], index) => {
        const button = document.createElement('button');
        button.className = 'desktop-icon';
        button.dataset.app = app;
        button.style.setProperty('--index', index);
        button.innerHTML = `<img src="${apps.get(app).icon}" alt="" draggable="false"><span>${label}</span>`;
        button.addEventListener('click', event => {
            select(button);
            if (event.detail === 0 || event.pointerType === 'touch') loadApp(app);
        });
        button.addEventListener('dblclick', event => {
            if (event.sourceCapabilities?.firesTouchEvents) return;
            loadApp(app);
        });
        enableDrag(button);
        desktop.append(button);
    });

    desktop.addEventListener('pointerdown', event => {
        if (event.target === desktop) {
            select(null);
            setActiveWindow(null);
        }
    });
    window.addEventListener('resize', arrangeIcons);
    enableDesktopMenu();
}
