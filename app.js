// Initialisation des icônes Lucide
lucide.createIcons();

// Gestion de la barre de recherche
const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');

searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = searchInput.value.trim();
    if (query) {
        alert(`Recherche lancée pour : "${query}" sur Global Service Digital !`);
    }
});

// Gestion du bouton "Déposer une annonce"
const btnDeposer = document.getElementById('btnDeposer');
btnDeposer.addEventListener('click', () => {
    alert('Ouverture du formulaire pour déposer une annonce en Guinée !');
});

