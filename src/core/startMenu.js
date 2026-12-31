import { loadApp } from './appRegistry.js';

let isMenuOpen = false;
let inertElements = [];
const icon = (name) => new URL(`../../Windows XP Icons/${name}.png`, import.meta.url).href;
const startMenu = document.createElement('nav');
startMenu.id = 'start-menu';
startMenu.hidden = true;
startMenu.setAttribute('aria-label', 'Start menu');
startMenu.setAttribute('role', 'menu');
document.body.appendChild(startMenu);
const sessionOverlay = document.createElement('div');
sessionOverlay.id = 'xp-session-overlay';
sessionOverlay.hidden = true;
sessionOverlay.setAttribute('role', 'dialog');
sessionOverlay.setAttribute('aria-modal', 'true');
sessionOverlay.setAttribute('aria-labelledby', 'xp-session-title');
document.body.appendChild(sessionOverlay);

function menuButton(label, image, action, detail = '', extraClass = '') {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `xp-menu-item ${extraClass}`.trim();
    button.setAttribute('role', 'menuitem');
    const img = document.createElement('img');
    img.src = icon(image);
    img.alt = '';
    img.draggable = false;
    const text = document.createElement('span');
    text.className = 'xp-menu-label';
    const title = document.createElement('span');
    title.textContent = label;
    text.appendChild(title);
    if (detail) {
        const description = document.createElement('small');
        description.textContent = detail;
        text.appendChild(description);
    }
    button.append(img, text);
    if (action) button.addEventListener('click', action);
    return button;
}

function launch(name) {
    closeStartMenu();
    loadApp(name);
}
function separator() {
    const line = document.createElement('div');
    line.className = 'xp-menu-separator';
    line.setAttribute('role', 'separator');
    return line;
}
startMenu.innerHTML = `<div class="xp-menu-header"><img src="${icon('User Accounts')}" alt=""><span>Kevin Pramudya Mahardika</span></div>
    <div class="xp-menu-columns"><div class="xp-menu-programs" role="group" aria-label="Programs"></div><div class="xp-menu-places" role="group" aria-label="Portfolio and tools"></div></div>
    <div class="xp-menu-footer" role="group" aria-label="Session"></div>`;
const programs = startMenu.querySelector('.xp-menu-programs');
const places = startMenu.querySelector('.xp-menu-places');
const footer = startMenu.querySelector('.xp-menu-footer');
programs.append(
    menuButton('Internet', 'Explorer', () => launch('Projects'), 'Explore my projects', 'xp-menu-featured'),
    menuButton('E-mail', 'Email', () => launch('Contact'), 'Get in touch', 'xp-menu-featured'),
    separator(),
    menuButton('About Me', 'User Accounts', () => launch('About Me')),
    menuButton('My Projects', 'Briefcase', () => launch('Projects')),
    menuButton('Download CV', 'Generic Text Document', () => launch('CV')),
    menuButton('Paint', 'Paint', () => launch('Paint')),
    menuButton('GitHub', 'github', () => {
        closeStartMenu();
        window.open('https://github.com/RaidToaster', '_blank', 'noopener,noreferrer');
    }),
);
const allPrograms = menuButton('All Programs', 'Folder Opened', null, '', 'xp-menu-all');
allPrograms.setAttribute('aria-haspopup', 'menu');
allPrograms.setAttribute('aria-expanded', 'false');
allPrograms.setAttribute('aria-controls', 'xp-all-programs');
const arrow = document.createElement('span');
arrow.className = 'xp-menu-arrow';
arrow.setAttribute('aria-hidden', 'true');
allPrograms.appendChild(arrow);
const flyout = document.createElement('div');
flyout.id = 'xp-all-programs';
flyout.className = 'xp-menu-flyout';
flyout.setAttribute('role', 'menu');
flyout.setAttribute('aria-label', 'All Programs');
flyout.hidden = true;
[
    ['About Me', 'User Accounts', 'About Me'],
    ['My Projects', 'Briefcase', 'Projects'],
    ['Contact Me', 'Email', 'Contact'],
    ['Download CV', 'Generic Text Document', 'CV'],
    ['My Computer', 'My Computer', 'Explorer'],
    ['Paint', 'Paint', 'Paint'],
    ['Restore Desktop', 'Folder View', 'Portfolio'],
].forEach(([label, image, app]) => flyout.appendChild(menuButton(label, image, () => launch(app))));
const allProgramsGroup = document.createElement('div');
allProgramsGroup.className = 'xp-menu-all-group';
allProgramsGroup.append(allPrograms, flyout);
programs.append(separator(), allProgramsGroup);
function setFlyout(open, focus = false) {
    flyout.hidden = !open;
    allPrograms.setAttribute('aria-expanded', String(open));
    if (open && focus) flyout.querySelector('button').focus();
}
allPrograms.addEventListener('click', () => setFlyout(true));
allPrograms.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') setFlyout(true);
});
startMenu.addEventListener('pointerover', (event) => {
    if (event.target.closest('.xp-menu-item') && !allProgramsGroup.contains(event.target)) setFlyout(false);
});
places.append(
    menuButton('My Documents', 'My Documents', () => launch('Documents'), '', 'xp-menu-bold'),
    menuButton('My Projects', 'My Pictures', () => launch('Projects'), '', 'xp-menu-bold'),
    menuButton('My Résumé', 'Generic Text Document', () => launch('CV'), '', 'xp-menu-bold'),
    menuButton('My Computer', 'My Computer', () => launch('Explorer'), '', 'xp-menu-bold'),
    separator(),
    menuButton('Contact Me', 'Email', () => launch('Contact')),
    menuButton('Restore Desktop', 'Folder View', () => launch('Portfolio')),
    separator(),
    menuButton('Help and Support', 'Help and Support', () => showOverlay('help')),
    menuButton('Run…', 'Run', () => showOverlay('run')),
);
footer.append(
    menuButton('Log Off', 'Logout', () => showOverlay('logoff')),
    menuButton('Turn Off Computer', 'Power', () => showOverlay('power')),
);
function syncStartButton() {
    document.querySelector('.start-button')?.setAttribute('aria-expanded', String(isMenuOpen));
}
function closeStartMenu(restoreFocus = false) {
    isMenuOpen = false;
    startMenu.hidden = true;
    setFlyout(false);
    syncStartButton();
    if (restoreFocus) document.querySelector('.start-button')?.focus();
}
function toggleStartMenu() {
    if (!sessionOverlay.hidden) return;
    if (isMenuOpen) { closeStartMenu(true); return; }
    isMenuOpen = true;
    startMenu.hidden = false;
    syncStartButton();
    programs.querySelector('button').focus();
}
function visibleMenuButtons(container = startMenu) {
    return [...container.querySelectorAll('[role="menuitem"]')].filter((button) => !button.closest('[hidden]'));
}
startMenu.addEventListener('keydown', (event) => {
    const current = document.activeElement;
    const inFlyout = flyout.contains(current);
    const buttons = visibleMenuButtons(inFlyout ? flyout : startMenu).filter((button) => inFlyout || !flyout.contains(button));
    const index = buttons.indexOf(current);
    let next;
    if (event.key === 'ArrowDown') next = buttons[(index + 1) % buttons.length];
    if (event.key === 'ArrowUp') next = buttons[(index - 1 + buttons.length) % buttons.length];
    if (event.key === 'Home') next = buttons[0];
    if (event.key === 'End') next = buttons[buttons.length - 1];
    if (event.key === 'ArrowRight') {
        if (current === allPrograms) { setFlyout(true, true); event.preventDefault(); return; }
        if (programs.contains(current) && !inFlyout) next = places.querySelector('button');
    }
    if (event.key === 'ArrowLeft') {
        if (inFlyout) { setFlyout(false); next = allPrograms; }
        else if (places.contains(current)) next = programs.querySelector('button');
    }
    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey && event.key !== ' ') {
        const ordered = [...buttons.slice(index + 1), ...buttons.slice(0, index + 1)];
        next = ordered.find((button) => button.textContent.trim().toLowerCase().startsWith(event.key.toLowerCase()));
    }
    if (next) { event.preventDefault(); next.focus(); }
});
document.addEventListener('pointerdown', (event) => {
    if (isMenuOpen && !startMenu.contains(event.target) && !event.target.closest('.start-button')) closeStartMenu();
});
document.addEventListener('focusin', (event) => {
    if (isMenuOpen && !startMenu.contains(event.target) && !event.target.closest('.start-button')) closeStartMenu();
});
document.addEventListener('keydown', (event) => {
    if (event.ctrlKey && event.key === 'Escape' && sessionOverlay.hidden) {
        event.preventDefault();
        toggleStartMenu();
    } else if (event.key === 'Escape' && !sessionOverlay.hidden) {
        event.preventDefault();
        dismissOverlay();
    } else if (event.key === 'Escape' && isMenuOpen) {
        event.preventDefault();
        if (!flyout.hidden) { setFlyout(false); allPrograms.focus(); }
        else closeStartMenu(true);
    }
});
const dialogButton = (text, action) => `<button type="button" class="xp-dialog-button" data-session-action="${action}">${text}</button>`;
function showOverlay(mode) {
    if (sessionOverlay.hidden) {
        closeStartMenu();
        inertElements = [...document.body.children].filter((element) => element !== sessionOverlay).map((element) => [element, element.inert]);
        inertElements.forEach(([element]) => { element.inert = true; });
    }
    sessionOverlay.hidden = false;
    sessionOverlay.className = `xp-session-${mode}`;
    if (mode === 'logoff') {
        sessionOverlay.innerHTML = `
            <div class="xp-welcome-top"></div>
            <div class="xp-welcome-main">
                <div class="xp-welcome-brand">
                    <img src="${icon('clipart2400718')}" alt="">
                    <strong>Windows<sup>xp</sup></strong>
                    <p>To begin, click your user name</p>
                </div>
                <button type="button" class="xp-user-tile" data-session-action="resume">
                    <img src="${icon('User Accounts')}" alt="">
                    <span><strong id="xp-session-title">Kevin</strong><small>Resume your portfolio session</small></span>
                </button>
            </div>
            <div class="xp-welcome-bottom"><p>Your windows are right where you left them.</p>${dialogButton('Back to desktop', 'resume')}</div>`;
    } else if (mode === 'off') {
        sessionOverlay.innerHTML = `<div class="xp-off-content"><img src="${icon('Power')}" alt=""><h2 id="xp-session-title">It is now safe to turn off your computer.</h2><p>Your portfolio session is still open on this page.</p>${dialogButton('Turn on computer', 'resume')}<small>Press Esc to return to your desktop</small></div>`;
    } else if (mode === 'power') {
        sessionOverlay.innerHTML = `<div class="xp-power-dialog"><div class="xp-power-title" id="xp-session-title">Turn off computer</div><div class="xp-power-actions"><button type="button" data-session-action="standby"><img src="${icon('Logout')}" alt=""><span>Stand By</span></button><button type="button" data-session-action="off"><img src="${icon('Power')}" alt=""><span>Turn Off</span></button><button type="button" data-session-action="restart"><img src="${icon('My Computer')}" alt=""><span>Restart</span></button></div><p class="xp-session-note">Portfolio simulation · your open windows are preserved.</p><div class="xp-power-bottom">${dialogButton('Cancel', 'resume')}</div></div>`;
    } else if (mode === 'standby' || mode === 'restart') {
        sessionOverlay.innerHTML = `<div class="xp-off-content"><img src="${icon(mode === 'standby' ? 'Logout' : 'My Computer')}" alt=""><h2 id="xp-session-title">${mode === 'standby' ? 'Your computer is on standby.' : 'Welcome back.'}</h2><p>Your open windows are ready to resume.</p>${dialogButton('Resume desktop', 'resume')}</div>`;
    } else if (mode === 'run') {
        sessionOverlay.innerHTML = `<form class="xp-utility-dialog" id="xp-run-form"><div class="xp-utility-title" id="xp-session-title">Run</div><div class="xp-utility-content"><p>Type the name of a portfolio program to open it.</p><label for="xp-run-input">Open:</label><input id="xp-run-input" name="program" list="xp-run-programs" autocomplete="off" placeholder="e.g. Projects" required><datalist id="xp-run-programs">${['About Me', 'Projects', 'Contact', 'CV', 'Explorer', 'Paint', 'Portfolio'].map((app) => `<option value="${app}"></option>`).join('')}</datalist><p class="xp-run-error" id="xp-run-error" role="status"></p><p class="xp-run-hint">About Me · Projects · Contact · CV · Explorer · Paint · Portfolio</p></div><div class="xp-utility-bottom"><button type="submit" class="xp-dialog-button">OK</button>${dialogButton('Cancel', 'resume')}</div></form>`;
        sessionOverlay.querySelector('form').addEventListener('submit', (event) => {
            event.preventDefault();
            const input = sessionOverlay.querySelector('input');
            const app = ['About Me', 'Projects', 'Contact', 'CV', 'Explorer', 'Paint', 'Portfolio'].find((name) => name.toLowerCase() === input.value.trim().toLowerCase());
            if (!app) {
                sessionOverlay.querySelector('#xp-run-error').textContent = 'Program not found. Choose one of the names below.';
                input.focus();
                return;
            }
            dismissOverlay();
            loadApp(app);
        });
    } else {
        sessionOverlay.innerHTML = `<div class="xp-utility-dialog"><div class="xp-utility-title" id="xp-session-title">Help and Support</div><div class="xp-utility-content xp-help-content"><img src="${icon('Help and Support')}" alt=""><h2>Welcome to Kevin’s desktop</h2><p>Open <strong>About Me</strong> to meet Kevin, explore <strong>My Projects</strong>, or download a CV. <strong>Contact Me</strong> has email and professional links.</p><p>Drag title bars to move windows. Use the top-right buttons to minimize, maximize, or close them. Click a taskbar button to bring a window back.</p><p><strong>Keyboard:</strong> Ctrl + Esc opens Start. Arrow keys navigate its programs; Esc closes a menu or dialog.</p><p><strong>Restore Desktop</strong> brings back the three portfolio windows. Log Off and Turn Off are reversible simulations.</p></div><div class="xp-utility-bottom">${dialogButton('OK', 'resume')}</div></div>`;
    }
    (sessionOverlay.querySelector('input') || sessionOverlay.querySelector('button'))?.focus();
}
function dismissOverlay() {
    sessionOverlay.hidden = true;
    inertElements.forEach(([element, wasInert]) => { element.inert = wasInert; });
    inertElements = [];
    document.querySelector('.start-button')?.focus();
}
sessionOverlay.addEventListener('click', (event) => {
    const action = event.target.closest('[data-session-action]')?.dataset.sessionAction;
    if (!action) return;
    if (action === 'resume') dismissOverlay();
    else showOverlay(action);
});
sessionOverlay.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;
    const focusable = [...sessionOverlay.querySelectorAll('button, input')];
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
});
export { toggleStartMenu, closeStartMenu, isMenuOpen };
