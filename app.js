// =========================================
// 1. VÉRIFICATION DE CONNEXION UTILISATEUR
// =========================================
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

// =========================================
// 2. PROTECTION DES BOUTONS POUR LES VISITEURS
// =========================================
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

const btnBannerDeposer = document.getElementById('btnBannerDeposer');
if (btnBannerDeposer) {
    btnBannerDeposer.addEventListener('click', (e) => {
        if (!currentUser) {
            goToLogin(e);
        } else {
            window.location.href = 'annonce/deposer.html';
        }
    });
}

const actionLinks = document.querySelectorAll('.user-actions .action-item');
actionLinks.forEach((link) => {
    const label = link.textContent.trim();
    if (label !== 'Se connecter' && !currentUser) {
        link.addEventListener('click', (e) => {
            goToLogin(e);
        });
    }
});

// =========================================
// 3. AVATAR PROFIL & MENU DÉROULANT SI CONNECTÉ
// =========================================
if (currentUser) {
    const loginLink = document.getElementById('loginNavLink') || actionLinks[actionLinks.length - 1];
    if (loginLink) {
        const firstName = currentUser.firstName || 'Membre';
        const lastName = currentUser.lastName || '';
        const pseudo = lastName ? `${firstName}_${lastName.charAt(0).toUpperCase()}` : firstName;
        const initial = firstName.charAt(0).toUpperCase();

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

                <a href="compte/compte.html?tab=wallet" class="dd-wallet-card" style="text-decoration:none;">
                    <div>
                        <span>Porte-monnaie</span>
                        <strong id="ddWalletAmount">${Number(currentUser.balance || 0).toLocaleString('fr-FR')} GNF</strong>
                        <span>Solde disponible</span>
                    </div>
                    <span>›</span>
                </a>

                <div class="dd-activities-grid">
                    <a href="compte/compte.html?tab=annonces" class="dd-activity-btn">📋 <span>Annonces</span></a>
                    <a href="compte/compte.html?tab=transactions" class="dd-activity-btn">🪙 <span>Transactions</span></a>
                </div>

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

                <div class="dd-section-title">Mon compte</div>
                <a href="compte/compte.html?tab=infos" class="dd-link">🛡️ Mes informations personnelles <span>›</span></a>
                <a href="compte/compte.html?tab=parametres" class="dd-link">⚙️ Mes paramètres <span>›</span></a>
                <a href="compte/compte.html?tab=parametres" class="dd-link">➕ Nouveautés <span>›</span></a>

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

// =========================================
// 4. AFFICHAGE DES ANNONCES (STYLE LEBONCOIN)
// =========================================
const defaultAds = [
    {
        id: 101,
        title: "Toyota RAV4 2019 Automatique",
        category: "Véhicules",
        price: 145000000,
        city: "Conakry",
        district: "Kipé",
        sellerName: "Ibrahima_B",
        rating: "4,9 (28)",
        delivery: "Remise en main propre",
        createdAt: "aujourd'hui à 18:42"
    },
    {
        id: 102,
        title: "Appartement 3 pièces moderne",
        category: "Immobilier",
        price: 2500000,
        city: "Conakry",
        district: "Lambanyi",
        sellerName: "Aïssatou_C",
        rating: "5 (14)",
        delivery: "Visite disponible",
        createdAt: "aujourd'hui à 16:15"
    },
    {
        id: 103,
        title: "iPhone 14 Pro Max 256Go",
        category: "Électronique",
        price: 9200000,
        city: "Labé",
        district: "Centre",
        sellerName: "Mamadou_D",
        rating: "4,9 (41)",
        delivery: "Livraison dès 25 000 GNF",
        createdAt: "hier à 14:20"
    },
    {
        id: 104,
        title: "Kit Solaire Complet 3000W",
        category: "Maison & Jardin",
        price: 6800000,
        city: "Kindia",
        district: "Manquepas",
        sellerName: "Ousmane_S",
        rating: "5 (9)",
        delivery: "Livraison dès 40 000 GNF",
        createdAt: "hier à 11:05"
    },
    {
        id: 105,
        title: "Casque Bluetooth sans fil Sony",
        category: "Électronique",
        price: 450000,
        city: "Conakry",
        district: "Kaloum",
        sellerName: "Fatoumata_K",
        rating: "4,8 (19)",
        delivery: "Livraison dès 15 000 GNF",
        createdAt: "aujourd'hui à 12:10"
    }
];

function getAllAds() {
    const publishedAds = JSON.parse(localStorage.getItem('gsd_all_ads')) || [];
    return [...publishedAds, ...defaultAds];
}

function createLbcCard(ad) {
    const locationText = ad.district ? `${ad.city} · ${ad.district}` : ad.city;
    const sellerInitial = (ad.sellerName || 'V').charAt(0).toUpperCase();
    const photoContent = ad.photo
        ? `<img src="${ad.photo}" alt="${ad.title}">`
        : `<span style="color:#009444; font-weight:800; font-size:0.85rem;">📦 ${ad.category}</span>`;

    const card = document.createElement('div');
    card.className = 'lbc-card';
    card.innerHTML = `
        <div class="lbc-seller-top">
            <span class="lbc-seller-dot">${sellerInitial}</span>
            <span class="lbc-seller-name">${ad.sellerName || 'Membre'}</span>
            <span class="lbc-rating">★ ${ad.rating || '5 (1)'}</span>
        </div>
        <div class="lbc-photo-box">
            ${photoContent}
            <button type="button" class="lbc-fav-btn" title="Ajouter aux favoris">♡</button>
        </div>
        <div class="lbc-title">${ad.title}</div>
        <div class="lbc-price">${Number(ad.price).toLocaleString('fr-FR')} GNF</div>
        <span class="lbc-delivery-tag">🚚 ${ad.delivery || 'Livraison disponible'}</span>
        <div class="lbc-location">${locationText}<br>${ad.createdAt || "aujourd'hui"}</div>
    `;

    const favBtn = card.querySelector('.lbc-fav-btn');
    favBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!currentUser) {
            goToLogin(e);
            return;
        }
        favBtn.textContent = favBtn.textContent === '♡' ? '❤️' : '♡';
    });

    card.addEventListener('click', (e) => {
        if (!currentUser) {
            goToLogin(e);
        } else {
            window.location.href = 'message/message.html';
        }
    });

    return card;
}

function renderHomeFeed() {
    const container = document.getElementById('homeFeedSections');
    if (!container) return;
    container.innerHTML = '';

    const allAds = getAllAds();

    const recentSection = document.createElement('section');
    recentSection.className = 'home-block';
    recentSection.innerHTML = `
