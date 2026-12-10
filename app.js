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

// 2. Protéger tous les liens du menu utilisateur (Mes recherches, Favoris, Messages)
const actionLinks = document.querySelectorAll('.user-actions .action-item');
actionLinks.forEach((link) => {
    const label = link.textContent.trim();
    // On laisse "Se connecter" fonctionner normalement, et on bloque tout le reste si non connecté
    if (label !== 'Se connecter' && !currentUser) {
        link.addEventListener('click', (e) => {
            goToLogin(e);
        });
    }
});

// 3. Si l'utilisateur EST connecté, afficher son prénom + option Déconnexion
if (currentUser) {
    const loginLink = document.getElementById('loginNavLink') || actionLinks[actionLinks.length - 1];
    if (loginLink) {
        const span = loginLink.querySelector('span');
        if (span) {
            span.textContent = `${currentUser.firstName || 'Mon compte'} (Déconnexion)`;
        }
        loginLink.href = '#';
        loginLink.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('gsd_user');
            window.location.reload();
        });
    }
}

// 4. Gestion de la barre de recherche (accessible aux visiteurs)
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
