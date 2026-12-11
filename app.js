// Vérifier si l'utilisateur est connecté
function getConnectedUser() {
    const data = localStorage.getItem('gsd_user');
    if (!data) return null;
    try {
        const user = JSON.parse(data);
        return (user && (user.email || user.identifier)) ? user : null;
    } catch (e) {
        return null;
    }
}

const currentUser = getConnectedUser();

// Redirection vers la page de connexion
function goToLogin(e) {
    if (e) e.preventDefault();
    window.location.href = 'page%20connexion/login.html';
}
const btnDeposer = document.getElementById('btnDeposer');
if (btnDeposer) {
    btnDeposer.addEventListener('click', (e) => {
        if (!currentUser) {
            goToLogin(e);
        } else {
            window.location.href = 'annonce/deposer.html';
        }
    });
}


// 2. Protéger les liens du menu utilisateur (Mes recherches, Favoris, Messages)
const actionLinks = document.querySelectorAll('.user-actions .action-item');
actionLinks.forEach((link) => {
    const label = link.textContent.trim();
    if (label !== 'Se connecter' && !currentUser) {
        link.addEventListener('click', (e) => {
            goToLogin(e);
        });
    }
});

// 3. Remplacer "Se connecter" par l'icône seule + le menu déroulant complet au survol
if (currentUser) {
    const loginLink = document.getElementById('loginNavLink') || actionLinks[actionLinks.length - 1];
    if (loginLink) {
        const firstName = currentUser.firstName || 'Membre';
        const lastName = currentUser.lastName || '';
        const pseudo = lastName ? `${firstName}_${lastName.charAt(0).toUpperCase()}` : firstName;
              const initial = firstName.charAt(0).toUpperCase();
        // Si l'utilisateur a mis une photo, on affiche l'image, sinon l'initiale
        const avatarContent = currentUser.avatarUrl
            ? `<img src="${currentUser.avatarUrl}" alt="${firstName}">`
            : initial;

        const dropdownWrapper = document.createElement('div');
        dropdownWrapper.className = 'profile-dropdown-wrapper';

        dropdownWrapper.innerHTML = `
            <a href="#" class="action-item profile-trigger" aria-label="Mon compte">
                <span class="online-dot"></span>
                <div class="nav-avatar-circle">${avatarContent}</div>
            </a>

            <div class="profile-dropdown-menu">
                <!-- Carte Pseudo cliquable vers le profil -->
                <a href="compte/compte.html?tab=profil" class="dd-user-card" style="text-decoration:none;">
                    <div class="dd-user-left">
                        <div class="dd-avatar">${avatarContent}</div>
                        <div>
                            <span class="dd-username">${pseudo}</span>
                            <span class="dd-privacy">🔒 Numéro masqué · Voir profil</span>
                        </div>
                    </div>
                    <span>›</span>
                </a>


                <!-- Porte-monnaie cliquable -->
                <a href="compte/compte.html?tab=wallet" class="dd-wallet-card" style="text-decoration:none;">
                    <div>
                        <span>Porte-monnaie</span>
                        <strong id="ddWalletAmount">${Number(currentUser.balance || 0).toLocaleString('fr-FR')} GNF</strong>
                        <span>Solde disponible</span>
                    </div>
                    <span>›</span>
                </a>

                <!-- Mes activités -->
                <div class="dd-activities-grid">
                    <a href="compte/compte.html?tab=annonces" class="dd-activity-btn">📋 <span>Annonces</span></a>
                    <a href="compte/compte.html?tab=transactions" class="dd-activity-btn">🪙 <span>Transactions</span></a>
                </div>

                <!-- Mes projets adaptés au marché -->
                <div class="dd-section-title">Mes projets</div>
                <a href="compte/compte.html?tab=projets" class="dd-link">
                    <div>🚗 Véhicules & Pièces <small>Gérer mes alertes auto/moto</small></div>
                    <span>›</span>
                </a>
                <a href="compte/compte.html?tab=projets" class="dd-link">
                    <div>📱 Électronique & Tech <small>Suivre mes recherches</small></div>
                    <span>›</span>
                </a>
                <a href="compte/compte.html?tab=projets" class="dd-link">
                    <div>🏪 Boutique & Grossistes <small>Espace vendeur pro</small></div>
                    <span>›</span>
                </a>

                <!-- Mon compte -->
                <div class="dd-section-title">Mon compte</div>
                <a href="compte/compte.html?tab=infos" class="dd-link">🛡️ Mes informations personnelles <span>›</span></a>
                <a href="compte/compte.html?tab=parametres" class="dd-link">⚙️ Mes paramètres <span>›</span></a>
                <a href="compte/compte.html?tab=parametres" class="dd-link">➕ Nouveautés <span>›</span></a>

                <!-- Boutons bas -->
                <div class="dd-footer-btns">
                    <button type="button" class="dd-btn-help" onclick="window.location.href='compte/compte.html?tab=parametres'">💬 Besoin d'aide ?</button>
                    <button type="button" class="dd-btn-logout" id="logoutBtn">Me déconnecter</button>
                </div>
            </div>
        `;

        loginLink.replaceWith(dropdownWrapper);

        dropdownWrapper.querySelector('.profile-trigger').addEventListener('click', (e) => {
            e.preventDefault();
        });

        document.getElementById('logoutBtn').addEventListener('click', () => {
            localStorage.removeItem('gsd_user');
            window.location.reload();
        });
    }
}

// 4. Gestion de la barre de recherche
const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');
if (searchForm) {
    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const query = searchInput.value.trim();
        if (query) {
            alert(`Recherche lancée pour : "${query}" sur Global Service Digital !`);
        }
    });
}
// =========================================
// 4. AFFICHAGE & RECHERCHE DES ANNONCES
// =========================================

const defaultAds = [
    {
        id: 101,
        title: "Toyota RAV4 2019 Automatique",
        category: "Véhicules",
        condition: "Très bon état",
        price: 145000000,
        city: "Conakry",
        district: "Kipé",
        sellerName: "Ibrahima_B",
        createdAt: "Aujourd'hui"
    },
    {
        id: 102,
        title: "Appartement 3 pièces moderne",
        category: "Immobilier",
        condition: "Neuf",
        price: 2500000,
        city: "Conakry",
        district: "Lambanyi",
        sellerName: "Aïssatou_C",
        createdAt: "Hier"
    },
    {
        id: 103,
        title: "iPhone 14 Pro Max 256Go",
        category: "Électronique",
        condition: "Très bon état",
        price: 9200000,
        city: "Labé",
        district: "Centre",
        sellerName: "Mamadou_D",
        createdAt: "Il y a 2 jours"
    },
    {
        id: 104,
        title: "Kit Solaire Complet 3000W",
        category: "Maison & Jardin",
        condition: "Neuf",
        price: 6800000,
        city: "Kindia",
        district: "Manquepas",
        sellerName: "Ousmane_S",
        createdAt: "Il y a 3 jours"
    }
];

function getAllAds() {
    const publishedAds = JSON.parse(localStorage.getItem('gsd_all_ads')) || [];
    return [...publishedAds, ...defaultAds];
}

const homeAdsGrid = document.getElementById('homeAdsGrid');
const adsSectionTitle = document.getElementById('adsSectionTitle');
const resetFilterBtn = document.getElementById('resetFilterBtn');

function renderHomeAds(adsList, titleText = "Annonces récentes en Guinée", isFiltered = false) {
    if (!homeAdsGrid) return;
    adsSectionTitle.textContent = titleText;
    resetFilterBtn.style.display = isFiltered ? 'inline-block' : 'none';
    homeAdsGrid.innerHTML = '';

    if (adsList.length === 0) {
        homeAdsGrid.innerHTML = '<p style="color:#666; grid-column: 1 / -1;">Aucune annonce trouvée pour cette recherche.</p>';
        return;
    }

    adsList.forEach(ad => {
        const locationText = ad.district ? `${ad.city} (${ad.district})` : ad.city;
        const photoHtml = ad.photo
            ? `<img src="${ad.photo}" alt="${ad.title}">`
            : `<div class="ad-no-photo">📦 ${ad.category}</div>`;

        const card = document.createElement('article');
        card.className = 'ad-card';
        card.innerHTML = `
            <div class="ad-card-img-box">
                <span class="ad-badge-cat">${ad.category}</span>
                ${photoHtml}
            </div>
            <div class="ad-card-body">
                <div>
                    <h3 class="ad-card-title">${ad.title}</h3>
                    <div class="ad-card-price">${Number(ad.price).toLocaleString('fr-FR')} GNF</div>
                    <div class="ad-card-meta">📍 ${locationText} · ${ad.createdAt || 'Récent'}</div>
                </div>
                <div class="ad-card-footer">
                    <span class="ad-seller-tag">👤 ${ad.sellerName || 'Vendeur'}</span>
                    <button type="button" class="btn-contact-seller">💬 Contacter</button>
                </div>
            </div>
        `;

        // Clic sur Contacter -> protégé (connexion requise)
        card.querySelector('.btn-contact-seller').addEventListener('click', (e) => {
            if (!currentUser) {
                goToLogin(e);
            } else {
                window.location.href = 'message/message.html';
            }
        });

        homeAdsGrid.appendChild(card);
    });
}

// Affichage initial
renderHomeAds(getAllAds());

// Bouton "Voir toutes les annonces"
if (resetFilterBtn) {
    resetFilterBtn.addEventListener('click', () => {
        if (searchInput) searchInput.value = '';
        renderHomeAds(getAllAds(), "Annonces récentes en Guinée", false);
    });
}

// Filtrage au clic sur les catégories du menu
const categoryLinks = document.querySelectorAll('.categories-nav a');
categoryLinks.forEach(catLink => {
    catLink.addEventListener('click', (e) => {
        e.preventDefault();
        const selectedCat = catLink.textContent.trim();
        if (selectedCat === 'Bons plans !') {
            renderHomeAds(getAllAds(), "Bons plans en Guinée", true);
            return;
        }
        const filtered = getAllAds().filter(ad =>
            ad.category.toLowerCase() === selectedCat.toLowerCase()
        );
        renderHomeAds(filtered, `Catégorie : ${selectedCat}`, true);
    });
});

// Recherche par mot-clé depuis la barre du haut
const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');
if (searchForm) {
    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const query = searchInput.value.trim().toLowerCase();
        if (!query) {
            renderHomeAds(getAllAds());
            return;
        }
        const results = getAllAds().filter(ad =>
            ad.title.toLowerCase().includes(query) ||
            ad.city.toLowerCase().includes(query) ||
            ad.category.toLowerCase().includes(query)
        );
        renderHomeAds(results, `Résultats pour "${searchInput.value.trim()}"`, true);
    });
}

