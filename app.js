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

// 1. Protéger le bouton "Déposer une annonce"
const btnDeposer = document.getElementById('btnDeposer');
if (btnDeposer) {
    btnDeposer.addEventListener('click', (e) => {
        if (!currentUser) {
            goToLogin(e);
        } else {
            window.location.href = 'compte/compte.html?tab=annonces';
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

        const dropdownWrapper = document.createElement('div');
        dropdownWrapper.className = 'profile-dropdown-wrapper';

        dropdownWrapper.innerHTML = `
            <a href="#" class="action-item profile-trigger" aria-label="Mon compte">
                <span class="online-dot"></span>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1a1a1a" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                </svg>
            </a>

            <div class="profile-dropdown-menu">
                <!-- Carte Pseudo cliquable vers le profil -->
                <a href="compte/compte.html?tab=profil" class="dd-user-card" style="text-decoration:none;">
                    <div class="dd-user-left">
                        <div class="dd-avatar">${initial}</div>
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
