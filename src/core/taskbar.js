import { windows, activeWindow, revealWindow, minimizeWindow, toggleDesktop } from './windowManager.js';
import { toggleStartMenu } from './startMenu.js';
import { loadApp } from './appRegistry.js';

const taskbar = document.getElementById('taskbar');
taskbar.innerHTML = `
    <button class="start-button" title="Start" aria-label="Start" aria-controls="start-menu" aria-expanded="false"></button>
    <div class="quick-launch">
        <button class="show-desktop" title="Show Desktop" aria-label="Show Desktop"><img src="Windows XP Icons/My Computer.png" alt=""></button>
        <button class="restore-portfolio" title="Arrange portfolio windows" aria-label="Arrange portfolio windows"><img src="Windows XP Icons/Briefcase.png" alt=""></button>
    </div>
    <div class="window-buttons"></div>
    <div class="taskbar-right">
        <button class="tray-mail" title="Contact Me" aria-label="Contact Me"><img src="Windows XP Icons/Email.png" alt=""></button>
        <img class="connection" src="Windows XP Icons/My Network Places.png" alt="">
        <time class="clock"></time>
    </div>`;

taskbar.querySelector('.start-button').onclick = () => toggleStartMenu();
taskbar.querySelector('.show-desktop').onclick = toggleDesktop;
taskbar.querySelector('.restore-portfolio').onclick = () => loadApp('Portfolio');
taskbar.querySelector('.tray-mail').onclick = () => loadApp('Contact');

const buttons = taskbar.querySelector('.window-buttons');
export function renderTaskbar() {
    for (const button of [...buttons.children]) {
        if (!windows.some(win => win.button === button)) button.remove();
    }
    for (const win of windows) {
        if (!win.button) {
            const button = document.createElement('button');
            button.className = 'window-button';
            button.title = win.title;
            button.dataset.shortTitle = { 'About Me': 'About', Explorer: 'PC' }[win.name] || win.name;
            button.innerHTML = `<img src="${win.iconUrl}" alt=""><span>${win.title}</span>`;
            button.onclick = () => {
                const rect = win.el.getBoundingClientRect();
                if (win === activeWindow && rect.y >= 0 && rect.y < taskbar.offsetTop) minimizeWindow(win);
                else revealWindow(win);
            };
            win.button = button;
            buttons.append(button);
        }
        win.button.setAttribute('aria-pressed', win === activeWindow);
    }
}

const clock = taskbar.querySelector('.clock');
function updateClock() {
    const now = new Date();
    clock.textContent = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    clock.dateTime = now.toISOString();
    clock.title = now.toLocaleDateString(undefined, { dateStyle: 'full' });
    setTimeout(updateClock, 60000 - (Date.now() % 60000));
}
updateClock();

function networkStatus() {
    taskbar.querySelector('.connection').title = navigator.onLine ? 'Local Area Connection: Connected' : 'Offline';
}
networkStatus();
window.addEventListener('online', networkStatus);
window.addEventListener('offline', networkStatus);
