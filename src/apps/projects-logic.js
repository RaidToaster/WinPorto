import projectsData from '../assets/portfolio/projectsData.js';

const featured = [
    {
        title: 'Mage AI',
        icon: 'Control Panel',
        tags: ['Python', 'SQLite'],
        description: 'Traced duplicate block runs to a race condition. Submitted a fix and a regression test using two database sessions.',
        pullRequest: 'https://github.com/mage-ai/mage-ai/pull/6247'
    },
    {
        title: 'ChecKKPlease',
        icon: 'Briefcase',
        tags: ['TypeScript', 'Next.js', 'MongoDB'],
        description: 'Built a bill splitter with 13 tests covering stale balances, duplicate payment confirmations and rollbacks.',
        sourceCode: 'https://github.com/RaidToaster/ChecKKPlease'
    },
    {
        title: 'KajiAI',
        icon: 'Search',
        tags: ['Python', 'LangGraph'],
        description: 'Checks AI citations against the original text and flags duplicate evidence across websites.',
        sourceCode: 'https://github.com/RaidToaster/KajiAI-LangGraph'
    }
];

// Short Explorer descriptions keep the technology visible even in a small window.
const summaries = {
    NoteTakker: 'Cloud-synced notes using Next.js and Convex.',
    MbakCare: 'A job board for household assistants using React, TypeScript and Supabase.',
    NJotify: 'A Spotify clone built with Go and React.',
    Epikkal: 'An Android task and habit planner built with Kotlin and Firebase.',
    KKonverter: 'A desktop file format converter written in Go.'
};
const order = Object.keys(summaries);
const galleryProjects = projectsData.map(project => ({
    ...project,
    // The original NoteTakker deployment returns 404. Keep its gallery and repository available.
    liveDemo: project.title === 'NoteTakker' ? null : project.liveDemo,
    description: summaries[project.title] || project.description
})).sort((a, b) => order.indexOf(a.title) - order.indexOf(b.title));
const projects = [...featured, ...galleryProjects];
const $ = selector => document.querySelector(selector);
const contents = $('#contents');
const path = $('#path');
const query = $('#query');
const history = ['docs', 'home'];
let position = 1;
let view = 'tiles';
let sortByName = false;
let folders = false;
let picture = 0;

function links(project) {
    return [
        ['View pull request #6247', project.pullRequest],
        ['Live demo', project.liveDemo],
        ['Source code', project.sourceCode]
    ].filter(([, url]) => url && url !== '#').map(([text, url]) =>
        `<a href="${url}" target="_blank" rel="noopener">${text}</a>`
    ).join('');
}

function projectThumbnail(project) {
    const { title, images } = project;
    const cover = title === 'MbakCare' && images[1] ? images[1] : images[0];
    const photos = title === 'Epikkal' ? images : [cover];
    const img = photos.map(src => `<img src="${src}" alt="">`).join('');
    return `<button class="thumbnail" data-project="${title}" aria-label="View ${title} screenshots">${img}</button>`;
}

function projectRow(project) {
    const { title, images } = project;
    if (!images) {
        return `<article class="featured">
            <img src="../../../Windows XP Icons/${project.icon}.png" alt="">
            <div>
                <div class="project-title"><h2>${title}</h2><span>${project.tags.join(' · ')}</span></div>
                <p>${project.description}</p>
                <div class="links">${links(project)}</div>
            </div>
        </article>`;
    }
    return `<article>
        ${projectThumbnail(project)}
        <div>
            <h2><button data-project="${title}">${title}</button></h2>
            <p>${project.description}</p>
            <div class="links">
                ${!project.liveDemo && images.length > 1 ? `<button data-project="${title}">View screenshots</button>` : ''}
                ${links(project)}
            </div>
        </div>
    </article>`;
}

function showOverview() {
    contents.classList.add('overview');
    contents.innerHTML = `
        <h1>Open Source &amp; Projects</h1>
        ${featured.map(projectRow).join('')}
        <h1>Earlier Projects</h1>
        <div class="earlier">${galleryProjects.map(project => `
            <div>
                ${projectThumbnail(project)}
                <button class="caption" data-project="${project.title}">${project.title}</button>
            </div>`).join('')}
        </div>`;
}

function renderProjects() {
    const term = query.value.toLowerCase().trim();
    const matches = projects.filter(p => [p.title, p.description, ...p.tags, p.pullRequest].join(' ').toLowerCase().includes(term));
    if (sortByName) matches.sort((a, b) => a.title.localeCompare(b.title));
    contents.className = 'projects-list ' + view;
    if (view === 'tiles' && !term && !sortByName) showOverview();
    else contents.innerHTML = matches.length ? matches.map(projectRow).join('') :
        '<p class="empty">No matching projects. <button data-cmd="reset">Show all projects</button></p>';
    $('#status').textContent = `${matches.length} object(s)`;
}

function renderGallery(project) {
    const { title, images } = project;
    contents.className = 'gallery';
    contents.innerHTML = `
        <div class="gallery-heading">
            <h2>${title}</h2>
            <button class="xp-button" data-cmd="home">All projects</button>
        </div>
        <a class="full-size" href="${images[picture]}" target="_blank" rel="noopener" title="Open full-size image">
            <img src="${images[picture]}" alt="${title} screenshot ${picture + 1}">
        </a>
        <div class="thumbnails">
            <button class="step" data-cmd="previous" title="Previous screenshot" aria-label="Previous screenshot">
                <img src="../../../Windows XP Icons/Back.png" alt="">
            </button>
            ${images.map((src, index) => `<button data-index="${index}" aria-pressed="${index === picture}">
                <img src="${src}" alt="Picture ${index + 1}">
            </button>`).join('')}
            <button class="step" data-cmd="next" title="Next screenshot" aria-label="Next screenshot">
                <img src="../../../Windows XP Icons/Forward.png" alt="">
            </button>
        </div>
        <p>${project.description}</p>
        <div class="links">${links(project)}<a href="${images[picture]}" target="_blank" rel="noopener">Full size</a></div>`;
    $('#status').textContent = `${title} — ${picture + 1} of ${images.length}`;
}

function stepPicture(step) {
    const index = galleryProjects.findIndex(project => project.title === history[position]);
    if (index < 0) return;
    picture += step;
    if (picture < 0 || picture >= galleryProjects[index].images.length) {
        const next = galleryProjects[(index + step + galleryProjects.length) % galleryProjects.length];
        // Treat browsing the gallery as one history entry so Back returns to the folder.
        history[position] = next.title;
        picture = step > 0 ? 0 : next.images.length - 1;
    }
    render();
    $(step > 0 ? '[data-cmd="next"]' : '[data-cmd="previous"]').focus({ preventScroll: true });
}

function renderDocuments() {
    contents.className = 'documents';
    contents.innerHTML = `
        <button data-cmd="home"><img src="../../../Windows XP Icons/Folder Opened.png" alt="">My Projects</button>
        <a href="../../../images/CV/CV.pdf" target="_blank" rel="noopener"><img src="../../../Windows XP Icons/Generic Text Document.png" alt="">Kevin Mahardika – CV.pdf</a>
        <a href="../../../images/Cert/Cert11124922481-1.png" target="_blank" rel="noopener"><img src="../../../Windows XP Icons/Bitmap.png" alt="">Azure AI Fundamentals.png</a>`;
    $('#status').textContent = '3 object(s)';
}

function render() {
    const current = history[position];
    const project = galleryProjects.find(p => p.title === current);
    if (project) renderGallery(project);
    else if (current === 'docs') renderDocuments();
    else renderProjects();

    contents.scrollTop = 0;
    path.value = current;
    $('.toolbar [data-cmd="back"]').disabled = position === 0;
    $('.toolbar [data-cmd="forward"]').disabled = position === history.length - 1;
    $('.toolbar [data-cmd="up"]').disabled = current === 'docs';
    $('.details strong').textContent = project?.title ?? (current === 'docs' ? 'My Documents' : 'My Projects');
    $('#count').textContent = project ? project.tags.join(', ') : current === 'docs' ? '3 items' : `${projects.length} projects`;
}

function navigate(target) {
    if (history[position] !== target) {
        position++;
        history.splice(position, history.length, target);
    }
    picture = 0;
    render();
}

function showFolders(visible) {
    folders = visible;
    $('.tree').hidden = !folders;
    $('.tasks').hidden = folders;
    $('aside').classList.toggle('folders', folders);
    $('.toolbar [data-cmd="folders"]').setAttribute('aria-pressed', folders);
}

function showSearch(visible) {
    $('#search').hidden = !visible;
    $('.toolbar [data-cmd="search"]').setAttribute('aria-expanded', visible);
    if (!visible) query.value = '';
    navigate('home');
    if (visible) query.focus();
}

function changeView(mode) {
    view = mode;
    navigate('home');
}

const actions = {
    back() { if (position > 0) { position--; picture = 0; render(); } },
    forward() { if (position + 1 < history.length) { position++; picture = 0; render(); } },
    up: () => navigate(history[position] === 'home' ? 'docs' : 'home'),
    docs: () => navigate('docs'),
    home: () => navigate('home'),
    preview: () => navigate(galleryProjects[0].title),
    previous: () => stepPicture(-1),
    next: () => stepPicture(1),
    search: () => showSearch($('#search').hidden),
    folders: () => showFolders(!folders),
    view: () => changeView(view === 'tiles' ? 'list' : 'tiles'),
    tiles: () => changeView('tiles'),
    list: () => changeView('list'),
    select: () => getSelection().selectAllChildren(contents),
    sort() { sortByName = true; navigate('home'); },
    reset() {
        view = 'tiles';
        sortByName = false;
        showFolders(false);
        showSearch(false);
    },
    help: () => $('dialog').showModal()
};

function closeMenus(except) {
    for (const menu of document.querySelectorAll('.menubar details[open]')) {
        if (menu !== except) menu.open = false;
    }
}

document.addEventListener('click', event => {
    closeMenus(event.target.closest('summary')?.parentElement);
    const button = event.target.closest('button');
    if (!button) return;
    const { cmd, app, project, index } = button.dataset;
    if (cmd) actions[cmd]();
    if (app) parent.postMessage({ type: 'open-app', name: app }, location.origin);
    if (project) navigate(project);
    if (index !== undefined) {
        picture = Number(index);
        render();
        $(`[data-index="${picture}"]`).focus();
    }
});

document.addEventListener('keydown', event => {
    if ($('dialog').open) return;
    if (event.key === 'Escape') {
        if ($('.menubar details[open]')) closeMenus();
        else if (!$('#search').hidden) showSearch(false);
        else if (contents.classList.contains('gallery')) navigate('home');
    }
    if (event.key === 'F3') { event.preventDefault(); showSearch(true); }
    if (event.target.matches('input, select')) return;
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (step) stepPicture(step);
});
window.addEventListener('blur', () => closeMenus());
query.oninput = () => navigate('home');
galleryProjects.forEach(p => path.add(new Option(`${path.options[1].text}\\${p.title}`, p.title)));
path.onchange = $('#go').onclick = () => navigate(path.value);
render();
