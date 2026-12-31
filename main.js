import { registerApp, loadApp, apps } from './src/core/appRegistry.js';
import { createWindow, arrangePortfolio, windows } from './src/core/windowManager.js';
import { cvApp } from './src/apps/cv.js';
import { renderDesktop } from './src/core/desktop.js';
import { renderTaskbar } from './src/core/taskbar.js';

function registerWindow(name, title, page, icon) {
    const iconUrl = `Windows XP Icons/${icon}.png`;
    registerApp(name, iconUrl, () => createWindow(name, title, `src/apps/html/${page}.html`, iconUrl));
}

registerWindow('About Me', 'About Me', 'aboutMe', 'User Accounts');
registerWindow('Projects', 'My Projects', 'projects', 'Folder Opened');
registerWindow('Contact', 'Contact Me', 'contact', 'Email');
registerWindow('Explorer', 'My Computer', 'explorer', 'My Computer');
registerWindow('Paint', 'Paint', 'paint', 'Paint');
registerApp('Documents', 'Windows XP Icons/My Documents.png', () => {
    const { frame } = loadApp('Explorer');
    const openFolder = () => frame.contentWindow.postMessage({ type: 'open-documents' }, location.origin);
    if (frame.contentDocument?.getElementById('folder-content')) openFolder();
    else frame.addEventListener('load', openFolder, { once: true });
});
registerApp('CV', 'Windows XP Icons/Generic Text Document.png', cvApp);
registerApp('Portfolio', 'Windows XP Icons/Briefcase.png', () => {
    const portfolio = ['About Me', 'Projects', 'Contact'].map(loadApp);
    arrangePortfolio(portfolio);
});

// Only accept requests from the local application frames.
window.addEventListener('message', ({ origin, source, data }) => {
    if (origin !== location.origin || !windows.some(win => win.frame.contentWindow === source)) return;
    if (data?.type === 'open-app' && apps.has(data.name)) loadApp(data.name);
});

renderDesktop();
renderTaskbar();
loadApp('Portfolio');
