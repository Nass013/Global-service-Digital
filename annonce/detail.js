const currentUser = JSON.parse(localStorage.getItem('gsd_user'));
const selectedAd = JSON.parse(localStorage.getItem('gsd_selected_ad'));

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

// 1. Remplir les détails de l'annonce
document.title = selectedAd.title + ' - Global Service Digital';
document.getElementById('adBreadcrumb').textContent = `Accueil › ${selectedAd.category} › ${selectedAd.city} › ${selectedAd.title}`;

document.getElementById('stickyTitle').textContent = selectedAd.title;
document.getElementById('stickyPrice').textContent = Number(selectedAd.price).toLocaleString('fr-FR') + ' GNF';
if (selectedAd.photo) {
    document.getElementById('stickyThumb').innerHTML = `<img src="${selectedAd.photo}" alt="">`;
}

// Galerie photo (maximum 3 photos) + défilement + Zoom au clic
const adPhotos = (selectedAd.photos && selectedAd.photos.length > 0)
    ? selectedAd.photos.slice(0, 3)
    : (selectedAd.photo ? [selectedAd.photo] : []);

let currentPhotoIndex = 0;
const imgContainer = document.getElementById('detailImageContainer');
const btnPrevPhoto = document.getElementById('btnPrevPhoto');
const btnNextPhoto = document.getElementById('btnNextPhoto');
const galleryCounter = document.getElementById('galleryCounter');
const zoomLightbox = document.getElementById('zoomLightbox');
const zoomLightboxImg = document.getElementById('zoomLightboxImg');

function renderGalleryPhoto() {
    if (adPhotos.length === 0) {
        imgContainer.innerHTML = `<div style="text-align:center; color:#009444;"><span style="font-size:3.5rem;">📦</span><br><strong>${selectedAd.category}</strong></div>`;
        return;
    }

    imgContainer.innerHTML = `<img src="${adPhotos[currentPhotoIndex]}" alt="${selectedAd.title}" title="Cliquer pour agrandir et zoomer">`;

    // Clic sur la photo -> ouvre le zoom plein écran
    imgContainer.querySelector('img').addEventListener('click', () => {
        zoomLightboxImg.src = adPhotos[currentPhotoIndex];
        zoomLightboxImg.classList.remove('zoomed');
        zoomLightbox.classList.add('open');
    });

    if (adPhotos.length > 1) {
        btnPrevPhoto.style.display = 'flex';
        btnNextPhoto.style.display = 'flex';
        galleryCounter.style.display = 'inline-block';
        galleryCounter.textContent = `${currentPhotoIndex + 1} / ${adPhotos.length}`;
    }
}

if (btnPrevPhoto && btnNextPhoto) {
    btnPrevPhoto.addEventListener('click', (e) => {
        e.stopPropagation();
        currentPhotoIndex = (currentPhotoIndex - 1 + adPhotos.length) % adPhotos.length;
        renderGalleryPhoto();
    });

    btnNextPhoto.addEventListener('click', (e) => {
        e.stopPropagation();
        currentPhotoIndex = (currentPhotoIndex + 1) % adPhotos.length;
        renderGalleryPhoto();
    });
}

if (zoomLightbox && zoomLightboxImg) {
    zoomLightboxImg.addEventListener('click', (e) => {
        e.stopPropagation();
        zoomLightboxImg.classList.toggle('zoomed');
    });
    document.getElementById('closeZoomBtn').addEventListener('click', () => zoomLightbox.classList.remove('open'));
    zoomLightbox.addEventListener('click', () => zoomLightbox.classList.remove('open'));
}

renderGalleryPhoto();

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

const fullLoc = selectedAd.district ? `${selectedAd.city} · ${selectedAd.district}, Guinée` : `${selectedAd.city}, Guinée`;
document.getElementById('remiseCityText').textContent = `À ${selectedAd.city} — Rencontrez le vendeur pour vérifier l'article avant de valider le paiement.`;
document.getElementById('locFullText').textContent = fullLoc;
document.getElementById('mapPinCity').textContent = selectedAd.city;

// 2. Informations du vendeur (Photo de profil si disponible + clic vers le profil)
const sellerName = selectedAd.sellerName || 'Membre_GSD';
const sellerInit = sellerName.charAt(0).toUpperCase();
const sellerRating = `★ ${selectedAd.rating || '5 (12)'}`;

const currentPseudo = currentUser
    ? (currentUser.lastName ? `${currentUser.firstName}_${currentUser.lastName.charAt(0).toUpperCase()}` : currentUser.firstName)
    : '';
const sellerPhoto = selectedAd.sellerAvatar || (currentUser && currentPseudo === sellerName ? currentUser.avatarUrl : '');

const sellerAvatarHtml = sellerPhoto
    ? `<img src="${sellerPhoto}" alt="${sellerName}">`
    : sellerInit;

document.getElementById('sideSellerAvatar').innerHTML = sellerAvatarHtml;
document.getElementById('sideSellerName').textContent = sellerName;
document.getElementById('sideSellerRating').textContent = sellerRating;

document.getElementById('bottomSellerAvatar').innerHTML = sellerAvatarHtml;
document.getElementById('bottomSellerName').textContent = sellerName;
document.getElementById('bottomSellerRating').textContent = sellerRating;
document.getElementById('otherAdsTitle').textContent = `Les annonces de ${sellerName}`;

document.querySelectorAll('.seller-card-top, .seller-left-info').forEach(el => {
    el.addEventListener('click', (e) => {
        if (!requireLogin(e)) return;
        window.location.href = '../compte/compte.html?tab=profil';
    });
});

// 3. Barre fixe au défilement
window.addEventListener('scroll', () => {
    const bar = document.getElementById('stickyAdBar');
    if (bar) {
        if (window.scrollY > 360) bar.classList.add('visible');
        else bar.classList.remove('visible');
    }
});

// 4. Boutons Suivre, Message et Acheter
const btnFollow = document.getElementById('btnFollowSeller');
if (btnFollow) {
    btnFollow.addEventListener('click', (e) => {
        if (!requireLogin(e)) return;
        btnFollow.textContent = btnFollow.textContent === 'Suivre' ? '✔ Suivi' : 'Suivre';
    });
}
// Ouvrir la messagerie avec les informations exactes de cette annonce
['sideMsgBtn', 'stickyMsgBtn'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
        el.addEventListener('click', (e) => {
            if (!requireLogin(e)) return;
            localStorage.setItem('gsd_chat_context', JSON.stringify({
                adId: selectedAd.id,
                adTitle: selectedAd.title,
                adPrice: selectedAd.price,
                sellerName: sellerName,
                sellerCity: selectedAd.city
            }));
            window.location.href = '../message/message.html';
        });
    }
});
const sideBuyBtn = document.getElementById('sideBuyBtn');
if (sideBuyBtn) {
    sideBuyBtn.addEventListener('click', (e) => {
        if (!requireLogin(e)) return;
        const price = Number(selectedAd.price);
        const bal = Number(currentUser.balance || 0);
        if (bal < price) {
            alert(`Solde insuffisant (${bal.toLocaleString('fr-FR')} GNF). Rechargez votre porte-monnaie dans Mon compte !`);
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
            alert('🎉 Achat confirmé ! Paiement sécurisé.');
            window.location.href = '../compte/compte.html?tab=transactions';
        }
    });
}

// 5. Menu déroulant de partage (WhatsApp, Facebook, Instagram, Mail, Lien)
const btnShareAd = document.getElementById('btnShareAd');
const shareDropdown = document.getElementById('shareDropdown');

if (btnShareAd && shareDropdown) {
    const pageUrl = encodeURIComponent(window.location.href);
    const shareText = encodeURIComponent(`Découvrez "${selectedAd.title}" à ${Number(selectedAd.price).toLocaleString('fr-FR')} GNF sur Global Service Digital : `);

    document.getElementById('shareWhatsapp').href = `https://wa.me{shareText}${pageUrl}`;
    document.getElementById('shareFacebook').href = `https://facebook.com{pageUrl}`;
    document.getElementById('shareMail').href = `mailto:?subject=${encodeURIComponent(selectedAd.title)}&body=${shareText}${pageUrl}`;

    document.getElementById('shareInstagram').addEventListener('click', () => {
        if (navigator.clipboard) navigator.clipboard.writeText(window.location.href);
        alert('Lien copié ! Collez-le dans votre story ou message Instagram.');
    });

    document.getElementById('shareCopyLink').addEventListener('click', () => {
        if (navigator.clipboard) navigator.clipboard.writeText(window.location.href);
        alert('🔗 Lien de l\'annonce copié !');
        shareDropdown.classList.remove('open');
    });

    btnShareAd.addEventListener('click', (e) => {
        e.stopPropagation();
        shareDropdown.classList.toggle('open');
    });

    document.addEventListener('click', () => {
        shareDropdown.classList.remove('open');
    });
}

// 6. Boutons Favoris en vert (#009444)
const heartOutline = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#009444" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>';
const heartFilled = '<svg width="18" height="18" viewBox="0 0 24 24" fill="#009444" stroke="#009444" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>';

const detailFavBtns = [document.getElementById('stickyFavBtn'), document.getElementById('btnMainFav')];
detailFavBtns.forEach(btn => {
    if (!btn) return;
    btn.innerHTML = heartOutline;
    btn.dataset.liked = 'false';

    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!requireLogin(e)) return;
        const isLiked = btn.dataset.liked === 'true';
        const nextState = isLiked ? 'false' : 'true';
        detailFavBtns.forEach(b => {
            if (!b) return;
            b.dataset.liked = nextState;
            b.innerHTML = nextState === 'true' ? heartFilled : heartOutline;
        });
    });
});
