const currentUser = JSON.parse(localStorage.getItem('gsd_user'));
const selectedAd = JSON.parse(localStorage.getItem('gsd_selected_ad'));

// Si aucune annonce n'a été sélectionnée, retour à l'accueil
if (!selectedAd) {
    window.location.replace('../index.html');
}

function requireLogin(e) {
    if (!currentUser) {
        if (e) e.preventDefault();
        window.location.href = '../page%20connexion/login.html';
        return false;
    }
    return true;
}

// Remplir toutes les informations de l'annonce
document.title = selectedAd.title + ' - Global Service Digital';
document.getElementById('adBreadcrumb').textContent = `Accueil › ${selectedAd.category} › ${selectedAd.city} › ${selectedAd.title}`;

// Barre fixe
document.getElementById('stickyTitle').textContent = selectedAd.title;
document.getElementById('stickyPrice').textContent = Number(selectedAd.price).toLocaleString('fr-FR') + ' GNF';
if (selectedAd.photo) {
    document.getElementById('stickyThumb').innerHTML = `<img src="${selectedAd.photo}" alt="">`;
}

// Photo principale
const imgContainer = document.getElementById('detailImageContainer');
if (selectedAd.photo) {
    imgContainer.innerHTML = `<img src="${selectedAd.photo}" alt="${selectedAd.title}">`;
} else {
    imgContainer.innerHTML = `<div style="text-align:center; color:#009444;"><span style="font-size:3.5rem;">📦</span><br><strong>${selectedAd.category}</strong></div>`;
}

// Infos principales & clés
document.getElementById('detailTitle').textContent = selectedAd.title;
document.getElementById('detailPrice').textContent = Number(selectedAd.price).toLocaleString('fr-FR') + ' GNF';
document.getElementById('detailDate').textContent = `Publiée ${selectedAd.createdAt || "aujourd'hui"}`;
document.getElementById('keyCondition').textContent = selectedAd.condition || 'Très bon état';
document.getElementById('keyCategory').textContent = selectedAd.category;
document.getElementById('keyCity').textContent = selectedAd.city;
document.getElementById('keyDistrict').textContent = selectedAd.district || 'Centre';

document.getElementById('detailDescription').textContent =
    selectedAd.description ||
    `Article en ${selectedAd.condition || 'très bon état'} disponible à ${selectedAd.city}. Contactez le vendeur via la messagerie sécurisée Global Service Digital.`;

// Localisation
const fullLoc = selectedAd.district ? `${selectedAd.city} · ${selectedAd.district}, Guinée` : `${selectedAd.city}, Guinée`;
document.getElementById('remiseCityText').textContent = `À ${selectedAd.city} — Rencontrez le vendeur pour vérifier l'article avant de valider le paiement.`;
document.getElementById('locFullText').textContent = fullLoc;
document.getElementById('mapPinCity').textContent = selectedAd.city;

// Vendeur (numéro de téléphone masqué)
const sellerName = selectedAd.sellerName || 'Membre_GSD';
const sellerInit = sellerName.charAt(0).toUpperCase();
const sellerRating = `★ ${selectedAd.rating || '5 (12)'}`;

document.getElementById('sideSellerAvatar').textContent = sellerInit;
document.getElementById('sideSellerName').textContent = sellerName;
document.getElementById('sideSellerRating').textContent = sellerRating;

document.getElementById('bottomSellerAvatar').textContent = sellerInit;
document.getElementById('bottomSellerName').textContent = sellerName;
document.getElementById('bottomSellerRating').textContent = sellerRating;
document.getElementById('otherAdsTitle').textContent = `Les annonces de ${sellerName}`;

// Affichage de la barre fixe au scroll
window.addEventListener('scroll', () => {
    const bar = document.getElementById('stickyAdBar');
    if (window.scrollY > 360) bar.classList.add('visible');
    else bar.classList.remove('visible');
});

// Bouton Suivre
const btnFollow = document.getElementById('btnFollowSeller');
btnFollow.addEventListener('click', (e) => {
    if (!requireLogin(e)) return;
    btnFollow.textContent = btnFollow.textContent === 'Suivre' ? '✔ Suivi' : 'Suivre';
});

// Boutons Message (protégés)
['sideMsgBtn', 'stickyMsgBtn', 'navMsgLink'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
        el.addEventListener('click', (e) => {
            if (!requireLogin(e)) return;
            window.location.href = '../message/message.html';
        });
    }
});

// Bouton Acheter (Paiement sécurisé via porte-monnaie GNF)
document.getElementById('sideBuyBtn').addEventListener('click', (e) => {
    if (!requireLogin(e)) return;
    const price = Number(selectedAd.price);
    const bal = Number(currentUser.balance || 0);
    if (bal < price) {
        alert(`Votre solde (${bal.toLocaleString('fr-FR')} GNF) est insuffisant pour cet article (${price.toLocaleString('fr-FR')} GNF). Rechargez votre porte-monnaie dans Mon compte !`);
        window.location.href = '../compte/compte.html?tab=wallet';
        return;
    }
    if (confirm(`Confirmer l'achat sécurisé de "${selectedAd.title}" pour ${price.toLocaleString('fr-FR')} GNF ?`)) {
        currentUser.balance -= price;
        if (!currentUser.transactions) currentUser.transactions = [];
        currentUser.transactions.unshift({
            ref: 'ACH-' + Math.floor(10000 + Math.random() * 90000),
            type: `Achat : ${selectedAd.title}`,
            detail: `Vendeur ${sellerName}`,
            amount: `-${price.toLocaleString('fr-FR')} GNF`,
            date: new Date().toLocaleDateString('fr-FR')
        });
        localStorage.setItem('gsd_user', JSON.stringify(currentUser));
        alert('🎉 Achat confirmé ! Votre paiement est sécurisé jusqu\'à la réception de l\'article.');
        window.location.href = '../compte/compte.html?tab=transactions';
    }
});
// 1. Bouton Partager l'annonce (copie le lien ou ouvre le partage)
const btnShareAd = document.getElementById('btnShareAd');
if (btnShareAd) {
    btnShareAd.addEventListener('click', () => {
        const shareUrl = window.location.href;
        if (navigator.share) {
            navigator.share({
                title: selectedAd.title + ' - Global Service Digital',
                text: 'Regarde cette annonce en Guinée : ' + selectedAd.title + ' à ' + Number(selectedAd.price).toLocaleString('fr-FR') + ' GNF',
                url: shareUrl
            });
        } else if (navigator.clipboard) {
            navigator.clipboard.writeText(shareUrl);
            alert('🔗 Lien de l\'annonce copié ! Vous pouvez le coller et l\'envoyer.');
        } else {
            alert('Lien de l\'annonce : ' + shareUrl);
        }
    });
}

// 2. Boutons Favoris en vert (#009444) + sauvegarde dans localStorage
let savedFavs = JSON.parse(localStorage.getItem('gsd_favorites')) || [];
let isAdFav = savedFavs.some(item => item.id === selectedAd.id);

const favButtons = [document.getElementById('stickyFavBtn'), document.getElementById('btnMainFav')];

function updateFavHearts() {
    favButtons.forEach(btn => {
        if (!btn) return;
        const path = btn.querySelector('path');
        if (path) {
            path.setAttribute('fill', isAdFav ? '#009444' : 'none');
        } else {
            btn.style.color = '#009444';
            btn.textContent = isAdFav ? '💚' : '♡';
        }
    });
}

updateFavHearts();

favButtons.forEach(btn => {
    if (!btn) return;
    btn.addEventListener('click', (e) => {
        if (!requireLogin(e)) return;
        isAdFav = !isAdFav;

        if (isAdFav) {
            savedFavs.unshift(selectedAd);
        } else {
            savedFavs = savedFavs.filter(item => item.id !== selectedAd.id);
        }
        localStorage.setItem('gsd_favorites', JSON.stringify(savedFavs));
        updateFavHearts();
    });
});
// Partager l'annonce
const btnShareAd = document.getElementById('btnShareAd');
if (btnShareAd) {
    btnShareAd.addEventListener('click', () => {
        const shareUrl = window.location.href;
        if (navigator.share) {
            navigator.share({
                title: selectedAd.title + ' - Global Service Digital',
                url: shareUrl
            });
        } else if (navigator.clipboard) {
            navigator.clipboard.writeText(shareUrl);
            alert('🔗 Lien de l\'annonce copié !');
        }
    });
}

// Injecter et activer le cœur vert (#009444) automatiquement
const greenHeartOutline = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#009444" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>';
const greenHeartFilled = '<svg width="18" height="18" viewBox="0 0 24 24" fill="#009444" stroke="#009444" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>';

let savedFavs = JSON.parse(localStorage.getItem('gsd_favorites')) || [];
let isAdFav = savedFavs.some(item => item.id === selectedAd.id);
const favBtns = [document.getElementById('stickyFavBtn'), document.getElementById('btnMainFav')];

function renderDetailFavs() {
    favBtns.forEach(btn => {
        if (btn) btn.innerHTML = isAdFav ? greenHeartFilled : greenHeartOutline;
    });
}

renderDetailFavs();

favBtns.forEach(btn => {
    if (!btn) return;
    btn.addEventListener('click', (e) => {
        if (!requireLogin(e)) return;
        isAdFav = !isAdFav;
        if (isAdFav) {
            savedFavs.unshift(selectedAd);
        } else {
            savedFavs = savedFavs.filter(item => item.id !== selectedAd.id);
        }
        localStorage.setItem('gsd_favorites', JSON.stringify(savedFavs));
        renderDetailFavs();
    });
});
