// Core Taskbar: Renders the taskbar, start button, clock, and open window tabs.
import { windows, activeWindow, setActiveWindow, minimizeWindow } from './windowManager.js';
import { toggleStartMenu } from './startMenu.js';

const taskbar = document.getElementById('taskbar');

// Create persistent elements (no full re-render each time)
const taskbarLeft = document.createElement('div');
taskbarLeft.className = 'taskbar-left';

const startButton = document.createElement('div');
startButton.className = 'start-button';
startButton.addEventListener('click', toggleStartMenu);
taskbarLeft.appendChild(startButton);

const windowButtons = document.createElement('div');
windowButtons.className = 'window-buttons';
taskbarLeft.appendChild(windowButtons);

const taskbarRight = document.createElement('div');
taskbarRight.className = 'taskbar-right';

const clock = document.createElement('div');
clock.className = 'clock';
taskbarRight.appendChild(clock);

taskbar.appendChild(taskbarLeft);
taskbar.appendChild(taskbarRight);

// Update only window buttons (no full clear)
function updateWindowButtons() {
    windowButtons.innerHTML = ''; // this part is cheap
    windows.forEach(win => {
        const button = document.createElement('div');
        button.className = 'window-button';
        if (win === activeWindow) button.classList.add('active');

        if (win.iconUrl) {
            const icon = document.createElement('img');
            icon.src = win.iconUrl;
            icon.className = 'taskbar-icon';
            button.appendChild(icon);
        }

        const titleSpan = document.createElement('span');
        titleSpan.className = 'taskbar-title';
        titleSpan.textContent = win.title;
        button.appendChild(titleSpan);

        button.onclick = () => {
            if (win.minimized) {
                win.minimized = false;
                win.el.classList.remove('minimized');
                setActiveWindow(win);
            } else if (win === activeWindow) {
                minimizeWindow(win);
                setActiveWindow(null);
            } else {
                setActiveWindow(win);
            }
        };

        windowButtons.appendChild(button);
    });
}

// Clock updater (runs once per minute)
function updateClock() {
    const now = new Date();
    clock.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
updateClock();
setInterval(updateClock, 1000 * 60);

// Render function just updates buttons now
function renderTaskbar() {
    updateWindowButtons();
}

export { renderTaskbar };
