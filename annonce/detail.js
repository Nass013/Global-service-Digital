document.addEventListener('DOMContentLoaded', async () => {
  const currentUser = JSON.parse(localStorage.getItem('gsd_user') || 'null');

  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };
  const setHtml = (id, html) => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
  };

  // 1. Récupération de l'annonce (localStorage + IndexedDB pour toutes les photos)
  const params = new URLSearchParams(window.location.search);
  const urlId = params.get('id');
  const storedSelected = JSON.parse(localStorage.getItem('gsd_selected_ad') || 'null');
  const allAds = [
    ...(JSON.parse(localStorage.getItem('gsd_all_ads') || '[]')),
    ...(JSON.parse(localStorage.getItem('gsd_ads') || '[]')),
    ...(currentUser && Array.isArray(currentUser.myAds) ? currentUser.myAds : [])
  ];

  let selectedAd = null;
  if (urlId) {
    selectedAd = allAds.find(a => String(a.id) === String(urlId));
  }
  if (!selectedAd && storedSelected) {
    selectedAd = allAds.find(a => String(a.id) === String(storedSelected.id)) || storedSelected;
  }
  if (!selectedAd && allAds.length > 0) {
    selectedAd = allAds[0];
  }

  // Charger la galerie complète (jusqu'à 10 photos) depuis IndexedDB
  const targetId = urlId || (selectedAd && selectedAd.id);
  if (targetId && window.GSD_DB) {
    try {
      const dbAds = await window.GSD_DB.getAllAds();
      const fullAd = dbAds.find(a => String(a.id) === String(targetId));
      if (fullAd && Array.isArray(fullAd.photos) && fullAd.photos.length > 0) {
        selectedAd = { ...(selectedAd || {}), ...fullAd };
      }
    } catch (e) {
      console.warn('Lecture IndexedDB galerie :', e);
    }
  }

  if (!selectedAd) {
    window.location.replace('../index.html');
    return;
  }
    function requireLogin(e) {
        if (!currentUser) {
            if (e) e.preventDefault();
            window.location.href = '../page%20connexion/login.html';
            return false;
        }
        return true;
    }

    // 2. Détails principaux & barre fixe
    const formattedPrice = Number(selectedAd.price || 0).toLocaleString('fr-FR') + ' GNF';
    document.title = (selectedAd.title || 'Annonce') + ' - Global Service Digital';

    setText('adBreadcrumb', 'Accueil › ' + (selectedAd.category || 'Annonce') + ' › ' + (selectedAd.city || 'Guinée') + ' › ' + selectedAd.title);
    setText('stickyTitle', selectedAd.title);
    setText('stickyPrice', formattedPrice);
    if (selectedAd.photo) {
        setHtml('stickyThumb', '<img src="' + selectedAd.photo + '" alt="">');
    }

    // 3. Galerie photo + Zoom
    const adPhotos = (selectedAd.photos && selectedAd.photos.length > 0)
        ? selectedAd.photos
        : (selectedAd.photo ? [selectedAd.photo] : []);

    let currentPhotoIndex = 0;
    const imgContainer = document.getElementById('detailImageContainer');
    const btnPrevPhoto = document.getElementById('btnPrevPhoto');
    const btnNextPhoto = document.getElementById('btnNextPhoto');
    const galleryCounter = document.getElementById('galleryCounter');
    const zoomLightbox = document.getElementById('zoomLightbox');
    const zoomLightboxImg = document.getElementById('zoomLightboxImg');

    function renderGalleryPhoto() {
        if (!imgContainer) return;
        if (adPhotos.length === 0) {
            imgContainer.innerHTML = '<div style="text-align:center;color:#009444;padding:40px;"><span style="font-size:3.5rem;">📦</span><br><strong>' + (selectedAd.category || 'Article') + '</strong></div>';
            return;
        }
        imgContainer.innerHTML = '<img src="' + adPhotos[currentPhotoIndex] + '" alt="' + selectedAd.title + '">';
        const imgEl = imgContainer.querySelector('img');
        if (imgEl && zoomLightbox && zoomLightboxImg) {
            imgEl.addEventListener('click', () => {
                zoomLightboxImg.src = adPhotos[currentPhotoIndex];
                zoomLightboxImg.classList.remove('zoomed');
                zoomLightbox.classList.add('open');
            });
        }
        if (adPhotos.length > 1 && btnPrevPhoto && btnNextPhoto && galleryCounter) {
            btnPrevPhoto.style.display = 'flex';
            btnNextPhoto.style.display = 'flex';
            galleryCounter.style.display = 'inline-block';
            galleryCounter.textContent = (currentPhotoIndex + 1) + ' / ' + adPhotos.length;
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
        const closeBtn = document.getElementById('closeZoomBtn');
        if (closeBtn) closeBtn.addEventListener('click', () => zoomLightbox.classList.remove('open'));
        zoomLightbox.addEventListener('click', () => zoomLightbox.classList.remove('open'));
    }

    renderGalleryPhoto();

    // Informations texte
    setText('detailTitle', selectedAd.title || 'Annonce');
    setText('detailPrice', formattedPrice);
    setText('detailDate', 'Publiée ' + (selectedAd.createdAt || selectedAd.date || "aujourd'hui"));
    setText('keyCondition', selectedAd.condition || 'Très bon état');
    setText('keyCategory', selectedAd.category || 'Général');
    setText('keyCity', selectedAd.city || 'Conakry');
    setText('keyDistrict', selectedAd.district || 'Centre');
    setText('detailDescription', selectedAd.description || ('Article disponible à ' + (selectedAd.city || 'Conakry') + '. Contactez le vendeur via la messagerie sécurisée.'));

    // Promo active
    const userPromos = JSON.parse(localStorage.getItem('gsd_promos_users') || '[]');
    const matchingPromo = userPromos.find(p => String(p.adId) === String(selectedAd.id) || String(p.adId) === String(selectedAd.title));
    const titleEl = document.getElementById('detailTitle');
    if (matchingPromo && titleEl) {
        const promoBanner = document.createElement('div');
        promoBanner.style.cssText = 'margin:10px 0;padding:10px 14px;border-radius:12px;background:#dcfce7;color:#14532d;font-weight:800;font-size:0.9rem;display:inline-flex;align-items:center;gap:8px;';
        promoBanner.innerHTML = '🎟️ Offre spéciale : <strong>-' + matchingPromo.percent + '</strong> avec le code <strong>' + matchingPromo.code + '</strong>';
        titleEl.insertAdjacentElement('afterend', promoBanner);
        window.gsdAppliedPromoCode = matchingPromo.code;
    }

    // 4. Carte OpenStreetMap Guinée
    const guineaCities = {
        "Conakry": [9.5370, -13.6773],
        "Kindia": [10.0569, -12.8658],
        "Labé": [11.3182, -12.2833],
        "Kankan": [10.3854, -9.3057],
        "N'Zérékoré": [7.7562, -8.8179],
        "Mamou": [10.3755, -12.0915],
        "Boké": [10.9422, -14.2906],
        "Faranah": [10.0404, -10.7434],
        "Coyah": [9.7064, -13.3847],
        "Dubréka": [9.7911, -13.5233]
    };

    const cityName = selectedAd.city || "Conakry";
    setText('remiseCityText', 'À ' + cityName + " — Rencontrez le vendeur pour vérifier l'article.");
    setText('locFullText', (selectedAd.district ? cityName + ' · ' + selectedAd.district : cityName) + ', Guinée');

     const mapBox = document.querySelector('.map-placeholder');
    if (mapBox) {
        const queryLoc = encodeURIComponent((selectedAd.district ? selectedAd.district + ', ' : '') + cityName + ', Guinée');
        const googleMapsUrl = 'https://google.com' + queryLoc;

        mapBox.style.padding = '20px';
        mapBox.style.cursor = 'pointer';
        mapBox.innerHTML = `
            <a href="${googleMapsUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration:none; color:inherit; display:flex; flex-direction:column; align-items:center; justify-content:center; width:100%; height:100%; gap:10px; text-align:center;">
                <div style="background:#009444; color:#ffffff; padding:10px 22px; border-radius:999px; font-weight:800; font-size:0.95rem; box-shadow:0 4px 12px rgba(0,148,68,0.28); display:inline-flex; align-items:center; gap:8px;">
                    📍 Voir ${selectedAd.district ? selectedAd.district + ' (' + cityName + ')' : cityName} sur Google Maps ↗
                </div>
                <small style="opacity:0.78; font-size:0.82rem;">Cliquez pour ouvrir la carte interactive et calculer l'itinéraire</small>
            </a>
        `;
    }

    // 5. Vendeur
    const sellerName = selectedAd.sellerName || 'Membre_GSD';
    const currentPseudo = currentUser ? (currentUser.lastName ? currentUser.firstName + '_' + currentUser.lastName.charAt(0).toUpperCase() : currentUser.firstName) : '';
    const sellerPhoto = selectedAd.sellerAvatar || (currentUser && currentPseudo === sellerName ? currentUser.avatarUrl : '');
    const sellerAvatarHtml = sellerPhoto ? '<img src="' + sellerPhoto + '" alt="' + sellerName + '">' : sellerName.charAt(0).toUpperCase();
    const sellerRating = '★ ' + (selectedAd.rating || '5 (12)');

    setHtml('sideSellerAvatar', sellerAvatarHtml);
    setText('sideSellerName', sellerName);
    setText('sideSellerRating', sellerRating);
    setHtml('bottomSellerAvatar', sellerAvatarHtml);
    setText('bottomSellerName', sellerName);
    setText('bottomSellerRating', sellerRating);
    setText('otherAdsTitle', 'Les annonces de ' + sellerName);

    document.querySelectorAll('.seller-card-top, .seller-left-info').forEach(el => {
        el.addEventListener('click', () => {
            localStorage.setItem('gsd_public_seller', JSON.stringify({ name: sellerName, avatar: sellerPhoto, city: cityName }));
        });
    });

    // 6. Scroll & Suivre
    window.addEventListener('scroll', () => {
        const bar = document.getElementById('stickyAdBar');
        if (bar) bar.classList.toggle('visible', window.scrollY > 360);
    });

    const btnFollow = document.getElementById('btnFollowSeller');
    if (btnFollow) {
        if (currentUser && Array.isArray(currentUser.following) && currentUser.following.some(f => f.name === sellerName)) {
            btnFollow.textContent = '✔ Suivi';
        }
        btnFollow.addEventListener('click', (e) => {
            if (!requireLogin(e)) return;
            if (!Array.isArray(currentUser.following)) currentUser.following = [];
            const idx = currentUser.following.findIndex(f => f.name === sellerName);
            if (idx === -1) {
                currentUser.following.push({ name: sellerName, avatar: sellerPhoto, city: cityName });
                btnFollow.textContent = '✔ Suivi';
            } else {
                currentUser.following.splice(idx, 1);
                btnFollow.textContent = 'Suivre';
            }
            localStorage.setItem('gsd_user', JSON.stringify(currentUser));
        });
    }

// 7. Bouton Message (sécurisé contre le dépassement de mémoire localStorage)
['sideMsgBtn', 'stickyMsgBtn'].forEach(id => {
  const el = document.getElementById(id);
  if (el) {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!requireLogin(e)) return;

      const chatPayload = {
        adId: selectedAd.id || Date.now(),
        adTitle: selectedAd.title || selectedAd.titre || 'Annonce',
        adPrice: selectedAd.price || selectedAd.prix || 0,
        sellerName: sellerName || 'Vendeur',
        sellerAvatar: '',
        sellerCity: cityName || 'Conakry'
      };

      try {
        localStorage.setItem('gsd_chat_context', JSON.stringify(chatPayload));
      } catch (err) {
        console.warn("Memoire pleine, passage via URL :", err);
      }

      const params = new URLSearchParams({
        adId: chatPayload.adId,
        title: chatPayload.adTitle,
        price: chatPayload.adPrice,
        seller: chatPayload.sellerName,
        city: chatPayload.sellerCity
      });
      window.location.href = "../message/message.html?" + params.toString();
    });
  }
});


    // 8. Bouton Acheter (sécurisé contre le dépassement de mémoire localStorage)
    const sideBuyBtn = document.getElementById('sideBuyBtn');
    if (sideBuyBtn) {
        sideBuyBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (!requireLogin(e)) return;

            const finalPrice = window.calculerPrixAvecPromo
                ? window.calculerPrixAvecPromo(selectedAd.price)
                : selectedAd.price;

            const safePhoto = (selectedAd.photo && selectedAd.photo.length > 1500000) ? '' : (selectedAd.photo || '');
            const adForCheckout = {
                id: selectedAd.id,
                title: selectedAd.title,
                category: selectedAd.category,
                city: selectedAd.city,
                district: selectedAd.district,
                sellerName: sellerName,
                photo: safePhoto,
                originalPrice: selectedAd.price,
                price: finalPrice,
                appliedPromoCode: window.gsdAppliedPromoCode || ''
            };

            try {
                localStorage.setItem('gsd_checkout_ad', JSON.stringify(adForCheckout));
            } catch (err) {
                console.warn("Mémoire pleine, sauvegarde sans photo :", err);
                adForCheckout.photo = '';
                try { localStorage.setItem('gsd_checkout_ad', JSON.stringify(adForCheckout)); } catch (e2) {}
            }

            window.location.href = 'paiement.html';
        });
    }
    
    // 9. Menu partage & Cœurs favoris
    const btnShareAd = document.getElementById('btnShareAd');
    const shareDropdown = document.getElementById('shareDropdown');
    if (btnShareAd && shareDropdown) {
        const pageUrl = encodeURIComponent(window.location.href);
        const shareText = encodeURIComponent('Découvrez "' + selectedAd.title + '" à ' + formattedPrice + ' : ');

        const shareWa = document.getElementById('shareWhatsapp');
        const shareFb = document.getElementById('shareFacebook');
        const shareMl = document.getElementById('shareMail');
        const shareIg = document.getElementById('shareInstagram');
        const shareCp = document.getElementById('shareCopyLink');

        if (shareWa) shareWa.href = 'https://whatsapp.com' + shareText + pageUrl;
        if (shareFb) shareFb.href = 'https://facebook.com' + pageUrl;
        if (shareMl) shareMl.href = 'mailto:?subject=' + encodeURIComponent(selectedAd.title) + '&body=' + shareText + pageUrl;

        if (shareIg) {
            shareIg.addEventListener('click', () => {
                if (navigator.clipboard) navigator.clipboard.writeText(window.location.href);
                alert('Lien copié ! Collez-le dans votre story ou message Instagram.');
            });
        }
        if (shareCp) {
            shareCp.addEventListener('click', () => {
                if (navigator.clipboard) navigator.clipboard.writeText(window.location.href);
                alert('🔗 Lien copié !');
                shareDropdown.classList.remove('open');
            });
        }

        btnShareAd.addEventListener('click', (e) => {
            e.stopPropagation();
            shareDropdown.classList.toggle('open');
        });
        document.addEventListener('click', () => shareDropdown.classList.remove('open'));
    }

    const heartOut = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#009444" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>';
    const heartFill = '<svg width="18" height="18" viewBox="0 0 24 24" fill="#009444" stroke="#009444" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>';

    const favBtns = [document.getElementById('stickyFavBtn'), document.getElementById('btnMainFav')];
    favBtns.forEach(btn => {
        if (!btn) return;
        const savedDetailFavs = JSON.parse(localStorage.getItem('gsd_favorites') || '[]');
        const isDetailLiked = savedDetailFavs.some(f => String(f.id || f.title) === String(selectedAd.id || selectedAd.title));
        btn.innerHTML = isDetailLiked ? heartFill : heartOut;
        btn.dataset.liked = isDetailLiked ? 'true' : 'false';

        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (!requireLogin(e)) return;
            const next = btn.dataset.liked === 'true' ? 'false' : 'true';
            favBtns.forEach(b => {
                if (b) {
                    b.dataset.liked = next;
                    b.innerHTML = next === 'true' ? heartFill : heartOut;
                }
            });

            let favs = JSON.parse(localStorage.getItem('gsd_favorites') || '[]');
            const adId = selectedAd.id || selectedAd.title;

            if (next === 'true') {
                if (!favs.some(f => String(f.id || f.title) === String(adId))) {
                    const safePhoto = (selectedAd.photo && selectedAd.photo.length > 50000) ? '' : (selectedAd.photo || '');
                    favs.unshift({
                        id: adId,
                        title: selectedAd.title,
                        price: selectedAd.price,
                        city: selectedAd.city,
                        district: selectedAd.district,
                        category: selectedAd.category,
                        sellerName: selectedAd.sellerName,
                        photo: safePhoto
                    });
                }
            } else {
                favs = favs.filter(f => String(f.id || f.title) !== String(adId));
            }

            try {
                localStorage.setItem('gsd_favorites', JSON.stringify(favs));
            } catch (err) {
                localStorage.setItem('gsd_favorites', JSON.stringify(favs.map(i => ({ ...i, photo: '' }))));
            }

            if (typeof window.refreshFavBadge === 'function') window.refreshFavBadge();
        });
    });

    // 10. Autres annonces du vendeur
    const otherGrid = document.getElementById('sellerOtherAds');
    if (otherGrid) {
        const otherAds = allAds.filter(a => String(a.id) !== String(selectedAd.id)).slice(0, 4);
        if (otherAds.length === 0) {
            otherGrid.innerHTML = '<p style="color:#6b7280;">Aucune autre annonce disponible pour le moment.</p>';
        } else {
            otherGrid.innerHTML = otherAds.map(ad => `
                <a href="detail.html?id=${encodeURIComponent(ad.id || '')}" class="other-ad-card" style="text-decoration:none;color:inherit;display:block;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;">
                    <div style="height:130px;background:#f3f4f6;display:flex;align-items:center;justify-content:center;overflow:hidden;">
                        ${ad.photo ? `<img src="${ad.photo}" alt="${ad.title}" style="width:100%;height:100%;object-fit:cover;">` : '<span style="font-size:2rem;">📦</span>'}
                    </div>
                    <div style="padding:10px;">
                        <strong style="display:block;font-size:0.95rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${ad.title}</strong>
                        <span style="color:#009444;font-weight:700;font-size:0.9rem;">${Number(ad.price || 0).toLocaleString('fr-FR')} GNF</span>
                    </div>
                </a>
            `).join('');
        }
    }
});
