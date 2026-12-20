const user = JSON.parse(localStorage.getItem('gsd_user'));
if (!user) {
    window.location.replace('../page%20connexion/login.html');
}

if (user.city) {
    document.getElementById('adCity').value = user.city;
}

let uploadedPhotos = [];

const photoDropzone = document.getElementById('photoDropzone');
const adPhotoInput = document.getElementById('adPhotoInput');
const previewGrid = document.getElementById('adPhotosPreviewGrid');
const photoPlaceholder = document.getElementById('photoPlaceholder');

photoDropzone.addEventListener('click', () => adPhotoInput.click());

// Fonction pour redimensionner proprement chaque image (max 3 photos)
function compressImage(file) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const maxW = 800;
                const scale = Math.min(1, maxW / img.width);
                canvas.width = img.width * scale;
                canvas.height = img.height * scale;
                canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL('image/jpeg', 0.78));
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    });
}

adPhotoInput.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files).slice(0, 10); // Maximum 10 photos
    if (files.length === 0) return;

    uploadedPhotos = [];
    previewGrid.innerHTML = '';

    for (const file of files) {
        const compressed = await compressImage(file);
        uploadedPhotos.push(compressed);
        const imgEl = document.createElement('img');
        imgEl.src = compressed;
        imgEl.style.cssText = 'width:100%; height:120px; object-fit:cover; border-radius:10px; border:1px solid #ccebd8;';
        previewGrid.appendChild(imgEl);
    }

    photoPlaceholder.style.display = 'none';
    previewGrid.style.display = 'grid';
});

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
        photo: uploadedPhotos[0] || '',
        photos: uploadedPhotos, // Tableau de 1 à 3 photos
        sellerName: sellerPublicName,
        sellerAvatar: user.avatarUrl || '',
        createdAt: new Date().toLocaleDateString('fr-FR')
    };

    if (!user.myAds) user.myAds = [];
    user.myAds.unshift(newAd);
    localStorage.setItem('gsd_user', JSON.stringify(user));

    const allAds = JSON.parse(localStorage.getItem('gsd_all_ads')) || [];
    allAds.unshift(newAd);
    localStorage.setItem('gsd_all_ads', JSON.stringify(allAds));

    alert('🎉 Votre annonce a été publiée avec succès !');
    window.location.href = '../index.html';
});
