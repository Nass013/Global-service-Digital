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
            alert(`Bienvenue ${currentUser.firstName || currentUser.fullName}, ouverture du formulaire d'annonce !`);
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

// 3. Si l'utilisateur EST connecté : afficher uniquement l'icône profil + menu au survol
if (currentUser) {
    const loginLink = document.getElementById('loginNavLink') || actionLinks[actionLinks.length - 1];
    if (loginLink) {
        const displayName = currentUser.firstName || currentUser.fullName || 'Mon profil';
        const userCity = currentUser.city || 'Guinée';

        // Création du conteneur avec menu déroulant au survol
        const dropdownWrapper = document.createElement('div');
        dropdownWrapper.className = 'profile-dropdown-wrapper';

        dropdownWrapper.innerHTML = `
            <a href="#" class="action-item profile-trigger" aria-label="Menu profil">
                <span class="online-dot"></span>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#009444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                </svg>
                <span>Profil ▾</span>
            </a>

            <div class="profile-dropdown-menu">
                <div class="dropdown-header">
                    <span class="dropdown-user-name">${displayName}</span>
                    <span class="dropdown-user-city">📍 ${userCity}</span>
                </div>
                <a href="profil.html" class="dropdown-item">👤 Mon profil</a>
                <a href="mes-annonces.html" class="dropdown-item">📦 Mes annonces</a>
                <a href="message/message.html" class="dropdown-item">💬 Messages</a>
                <a href="parametres.html" class="dropdown-item">⚙️ Paramètres</a>
                <div class="dropdown-divider"></div>
                <a href="#" class="dropdown-item logout-item" id="logoutBtn">🚪 Se déconnecter</a>
            </div>
        `;

        // Remplace l'ancien lien "Se connecter" par ce menu propre
        loginLink.replaceWith(dropdownWrapper);

        // Empêcher le saut en haut de page au clic sur l'icône profil
        dropdownWrapper.querySelector('.profile-trigger').addEventListener('click', (e) => {
            e.preventDefault();
        });

        // Action du bouton "Se déconnecter"
        document.getElementById('logoutBtn').addEventListener('click', (e) => {
            e.preventDefault();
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
