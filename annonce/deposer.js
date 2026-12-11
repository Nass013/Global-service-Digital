const user = JSON.parse(localStorage.getItem('gsd_user'));
if (!user) {
    window.location.replace('../page%20connexion/login.html');
}

// Pré-remplir la ville de l'utilisateur
if (user.city) {
    document.getElementById('adCity').value = user.city;
}

let uploadedPhotoData = null;

const photoDropzone = document.getElementById('photoDropzone');
const adPhotoInput = document.getElementById('adPhotoInput');
const adPhotoPreview = document.getElementById('adPhotoPreview');
const photoPlaceholder = document.getElementById('photoPlaceholder');

photoDropzone.addEventListener('click', () => {
    adPhotoInput.click();
});

adPhotoInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        uploadedPhotoData = event.target.result;
        adPhotoPreview.src = uploadedPhotoData;
        adPhotoPreview.classList.remove('hidden');
        photoPlaceholder.classList.add('hidden');
    };
    reader.readAsDataURL(file);
});

// Soumission de l'annonce
document.getElementById('publishAdForm').addEventListener('submit', (e) => {
    e.preventDefault();

    const first = user.firstName || 'Membre';
    const last = user.lastName || '';
    const sellerPublicName = last ? `${first}_${last.charAt(0).toUpperCase()}` : first;

    const newAd = {
        id: Date.now(),
        title: document.getElementById('adTitle').value.trim(),
        category: document.getElementById('adCategory').value,
        condition: document.getElementById('adCondition').value,
        description: document.getElementById('adDescription').value.trim(),
        price: Number(document.getElementById('adPrice').value),
        city: document.getElementById('adCity').value,
        district: document.getElementById('adDistrict').value.trim(),
        photo: uploadedPhotoData || '',
        sellerName: sellerPublicName, // Sans numéro de téléphone !
        createdAt: new Date().toLocaleDateString('fr-FR')
    };

    // 1. Ajouter dans les annonces de l'utilisateur
    if (!user.myAds) user.myAds = [];
    user.myAds.unshift(newAd);
    localStorage.setItem('gsd_user', JSON.stringify(user));

    // 2. Ajouter dans le catalogue global du site (pour la page d'accueil)
    const allAds = JSON.parse(localStorage.getItem('gsd_all_ads')) || [];
    allAds.unshift(newAd);
    localStorage.setItem('gsd_all_ads', JSON.stringify(allAds));

    alert('🎉 Votre annonce a été publiée avec succès sur Global Service Digital !');
    window.location.href = '../index.html';
});
