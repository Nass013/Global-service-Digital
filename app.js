// 1. GESTION DE LA CONNEXION
function getConnectedUser() {
    const data = localStorage.getItem('gsd_user');
    if (!data) return null;
    try {
        const user = JSON.parse(data);
        return (user && (user.email || user.identifier || user.firstName)) ? user : null;
    } catch (e) {
        return null;
    }
}

const currentUser = getConnectedUser();

function goToLogin(e) {
    if (e) e.preventDefault();
    window.location.href = 'page%20connexion/login.html';
}

// 2. PROTECTION DES BOUTONS POUR LES VISITEURS
['btnDeposer', 'btnBannerDeposer'].forEach(id => {
    const btn = document.getElementById(id);
    if (btn) {
        btn.addEventListener('click', (e) => {
            if (!currentUser) goToLogin(e);
            else window.location.href = 'annonce/deposer.html';
        });
    }
});

const actionLinks = document.querySelectorAll('.user-actions .action-item');
actionLinks.forEach((link) => {
    if (link.textContent.trim() !== 'Se connecter' && !currentUser) {
        link.addEventListener('click', (e) => goToLogin(e));
    }
});

// 3. AVATAR PROFIL & MENU DÉROULANT SI CONNECTÉ
if (currentUser) {
    const loginLink = document.getElementById('loginNavLink') || actionLinks[actionLinks.length - 1];
    if (loginLink) {
        const firstName = currentUser.firstName || 'Membre';
        const lastName = currentUser.lastName || '';
        const pseudo = lastName ? firstName + '_' + lastName.charAt(0).toUpperCase() : firstName;
        const initial = firstName.charAt(0).toUpperCase();
        const avatarHtml = currentUser.avatarUrl
            ? '<img src="' + currentUser.avatarUrl + '" alt="' + firstName + '">'
            : initial;

        const wrapper = document.createElement('div');
        wrapper.className = 'profile-dropdown-wrapper';

        const trigger = document.createElement('a');
        trigger.href = '#';
        trigger.className = 'action-item profile-trigger';
        trigger.innerHTML = '<span class="online-dot"></span><div class="nav-avatar-circle">' + avatarHtml + '</div>';
        trigger.addEventListener('click', (e) => e.preventDefault());

        const menu = document.createElement('div');
        menu.className = 'profile-dropdown-menu';
        menu.innerHTML = [
            '<a href="compte/compte.html?tab=profil" class="dd-user-card" style="text-decoration:none;">',
            '<div class="dd-user-left"><div class="dd-avatar">' + avatarHtml + '</div>',
            '<div><span class="dd-username">' + pseudo + '</span><span class="dd-privacy">🔒 Numéro masqué · Voir profil</span></div></div><span>›</span></a>',
            '<a href="compte/compte.html?tab=wallet" class="dd-wallet-card" style="text-decoration:none;">',
            '<div><span>Porte-monnaie</span><strong>' + Number(currentUser.balance || 0).toLocaleString('fr-FR') + ' GNF</strong><span>Solde disponible</span></div><span>›</span></a>',
            '<div class="dd-activities-grid">',
            '<a href="compte/compte.html?tab=annonces" class="dd-activity-btn">📋 <span>Annonces</span></a>',
            '<a href="compte/compte.html?tab=transactions" class="dd-activity-btn">🪙 <span>Transactions</span></a></div>',
            '<div class="dd-section-title">Mes projets</div>',
            '<a href="compte/compte.html?tab=projets" class="dd-link"><div>🚗 Véhicules & Pièces <small>Alertes auto/moto</small></div><span>›</span></a>',
            '<a href="compte/compte.html?tab=projets" class="dd-link"><div>📱 Électronique & Tech <small>Recherches tech</small></div><span>›</span></a>',
            '<a href="compte/compte.html?tab=projets" class="dd-link"><div>🏪 Boutique & Grossistes <small>Espace pro</small></div><span>›</span></a>',
            '<div class="dd-section-title">Mon compte</div>',
            '<a href="compte/compte.html?tab=infos" class="dd-link">🛡️ Mes informations personnelles <span>›</span></a>',
            '<a href="compte/compte.html?tab=parametres" class="dd-link">⚙️ Mes paramètres <span>›</span></a>',
            '<div class="dd-footer-btns">',
            '<button type="button" class="dd-btn-help" id="ddHelpBtn">💬 Besoin d\'aide ?</button>',
            '<button type="button" class="dd-btn-logout" id="logoutBtn">Me déconnecter</button></div>'
        ].join('');

        wrapper.appendChild(trigger);
        wrapper.appendChild(menu);
        loginLink.replaceWith(wrapper);

        document.getElementById('ddHelpBtn').addEventListener('click', () => {
            window.location.href = 'compte/compte.html?tab=parametres';
        });
        document.getElementById('logoutBtn').addEventListener('click', () => {
            localStorage.removeItem('gsd_user');
            window.location.reload();
        });
    }
}

// 4. ANNONCES SUR LA PAGE D'ACCUEIL
const defaultAds = [
    { id: 101, title: "Toyota RAV4 2019 Automatique", category: "Véhicules", price: 145000000, city: "Conakry", district: "Kipé", sellerName: "Ibrahima_B", rating: "4,9 (28)", delivery: "Remise en main propre", createdAt: "aujourd'hui à 18:42" },
    { id: 102, title: "Appartement 3 pièces moderne", category: "Immobilier", price: 2500000, city: "Conakry", district: "Lambanyi", sellerName: "Aïssatou_C", rating: "5 (14)", delivery: "Visite disponible", createdAt: "aujourd'hui à 16:15" },
    { id: 103, title: "iPhone 14 Pro Max 256Go", category: "Électronique", price: 9200000, city: "Labé", district: "Centre", sellerName: "Mamadou_D", rating: "4,9 (41)", delivery: "Livraison dès 25 000 GNF", createdAt: "hier à 14:20" },
    { id: 104, title: "Kit Solaire Complet 3000W", category: "Maison & Jardin", price: 6800000, city: "Kindia", district: "Manquepas", sellerName: "Ousmane_S", rating: "5 (9)", delivery: "Livraison dès 40 000 GNF", createdAt: "hier à 11:05" },
    { id: 105, title: "Casque Bluetooth sans fil Sony", category: "Électronique", price: 450000, city: "Conakry", district: "Kaloum", sellerName: "Fatoumata_K", rating: "4,8 (19)", delivery: "Livraison dès 15 000 GNF", createdAt: "aujourd'hui à 12:10" }
];

function getAllAds() {
    const publishedAds = JSON.parse(localStorage.getItem('gsd_all_ads')) || [];
    return [...publishedAds, ...defaultAds];
}

function createLbcCard(ad) {
    const locationText = ad.district ? ad.city + ' · ' + ad.district : ad.city;
    const sellerInitial = (ad.sellerName || 'V').charAt(0).toUpperCase();
    const photoContent = ad.photo
        ? '<img src="' + ad.photo + '" alt="' + ad.title + '">'
        : '<span style="color:#009444; font-weight:800; font-size:0.85rem;">📦 ' + ad.category + '</span>';

    const card = document.createElement('div');
    card.className = 'lbc-card';
    card.innerHTML = [
        '<div class="lbc-seller-top"><span class="lbc-seller-dot">' + sellerInitial + '</span>',
        '<span class="lbc-seller-name">' + (ad.sellerName || 'Membre') + '</span>',
        '<span class="lbc-rating">★ ' + (ad.rating || '5 (1)') + '</span></div>',
        '<div class="lbc-photo-box">' + photoContent + '<button type="button" class="lbc-fav-btn">♡</button></div>',
        '<div class="lbc-title">' + ad.title + '</div>',
        '<div class="lbc-price">' + Number(ad.price).toLocaleString('fr-FR') + ' GNF</div>',
        '<span class="lbc-delivery-tag">🚚 ' + (ad.delivery || 'Livraison disponible') + '</span>',
        '<div class="lbc-location">' + locationText + '<br>' + (ad.createdAt || "aujourd'hui") + '</div>'
    ].join('');

    const heartOutline = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#009444" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>';
    const heartFilled = '<svg width="17" height="17" viewBox="0 0 24 24" fill="#009444" stroke="#009444" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>';

    const favBtn = card.querySelector('.lbc-fav-btn');
    favBtn.innerHTML = heartOutline;
    favBtn.dataset.liked = 'false';

    favBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!currentUser) { goToLogin(e); return; }
        const isLiked = favBtn.dataset.liked === 'true';
        favBtn.dataset.liked = isLiked ? 'false' : 'true';
        favBtn.innerHTML = isLiked ? heartOutline : heartFilled;
    });
    card.addEventListener('click', () => {
        localStorage.setItem('gsd_selected_ad', JSON.stringify(ad));
        window.location.href = 'annonce/detail.html';
    });

    return card;
}

function renderSection(container, subtitleText, titleText, catFilter, adsList) {
    if (adsList.length === 0) return;
    const sec = document.createElement('section');
    sec.className = 'home-block';

    if (subtitleText) {
        const sub = document.createElement('p');
        sub.style.cssText = 'font-size:0.85rem; color:#4a4a4a; font-weight:700; margin-bottom:2px;';
        sub.textContent = subtitleText;
        sec.appendChild(sub);
    }

    const hdr = document.createElement('div');
    hdr.className = 'row-header';
    const h3 = document.createElement('h3');
    h3.className = 'block-title';
    h3.style.marginBottom = '0';
    h3.textContent = titleText;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-see-more';
    btn.textContent = "Voir plus d'annonces →";
    btn.addEventListener('click', () => filterByCategory(catFilter));

    hdr.appendChild(h3);
    hdr.appendChild(btn);

    const grid = document.createElement('div');
    grid.className = 'lbc-cards-row';
    adsList.slice(0, 5).forEach(ad => grid.appendChild(createLbcCard(ad)));

    sec.appendChild(hdr);
    sec.appendChild(grid);
    container.appendChild(sec);
}

function renderHomeFeed() {
    const container = document.getElementById('homeFeedSections');
    if (!container) return;
    container.innerHTML = '';

    const allAds = getAllAds();
    renderSection(container, 'En ce moment sur Global Service Digital', 'Annonces à la une en Guinée', 'ALL', allAds);

    ['Véhicules', 'Électronique', 'Immobilier'].forEach(cat => {
        renderSection(container, '', cat, cat, allAds.filter(a => a.category === cat));
    });
}

renderHomeFeed();

// 5. FILTRAGE ET RECHERCHE
const filteredSection = document.getElementById('filteredResultsSection');
const filteredTitle = document.getElementById('filteredTitle');
const filteredGrid = document.getElementById('filteredCardsGrid');
const homeFeedSections = document.getElementById('homeFeedSections');

function filterByCategory(catName) {
    const all = getAllAds();
    const list = catName === 'ALL' ? all : all.filter(a => a.category.toLowerCase() === catName.toLowerCase());
    if (filteredTitle) filteredTitle.textContent = catName === 'ALL' ? 'Toutes les annonces en Guinée' : catName;
    if (filteredGrid) {
        filteredGrid.innerHTML = '';
        list.forEach(ad => filteredGrid.appendChild(createLbcCard(ad)));
    }
    if (homeFeedSections) homeFeedSections.classList.add('hidden');
    if (filteredSection) filteredSection.classList.remove('hidden');
}

const btnClearFilter = document.getElementById('btnClearFilter');
if (btnClearFilter) {
    btnClearFilter.addEventListener('click', () => {
        if (filteredSection) filteredSection.classList.add('hidden');
        if (homeFeedSections) homeFeedSections.classList.remove('hidden');
    });
}

document.querySelectorAll('.trend-card').forEach(card => {
    card.addEventListener('click', (e) => {
        e.preventDefault();
        filterByCategory(card.dataset.cat);
    });
});

document.querySelectorAll('.categories-nav a').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const txt = link.textContent.trim();
        filterByCategory(txt === 'Bons plans !' ? 'ALL' : txt);
    });
});

const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');
if (searchForm) {
    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const q = searchInput.value.trim();
        if (!q) return;

        const recentBox = document.getElementById('recentSearchBox');
        if (recentBox) {
            recentBox.innerHTML = '<strong>🔍 Dernière recherche : "' + q + '"</strong><p>Cliquez pour relancer cette recherche en Guinée</p>';
        }

        const results = getAllAds().filter(a =>
            a.title.toLowerCase().includes(q.toLowerCase()) ||
            a.city.toLowerCase().includes(q.toLowerCase()) ||
            a.category.toLowerCase().includes(q.toLowerCase())
        );
        if (filteredTitle) filteredTitle.textContent = 'Résultats pour "' + q + '"';
        if (filteredGrid) {
            filteredGrid.innerHTML = '';
            results.forEach(ad => filteredGrid.appendChild(createLbcCard(ad)));
        }
        if (homeFeedSections) homeFeedSections.classList.add('hidden');
        if (filteredSection) filteredSection.classList.remove('hidden');
    });
}
