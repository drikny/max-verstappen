// === 2. ЗАКРЫТИЕ ПО ESC ===
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        window.location.hash = 'close';
        document.getElementById('navToggle').checked = false;
        const editVideo = document.querySelector('#modal-edit video');
        if (editVideo) editVideo.pause();
    }
});

// === 3. ГЛОБАЛЬНАЯ СТАТИСТИКА ЗА ВСЮ КАРЬЕРУ ===
Promise.all([
    fetch('https://api.jolpi.ca/ergast/f1/drivers/max_verstappen/seasons.json?limit=1').then(r => { if (!r.ok) throw new Error(); return r.json(); }),
    fetch('https://api.jolpi.ca/ergast/f1/drivers/max_verstappen/results.json?limit=1').then(r => { if (!r.ok) throw new Error(); return r.json(); }),
    fetch('https://api.jolpi.ca/ergast/f1/drivers/max_verstappen/results/1.json?limit=1').then(r => { if (!r.ok) throw new Error(); return r.json(); })
])
    .then(([seasonsData, startsData, winsData]) => {
        document.getElementById('mv-seasons').textContent = seasonsData.MRData.total;
        document.getElementById('mv-starts').textContent = startsData.MRData.total;
        document.getElementById('mv-wins').textContent = winsData.MRData.total;
        document.getElementById('stats-notice').textContent = '';
    })
    .catch(() => {
        document.getElementById('mv-seasons').textContent = '—';
        document.getElementById('mv-starts').textContent = '—';
        document.getElementById('mv-wins').textContent = '—';
        document.getElementById('stats-notice').textContent =
            'Live career stats could not be loaded right now. Please try refreshing later.';
    });

// === 4. ЗАПУСК И ЗАКРЫТИЕ ВСЕХ МОДАЛЬНЫХ ОКОН (КАРТИНКИ + ЭДИТ) ===
const watchEditBtn = document.querySelector('#card a[href="#modal-edit"]');
const editVideo = document.querySelector('#modal-edit video');

if (watchEditBtn && editVideo) {
    watchEditBtn.addEventListener('click', () => {
        editVideo.currentTime = 0;
        editVideo.play();
    });
}

document.querySelectorAll('.modal').forEach((modal) => {
    modal.addEventListener('click', (event) => {
        if (event.target === modal || event.target.classList.contains('close-btn')) {
            if (editVideo) editVideo.pause();
            window.location.hash = 'close';
        }
    });
});

// === 5. ЗАКРЫТИЕ БОКОВОГО МЕНЮ ПРИ КЛИКЕ МИМО ===
const navToggle = document.getElementById('navToggle');
const sideNav = document.querySelector('.side-nav');
const hamburger = document.querySelector('.hamburger');

document.addEventListener('click', (event) => {
    if (
        navToggle.checked &&
        !sideNav.contains(event.target) &&
        !hamburger.contains(event.target) &&
        event.target !== navToggle
    ) {
        navToggle.checked = false;
    }
});

// === 6. ПЕРЕКЛЮЧЕНИЕ И СОХРАНЕНИЕ ТЕМЫ (ПО КНОПКЕ) ===
const themeBtn = document.getElementById('theme-btn');

function updateThemeButton() {
    if (!themeBtn) return;
    const isOrange = document.body.classList.contains('orange-mode');
    themeBtn.textContent = isOrange ? '🔵 Red Bull' : '🟠 Orange Army';
}

if (localStorage.getItem('theme') === 'orange') {
    document.body.classList.add('orange-mode');
}
updateThemeButton();

if (themeBtn) {
    themeBtn.addEventListener('click', () => {
        document.body.classList.toggle('orange-mode');
        const isOrange = document.body.classList.contains('orange-mode');
        localStorage.setItem('theme', isOrange ? 'orange' : 'redbull');
        updateThemeButton();
    });
}

// === 7. ЖИВОЙ ТАЙМЕР ДО СЛЕДУЮЩЕЙ ГОНКИ (JOLPICA F1 API) ===
fetch('https://api.jolpi.ca/ergast/f1/current/next.json')
    .then(res => res.json())
    .then(data => {
        const race = data.MRData.RaceTable.Races[0];
        if (!race) {
            document.getElementById('race-name').textContent = 'Off-Season';
            document.getElementById('race-circuit').textContent = 'Waiting for the next F1 calendar';
            return;
        }

        document.getElementById('race-name').textContent = race.raceName;
        document.getElementById('race-circuit').textContent = race.Circuit.circuitName;

        const targetDate = new Date(`${race.date}T${race.time || '12:00:00Z'}`);

        function updateTimer() {
            const diff = targetDate - new Date();
            if (diff <= 0) {
                document.getElementById('race-circuit').textContent = 'Race Weekend is LIVE!';
                return;
            }
            const d = Math.floor(diff / (1000 * 60 * 60 * 24));
            const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
            const m = Math.floor((diff / (1000 * 60)) % 60);
            const s = Math.floor((diff / 1000) % 60);

            document.getElementById('cd-days').textContent = String(d).padStart(2, '0');
            document.getElementById('cd-hours').textContent = String(h).padStart(2, '0');
            document.getElementById('cd-mins').textContent = String(m).padStart(2, '0');
            document.getElementById('cd-secs').textContent = String(s).padStart(2, '0');
        }

        updateTimer();
        setInterval(updateTimer, 1000);
    })
    .catch(() => {
        document.getElementById('race-name').textContent = 'Live Schedule Unavailable';
        document.getElementById('race-circuit').textContent =
            'Could not connect to the F1 schedule server. Please check back later.';
        ['cd-days', 'cd-hours', 'cd-mins', 'cd-secs'].forEach((id) => {
            document.getElementById(id).textContent = '--';
        });
    });

// === 8. КНОПКА «НАВЕРХ ↑» ===
const scrollTopBtn = document.getElementById('scroll-top-btn');

window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
        scrollTopBtn.classList.add('show');
    } else {
        scrollTopBtn.classList.remove('show');
    }
});

scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

// === ПЕРЕКЛЮЧЕНИЕ ВКЛАДОК ЭПОХ РЕГЛАМЕНТА ===
const eraButtons = document.querySelectorAll('.era-btn');
const eraGrids = document.querySelectorAll('.era-grid');

eraButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
        //1. Снимаем active со всех кнопок и сеток
        eraButtons.forEach((b) => b.classList.remove('active'));
        eraGrids.forEach((g) => g.classList.remove('active'));

        //2. Активируем нажатую кнопку и нужный блок по data-era
        btn.classList.add('active');
        const targetId = btn.dataset.era;
        document.getElementById(targetId).classList.add('active');
    });
});

// === УНИВЕРСАЛЬНЫЙ ПРОСМОТРЩИК (АЛЬБОМЫ ГАЛЕРЕИ + БОЛИДЫ ПО ЭПОХАМ) ===
const galleryAlbums = {
    max: [
        { src: 'Photo/maxverstappen.jpg', era: 'GALLERY · MAX', year: 'Oracle Red Bull Racing', title: 'Max Verstappen', desc: 'Four-time Formula 1 World Champion.' },
        { src: 'Photo/max2.jpg', era: 'GALLERY · MAX', year: 'Race Weekend', title: 'Focus Mode', desc: 'Known for unmatched consistency and race pace.' },
        { src: 'Photo/max3.jpg', era: 'GALLERY · MAX', year: 'Victory Celebration', title: 'Simply Lovely', desc: 'Celebrating World Championship with the team.' }
    ],
    helmets: [
        { src: 'Photo/verstappenhelmet.jpg', era: 'GALLERY · HELMETS', year: 'World Champion Edition', title: 'Lion', desc: 'Signature champion design with the Dutch Lion on top.' },
        { src: 'Photo/helmet_orange.avif', era: 'GALLERY · HELMETS', year: 'Dutch Special', title: 'Orange Army', desc: 'Bright orange tribute helmet for Dutch fans.' },
        { src: 'Photo/helmet_3.jpg', era: 'GALLERY · HELMETS', year: 'Special Livery', title: 'Special', desc: 'One-off design created in 2022 for a Mexico, Brasil and Abu Dhabi Grand Prix.' },
        { src: 'Photo/helmet_4.jpg', era: 'GALLERY · HELMETS', year: '2026 Season', title: 'New Era Helmet', desc: 'Updated design featuring his iconic number 3.' }
    ],
    trophies: [
        { src: 'Photo/Безназвания.jpg', era: 'GALLERY · ICONIC TROPHIES', year: 'Career Milestone', title: 'Rising Trophy', desc: 'One of dozens of Grand Prix trophies won with Red Bull.' },
        { src: 'Photo/trophy_spain.jpg', era: 'GALLERY · ICONIC TROPHIES', year: '2016 · Spanish GP', title: 'First F1 Victory', desc: 'Became the youngest race winner in Formula 1 history at age 18.' },
        { src: 'Photo/trophy_2021.jpg', era: 'GALLERY · ICONIC TROPHIES', year: '2021 · World Championship', title: 'First World Title', desc: 'Clinched his maiden Drivers\' Championship after an intense season.' },
        { src: 'Photo/trophy_monaco.jpg', era: 'GALLERY · ICONIC TROPHIES', year: 'Monaco Grand Prix', title: 'Crown Jewel of F1', desc: 'Victory on the most prestigious street circuit in motorsport.' }
    ]
};

const carModalImg = document.getElementById('modal-car-img');
const carModalEra = document.getElementById('modal-car-era');
const carModalYear = document.getElementById('modal-car-year');
const carModalTitle = document.getElementById('modal-car-title');
const carModalDesc = document.getElementById('modal-car-desc');
const modalDots = document.getElementById('modal-dots');
const modalPrev = document.getElementById('modal-prev');
const modalNext = document.getElementById('modal-next');

let viewerItems = [];
let viewerIndex = 0;

function renderDots() {
    modalDots.innerHTML = '';
    // Если в эпохе всего 1 машина (2026), прячем стрелки и точки
    const single = viewerItems.length <= 1;
    modalPrev.style.visibility = single ? 'hidden' : 'visible';
    modalNext.style.visibility = single ? 'hidden' : 'visible';
    if (single) return;

    viewerItems.forEach((_, idx) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'modal-dot' + (idx === viewerIndex ? ' active' : '');
        dot.addEventListener('click', () => showViewerItem(idx));
        modalDots.appendChild(dot);
    });
}

function showViewerItem(index, animate = true) {
    viewerIndex = (index + viewerItems.length) % viewerItems.length;
    const item = viewerItems[viewerIndex];

    const apply = () => {
        const loader = new Image();
        loader.onload = () => {
            carModalImg.src = item.src;
            carModalImg.alt = item.title;
            carModalEra.textContent = item.era;
            carModalYear.textContent = item.year;
            carModalTitle.textContent = item.title;
            carModalDesc.textContent = item.desc;
            renderDots();
            carModalImg.classList.remove('fade-out');
        };
        loader.src = item.src;
    };

    if (animate) {
        carModalImg.classList.add('fade-out');
        setTimeout(apply, 200);
    } else {
        apply();
    }
}

function openViewer(items, startIndex, isGallery = false) {
    viewerItems = items;
    document.getElementById('modal-car').classList.toggle('is-gallery', isGallery);
    
    items.forEach((item) => {
        const preload = new Image();
        preload.src = item.src;
    });
    showViewerItem(startIndex, false);
    window.location.hash = 'modal-car';
}

// 1. Клик по альбомам в GALLERY
document.querySelectorAll('.album-card').forEach((card) => {
    card.addEventListener('click', () => {
        const album = galleryAlbums[card.dataset.album];
        if (album) openViewer(album, 0, true);
    });
});

// 2. Клик по машинам в THE MACHINES (открывает машины текущей эпохи)
document.querySelectorAll('.era-grid').forEach((grid) => {
    const eraBtn = document.querySelector(`.era-btn[data-era="${grid.id}"]`);
    const eraName = eraBtn ? eraBtn.textContent : '';
    const cards = Array.from(grid.querySelectorAll('.car-card'));

    const eraItems = cards.map((c) => ({
        src: c.querySelector('img').src,
        era: eraName,
        year: c.querySelector('.car-year').textContent,
        title: c.querySelector('h3').textContent,
        desc: c.querySelector('p').textContent
    }));

    cards.forEach((card, idx) => {
        card.addEventListener('click', () => openViewer(eraItems, idx));
    });
});

if (modalPrev) modalPrev.addEventListener('click', () => showViewerItem(viewerIndex - 1));
if (modalNext) modalNext.addEventListener('click', () => showViewerItem(viewerIndex + 1));

document.addEventListener('keydown', (event) => {
    if (window.location.hash === '#modal-car' && viewerItems.length > 1) {
        if (event.key === 'ArrowLeft') showViewerItem(viewerIndex - 1);
        if (event.key === 'ArrowRight') showViewerItem(viewerIndex + 1);
    }
});

// 1. Клик по альбомам в GALLERY + автоподсчёт фото на бейдже
document.querySelectorAll('.album-card').forEach((card) => {
    const album = galleryAlbums[card.dataset.album];
    const badge = card.querySelector('.album-badge');

    if (album && badge) {
        badge.textContent = `${album.length} ${album.length === 1 ? 'photo' : 'photos'}`;
    }

    card.addEventListener('click', () => {
        if (album) openViewer(album, 0);
    });
});