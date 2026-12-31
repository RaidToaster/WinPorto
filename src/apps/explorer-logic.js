(() => {
    'use strict';
    const icon = name => `../../../Windows XP Icons/${name}.png`;
    const folder = (name, target, image, type = 'File Folder') => ({ name, target, image: icon(image), type, kind: 'folder' });
    const app = (name, target, image, type = 'Portfolio application') => ({ name, target, image: icon(image), type, kind: 'app' });
    const file = (name, target, image, type, picture = false) => ({ name, target, image: picture ? target : icon(image), type, kind: 'file', picture });
    const folders = {
        home: { name: 'My Computer', image: 'My Computer', description: "Kevin Pramudya Mahardika's portfolio, documents and project pictures.", sections: [
            { title: 'Files Stored on This Computer', items: [folder('My Documents', 'documents', 'My Documents'), folder('My Pictures', 'pictures', 'My Pictures')] },
            { title: 'Hard Disk Drives', items: [folder('Portfolio (C:)', 'portfolio', 'Local Disk', 'Projects, profile and contact')] },
            { title: 'Network Locations', items: [folder('Internet', 'internet', 'My Network Places', 'Professional links')] }
        ] },
        documents: { name: 'My Documents', image: 'My Documents', description: "Kevin's curriculum vitae and Microsoft Azure AI certification. Files open in a new tab.", sections: [
            { title: 'Documents', items: [file('Kevin Mahardika — CV.pdf', '../../../images/CV/CV.pdf', 'Generic Text Document', 'PDF Document'), file('Azure AI Fundamentals.png', '../../../images/Cert/Cert11124922481-1.png', 'Bitmap', 'Microsoft certificate')] }
        ] },
        pictures: { name: 'My Pictures', image: 'My Pictures', description: 'Screenshots from five portfolio projects. Open a picture to see its original size.', sections: [
            { title: 'Project Screenshots', items: [
                ['Epikkal', 'webp', 2], ['KKonverter', 'png', 1], ['MbakCare', 'png', 2], ['NJotify', 'webp', 2], ['NoteTakker', 'png', 2]
            ].flatMap(([name, extension, count]) => Array.from({ length: count }, (_, i) => file(`${name}${i ? ' — 2' : ''}.${extension}`, `../../../images/${name}/screenshot${i || ''}.${extension}`, 'Bitmap', 'Project screenshot', true))) }
        ] },
        portfolio: { name: 'Portfolio (C:)', image: 'Local Disk', description: 'Backend and data systems, open-source work and software projects by Kevin Pramudya Mahardika.', sections: [
            { title: 'Portfolio Applications', items: [app('Projects', 'Projects', 'Briefcase'), app('About Me', 'About Me', 'User Accounts'), app('Contact', 'Contact', 'Email')] },
            { title: 'Files and Folders', items: [folder('My Documents', 'documents', 'My Documents'), folder('My Pictures', 'pictures', 'My Pictures')] },
            { title: 'Accessories', items: [app('Paint', 'Paint', 'Paint', 'Make something of your own')] }
        ] },
        internet: { name: 'Internet', image: 'My Network Places', description: 'Find Kevin online or start a conversation. Web links open in a new tab.', sections: [
            { title: 'Internet Shortcuts', items: [file('GitHub', 'https://github.com/RaidToaster', 'github', 'RaidToaster'), file('LinkedIn', 'https://www.linkedin.com/in/kevin-pramudya-mahardika-771748385/', 'Internet Shortcut', 'Kevin Pramudya Mahardika'), file('Email Kevin', 'mailto:rbx.kevin@gmail.com', 'Email', 'rbx.kevin@gmail.com')] }
        ] }
    };
    const $ = id => document.getElementById(id);
    let current = 'home';
    let history = ['home'];
    let historyIndex = 0;
    let detailsView = false;
    const content = $('folder-content');
    const search = $('file-search');

    function openApp(name) {
        if (window.parent !== window) {
            window.parent.postMessage({ type: 'open-app', name }, location.origin);
        } else {
            const pages = { Projects: 'projects.html', 'About Me': 'aboutMe.html', Contact: 'contact.html', Paint: 'paint.html' };
            if (pages[name]) window.location.href = pages[name];
        }
    }

    function render() {
        const data = folders[current];
        const query = search.value.trim().toLowerCase();
        let count = 0;
        content.replaceChildren();
        content.classList.toggle('details-view', detailsView);
        content.setAttribute('aria-label', data.name);
        for (const group of data.sections) {
            const items = group.items.filter(item => `${item.name} ${item.type}`.toLowerCase().includes(query));
            if (!items.length) continue;
            count += items.length;
            const section = document.createElement('section');
            section.className = 'content-section';
            const heading = document.createElement('h1');
            heading.className = 'section-title';
            heading.textContent = group.title;
            const body = document.createElement('div');
            body.className = 'section-body';
            for (const item of items) {
                const element = document.createElement(item.kind === 'file' ? 'a' : 'button');
                element.className = `item${item.picture ? ' picture' : ''}`;
                if (item.kind === 'file') {
                    element.href = item.target;
                    if (!item.target.startsWith('mailto:')) { element.target = '_blank'; element.rel = 'noopener'; }
                    element.title = `${item.name} — ${item.target.startsWith('mailto:') ? 'Send email' : 'Opens in a new tab'}`;
                } else {
                    element.type = 'button';
                    element.addEventListener('click', () => item.kind === 'folder' ? navigate(item.target) : openApp(item.target));
                }
                const img = document.createElement('img');
                img.src = item.image;
                img.alt = '';
                if (item.picture) img.loading = 'lazy';
                const text = document.createElement('span');
                text.className = 'item-text';
                const name = document.createElement('span');
                name.className = 'item-name';
                name.textContent = item.name;
                const type = document.createElement('span');
                type.className = 'item-type';
                type.textContent = item.type;
                text.append(name, type);
                element.append(img, text);
                body.append(element);
            }
            section.append(heading, body);
            content.append(section);
        }
        if (!count) {
            const message = document.createElement('p');
            message.className = 'empty-folder';
            message.textContent = 'No items match your search. Try another name or clear the search.';
            content.append(message);
        }
        $('address-bar').value = current === 'home' ? data.name : `My Computer\\${data.name}`;
        $('address-icon').src = icon(data.image);
        $('details-icon').src = icon(data.image);
        $('details-title').textContent = data.name;
        $('details-description').textContent = data.description;
        $('status').textContent = `${count} object${count === 1 ? '' : 's'}${query ? ' found' : ''}`;
        $('back').disabled = historyIndex === 0;
        $('forward').disabled = historyIndex === history.length - 1;
        $('up').disabled = current === 'home';
        document.querySelectorAll('[data-folder]').forEach(button => {
            if (button.dataset.folder === current) button.setAttribute('aria-current', 'page');
            else button.removeAttribute('aria-current');
        });
    }

    function navigate(target, push = true) {
        if (!folders[target]) return;
        if (push && current !== target) {
            history = history.slice(0, historyIndex + 1);
            history.push(target);
            historyIndex++;
        }
        current = target;
        search.value = '';
        render();
        content.scrollTop = 0;
    }
    function moveHistory(offset) {
        const next = historyIndex + offset;
        if (next < 0 || next >= history.length) return;
        historyIndex = next;
        navigate(history[next], false);
    }
    function toggleFolders() {
        const show = $('folder-tree').hidden;
        $('folder-tree').hidden = !show;
        $('tasks-panel').hidden = show;
        $('folders-toggle').setAttribute('aria-pressed', String(show));
    }
    function toggleView() {
        detailsView = !detailsView;
        $('view-toggle').setAttribute('aria-pressed', String(detailsView));
        render();
    }
    $('back').addEventListener('click', () => moveHistory(-1));
    $('forward').addEventListener('click', () => moveHistory(1));
    $('up').addEventListener('click', () => navigate('home'));
    $('folders-toggle').addEventListener('click', toggleFolders);
    $('menu-folders').addEventListener('click', toggleFolders);
    $('view-toggle').addEventListener('click', toggleView);
    $('menu-view').addEventListener('click', toggleView);
    $('menu-refresh').addEventListener('click', () => { search.value = ''; render(); });
    $('search-toggle').addEventListener('click', () => {
        const show = $('search-panel').hidden;
        $('search-panel').hidden = !show;
        $('search-toggle').setAttribute('aria-expanded', String(show));
        if (show) search.focus();
        else { search.value = ''; render(); }
    });
    search.addEventListener('input', render);
    $('search-panel').addEventListener('submit', event => event.preventDefault());
    $('clear-search').addEventListener('click', () => { search.value = ''; render(); search.focus(); });
    $('address-form').addEventListener('submit', event => {
        event.preventDefault();
        const address = $('address-bar').value.trim().replace(/\//g, '\\').replace(/\\+$/, '').split('\\').pop().toLowerCase();
        const aliases = { 'c:': 'portfolio', portfolio: 'portfolio', documents: 'documents', pictures: 'pictures', home: 'home', internet: 'internet' };
        const target = aliases[address] || Object.keys(folders).find(key => folders[key].name.toLowerCase() === address);
        if (target) navigate(target);
        else { $('status').textContent = 'Folder not found. Try My Documents, My Pictures, or Portfolio.'; $('address-bar').select(); }
    });
    $('navigation-help').addEventListener('click', () => {
        $('status').textContent = 'Click to open. Alt + Left / Right: history. Alt + Up: My Computer.';
        $('details-description').textContent = 'Click a file or folder to open it. Use Back and Forward to revisit folders. Search filters the current folder. You can also type a folder name in the Address bar.';
    });
    document.addEventListener('click', event => {
        const appButton = event.target.closest('[data-app]');
        if (appButton) openApp(appButton.dataset.app);
        const folderButton = event.target.closest('[data-folder]');
        if (folderButton) navigate(folderButton.dataset.folder);
        const clickedMenu = event.target.closest('.menu');
        document.querySelectorAll('.menu[open]').forEach(menu => {
            if (menu !== clickedMenu || event.target.closest('.menu-popup')) menu.open = false;
        });
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') document.querySelectorAll('.menu[open]').forEach(menu => { menu.open = false; });
        if (!event.altKey) return;
        if (event.key === 'ArrowLeft') { event.preventDefault(); moveHistory(-1); }
        if (event.key === 'ArrowRight') { event.preventDefault(); moveHistory(1); }
        if (event.key === 'ArrowUp') { event.preventDefault(); navigate('home'); }
    });
    window.addEventListener('message', event => {
        if (event.origin === location.origin && event.source === parent && event.data?.type === 'open-documents') {
            navigate('documents');
        }
    });
    render();
})();
