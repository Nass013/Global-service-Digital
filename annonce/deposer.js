const user = JSON.parse(localStorage.getItem('gsd_user'));
if (!user) {
    window.location.replace('../page%20connexion/login.html');
}

if (user.city && document.getElementById('adCity')) {
    document.getElementById('adCity').value = user.city;
}

let uploadedPhotos = [];

const photoDropzone = document.getElementById('photoDropzone');
const adPhotoInput = document.getElementById('adPhotoInput');
const previewGrid = document.getElementById('adPhotosPreviewGrid');
const photoPlaceholder = document.getElementById('photoPlaceholder');
const enablePromoCheckbox = document.getElementById('enableAdPromo');
const promoFieldsBox = document.getElementById('adPromoFields');

// Affichage / masquage de l'option Promo lors du dépôt
if (enablePromoCheckbox && promoFieldsBox) {
    enablePromoCheckbox.addEventListener('change', function () {
        const active = this.checked;
        promoFieldsBox.style.display = active ? 'block' : 'none';
        const pPercent = document.getElementById('adPromoPercent');
        const pCode = document.getElementById('adPromoCode');
        const pDate = document.getElementById('adPromoDate');
        if (pPercent) pPercent.required = active;
        if (pCode) pCode.required = active;
        if (pDate) pDate.required = active;
    });
}

photoDropzone.addEventListener('click', () => adPhotoInput.click());

// Compression optimisée (650px, JPEG 0.62 -> ~35 Ko par photo pour publier autant d'annonces que voulu)
const MAX_TOTAL_BYTES = 15 * 1024 * 1024; // 15 Mo au total pour les 10 photos

function compressImage(file, maxW = 1100, quality = 0.8) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const scale = Math.min(1, maxW / img.width);
                canvas.width = Math.round(img.width * scale);
                canvas.height = Math.round(img.height * scale);
                canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL('image/jpeg', quality));
            };
            img.onerror = () => resolve('');
            img.src = e.target.result;
        };
        reader.onerror = () => resolve('');
        reader.readAsDataURL(file);
    });
}

adPhotoInput.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files).slice(0, 10);
    if (files.length === 0) return;

    const totalRawSize = files.reduce((sum, f) => sum + f.size, 0);
    if (totalRawSize > MAX_TOTAL_BYTES) {
        alert('Le poids total des photos sélectionnées dépasse 15 Mo. Veuillez choisir des photos un peu plus légères.');
        adPhotoInput.value = '';
        return;
    }

    const targetWidth = files.length > 6 ? 950 : 1150;
    const targetQuality = files.length > 6 ? 0.72 : 0.82;

    uploadedPhotos = [];
    previewGrid.innerHTML = '';

    for (const file of files) {
        const compressed = await compressImage(file, targetWidth, targetQuality);
        if (!compressed) continue;
        uploadedPhotos.push(compressed);
        const imgEl = document.createElement('img');
        imgEl.src = compressed;
        imgEl.style.cssText = 'width:100%; height:90px; object-fit:cover; border-radius:10px;';
        previewGrid.appendChild(imgEl);
    }

    if (uploadedPhotos.length > 0) {
        photoPlaceholder.style.display = 'none';
        previewGrid.style.display = 'grid';
    }
});

const formEl = document.getElementById('publishAdForm');
if (formEl) formEl.setAttribute('novalidate', 'true');
document.getElementById('publishAdForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const first = user.firstName || 'Membre';
    const last = user.lastName || '';
    const sellerPublicName = last ? `${first}_${last.charAt(0).toUpperCase()}` : first;

    const adId = Date.now();
    const adTitle = document.getElementById('adTitle').value.trim();

    const newAd = {
        id: adId,
        title: adTitle,
        category: document.getElementById('adCategory').value,
        condition: document.getElementById('adCondition').value,
        description: document.getElementById('adDescription').value.trim(),
        price: Number(document.getElementById('adPrice').value),
        city: document.getElementById('adCity').value,
        district: document.getElementById('adDistrict').value.trim(),
        photo: uploadedPhotos[0] || '',
        photos: uploadedPhotos,
        sellerName: sellerPublicName,
        sellerEmail: user.email || '',
        sellerAvatar: user.avatarUrl || '',
        createdAt: new Date().toLocaleDateString('fr-FR')
    };

    // 1. Sauvegarde complète (jusqu'à 10 photos / 15 Mo) dans IndexedDB
    if (window.GSD_DB) {
        try {
            await window.GSD_DB.saveAd(newAd);
        } catch (dbErr) {
            console.error('Erreur IndexedDB :', dbErr);
        }
    }

    // 2. Créer une miniature ultra-légère (~8 Ko) pour localStorage (accueil & profil)
    let thumbPhoto = newAd.photo || '';
    if (thumbPhoto.length > 25000) {
        thumbPhoto = await new Promise((res) => {
            const img = new Image();
            img.onload = () => {
                const c = document.createElement('canvas');
                const s = Math.min(1, 320 / img.width);
                c.width = Math.round(img.width * s);
                c.height = Math.round(img.height * s);
                c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
                res(c.toDataURL('image/jpeg', 0.45));
            };
            img.onerror = () => res('');
            img.src = thumbPhoto;
        });
    }

    const lightAd = {
        ...newAd,
        photo: thumbPhoto,
        photos: thumbPhoto ? [thumbPhoto] : []
    };

    if (!user.myAds) user.myAds = [];
    user.myAds.unshift(lightAd);
    try {
        if (window.gsdSaveUserSecure) window.gsdSaveUserSecure(user);
        else localStorage.setItem('gsd_user', JSON.stringify(user));
    } catch (err) {
        user.myAds = user.myAds.map(a => ({ ...a, photos: a.photo ? [a.photo] : [] }));
        try { localStorage.setItem('gsd_user', JSON.stringify(user)); } catch (e) {}
    }

    let allAds = [];
    try { allAds = JSON.parse(localStorage.getItem('gsd_all_ads')) || []; } catch (e) { allAds = []; }
    allAds.unshift(lightAd);
    try {
        localStorage.setItem('gsd_all_ads', JSON.stringify(allAds));
    } catch (quotaErr) {
        const compactAds = allAds.slice(0, 20).map(a => ({ ...a, photos: a.photo ? [a.photo] : [] }));
        try { localStorage.setItem('gsd_all_ads', JSON.stringify(compactAds)); } catch (e2) {}
    }


    // 3. Si l'option code promo est cochée, création automatique dans les Bons Plans
    if (enablePromoCheckbox && enablePromoCheckbox.checked) {
        const percent = document.getElementById('adPromoPercent').value.trim();
        const promoCode = document.getElementById('adPromoCode').value.trim().toUpperCase().replace(/\s+/g, '');
        const rawDate = document.getElementById('adPromoDate').value;
        const parts = rawDate.split('-');
        const formattedDate = parts.length === 3
            ? `Jusqu'au ${parts[2]}/${parts[1]}/${parts[0]}`
            : 'Offre limitée';

        const newPromo = {
            id: 'user_' + Date.now(),
            adId: adId,
            brand: sellerPublicName,
            percent: percent + '%',
            code: promoCode,
            date: formattedDate,
            desc: `${percent}% sur ${adTitle}`,
            shortDesc: `Sur ${adTitle}`,
            img: '../images/accueil/tendance-tech.jpeg',
            author: sellerPublicName
        };

        try {
            const promos = JSON.parse(localStorage.getItem('gsd_promos_users')) || [];
            promos.unshift(newPromo);
            localStorage.setItem('gsd_promos_users', JSON.stringify(promos));
        } catch (promoErr) {
            console.error('Erreur sauvegarde promo :', promoErr);
        }
    }

    alert('🎉 Votre annonce a été publiée avec succès !');
    window.location.href = '../index.html';
});

