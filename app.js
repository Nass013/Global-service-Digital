const APP_ROOT = document.currentScript ? new URL('.', document.currentScript.src).href : './';
// 1. GESTION DE LA CONNEXION
function getConnectedUser() {
    const data = localStorage.getItem('gsd_user');
    if (!data) return null;
    try {
        const user = JSON.parse(data);
        return (user && (user.email || user.identifier || user.firstName)) ? user : null;
    } catch (e) {
        return null;
    }
}

const currentUser = getConnectedUser();
if (currentUser && currentUser.settings && currentUser.settings.theme === 'dark') {
    document.body.classList.add('dark-theme');
}
function goToLogin(e) {
    if (e) e.preventDefault();
    window.location.href = 'page%20connexion/login.html';
}

// 2. PROTECTION DES BOUTONS POUR LES VISITEURS
['btnDeposer', 'btnBannerDeposer'].forEach(id => {
    const btn = document.getElementById(id);
    if (btn) {
        btn.addEventListener('click', (e) => {
            if (!currentUser) goToLogin(e);
            else window.location.href = 'annonce/deposer.html';
        });
    }
});

const actionLinks = document.querySelectorAll('.user-actions .action-item');
actionLinks.forEach((link) => {
    if (link.textContent.trim() !== 'Se connecter' && !currentUser) {
        link.addEventListener('click', (e) => goToLogin(e));
    }
});

// 3. AVATAR PROFIL & MENU DÉROULANT SI CONNECTÉ
if (currentUser) {
    const loginLink = document.getElementById('loginNavLink') || actionLinks[actionLinks.length - 1];
    if (loginLink) {
        const firstName = currentUser.firstName || 'Membre';
        const lastName = currentUser.lastName || '';
        const pseudo = lastName ? firstName + '_' + lastName.charAt(0).toUpperCase() : firstName;
        const initial = firstName.charAt(0).toUpperCase();
        const avatarHtml = currentUser.avatarUrl
            ? '<img src="' + currentUser.avatarUrl + '" alt="' + firstName + '">'
            : initial;

        const wrapper = document.createElement('div');
        wrapper.className = 'profile-dropdown-wrapper';
        wrapper.style.cssText = 'border: none !important; outline: none !important; background: transparent !important; box-shadow: none !important; padding: 0 !important;';
        const trigger = document.createElement('a');
        trigger.href = '#';
        trigger.className = 'action-item profile-trigger';
        trigger.style.cssText = 'border: none !important; outline: none !important; background: transparent !important; box-shadow: none !important; padding: 0 !important;';
        trigger.innerHTML = '<span class="online-dot"></span><div class="nav-avatar-circle">' + avatarHtml + '</div>';
        trigger.addEventListener('click', (e) => e.preventDefault());

        const menu = document.createElement('div');
        menu.className = 'profile-dropdown-menu';
        menu.innerHTML = [
          '<a href="' + APP_ROOT + 'compte/compte.html?tab=profil" class="dd-user-card" style="text-decoration:none;">',
          '<div class="dd-user-left"><div class="dd-avatar">' + avatarHtml + '</div>',
          '<div><span class="dd-username">' + pseudo + '</span><span class="dd-privacy">🔒 Numéro masqué • Voir profil</span></div></div><span>›</span></a>',
          '<a href="' + APP_ROOT + 'compte/compte.html?tab=wallet" class="dd-wallet-card" style="text-decoration:none;">',
          '<div><span>Porte-monnaie</span><strong>' + Number(currentUser.balance || 0).toLocaleString('fr-FR') + ' GNF</strong><small>Solde disponible</small></div><span>›</span></a>',
          '<div class="dd-activities-grid">',
          '<a href="' + APP_ROOT + 'compte/compte.html?tab=annonces" class="dd-activity-btn">📋 <span>Annonces</span></a>',
          '<a href="' + APP_ROOT + 'compte/compte.html?tab=transactions" class="dd-activity-btn">🪙 <span>Transactions</span></a></div>',
          '<div class="dd-section-title">Mes projets</div>',
          '<a href="' + APP_ROOT + 'compte/compte.html?tab=projets" class="dd-link"><div>🚗 Véhicules & Pièces <small>Alertes auto/moto</small></div><span>›</span></a>',
          '<a href="' + APP_ROOT + 'compte/compte.html?tab=projets" class="dd-link"><div>📱 Électronique & Tech <small>Recherches tech</small></div><span>›</span></a>',
          '<a href="' + APP_ROOT + 'compte/compte.html?tab=projets" class="dd-link"><div>🏪 Boutique & Grossistes <small>Espace pro</small></div><span>›</span></a>',
          '<div class="dd-section-title">Mon compte</div>',
          '<a href="' + APP_ROOT + 'compte/compte.html?tab=infos" class="dd-link"><div>🛡️ Mes informations personnelles</div><span>›</span></a>',
          '<a href="' + APP_ROOT + 'compte/compte.html?tab=parametres" class="dd-link"><div>⚙️ Mes paramètres</div><span>›</span></a>',
          '<div class="dd-footer-btns">',
          '<button type="button" class="dd-btn-help" id="ddHelpBtn">💬 Besoin d\'aide ?</button>',
          '<button type="button" class="dd-btn-logout" id="logoutBtn">Me déconnecter</button></div>'
        ].join('');


        wrapper.appendChild(trigger);
        wrapper.appendChild(menu);
        loginLink.replaceWith(wrapper);

        document.getElementById('ddHelpBtn').addEventListener('click', () => {
            window.location.href = 'compte/compte.html?tab=parametres';
        });
        document.getElementById('logoutBtn').addEventListener('click', () => {
            localStorage.removeItem('gsd_user');
            window.location.reload();
        });
    }
}

// 4. ANNONCES SUR LA PAGE D'ACCUEIL
const defaultAds = [];

function getAllAds() {
  let publishedAds = [];
  let soldTitles = [];
  try { publishedAds = JSON.parse(localStorage.getItem('gsd_all_ads')) || []; } catch (e) {}
  try {
    const u = JSON.parse(localStorage.getItem('gsd_user') || 'null');
    if (publishedAds.length === 0 && u && Array.isArray(u.myAds) && u.myAds.length > 0) {
      publishedAds = u.myAds;
      localStorage.setItem('gsd_all_ads', JSON.stringify(publishedAds));
    }
    if (u && Array.isArray(u.transactions)) {
      soldTitles = u.transactions
        .filter(t => String(t.type || t.label || t.title || '').toLowerCase().includes('achat validé'))
        .map(t => {
          const raw = String(t.label || t.title || '');
          const m = raw.match(/:\s*(.+?)(?:\s*·|$)/);
          return m ? m[1].trim().toLowerCase() : '';
        })
        .filter(Boolean);
    }
  } catch (e) {}

  return [...publishedAds, ...defaultAds].filter(ad => {
    if (!ad || ad.sold === true || ad.vendu === true || ad.status === 'sold' || ad.statut === 'vendu') return false;
    const t = String(ad.title || '').trim().toLowerCase();
    return !soldTitles.includes(t);
  });
}



function createLbcCard(ad) {
    const locationText = ad.district ? ad.city + ' · ' + ad.district : ad.city;
    const sellerInitial = (ad.sellerName || 'V').charAt(0).toUpperCase();
    const photoContent = ad.photo
        ? '<img src="' + ad.photo + '" alt="' + ad.title + '">'
        : '<span style="color:#009444; font-weight:800; font-size:0.85rem;">📦 ' + ad.category + '</span>';

    const card = document.createElement('div');
    card.className = 'lbc-card';
    card.innerHTML = [
        '<div class="lbc-seller-top"><span class="lbc-seller-dot">' + sellerInitial + '</span>',
        '<span class="lbc-seller-name">' + (ad.sellerName || 'Membre') + '</span>',
        '<span class="lbc-rating">★ ' + (ad.rating || '5 (1)') + '</span></div>',
        '<div class="lbc-photo-box">' + photoContent + '<button type="button" class="lbc-fav-btn">♡</button></div>',
        '<div class="lbc-title">' + ad.title + '</div>',
        '<div class="lbc-price">' + Number(ad.price).toLocaleString('fr-FR') + ' GNF</div>',
        '<span class="lbc-delivery-tag">🚚 ' + (ad.delivery || 'Livraison disponible') + '</span>',
        '<div class="lbc-location">' + locationText + '<br>' + (ad.createdAt || "aujourd'hui") + '</div>'
    ].join('');

    const heartOutline = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#009444" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>';
    const heartFilled = '<svg width="17" height="17" viewBox="0 0 24 24" fill="#009444" stroke="#009444" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>';

    const savedFavs = JSON.parse(localStorage.getItem('gsd_favorites')) || [];
    const isAlreadyFav = savedFavs.some(f => String(f.id || f.title) === String(ad.id || ad.title));

    const favBtn = card.querySelector('.lbc-fav-btn');
    favBtn.innerHTML = isAlreadyFav ? heartFilled : heartOutline;
    favBtn.dataset.liked = isAlreadyFav ? 'true' : 'false';

    favBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!currentUser) { goToLogin(e); return; }
        const isLiked = favBtn.dataset.liked === 'true';
        favBtn.dataset.liked = isLiked ? 'false' : 'true';
      favBtn.innerHTML = isLiked ? heartOutline : heartFilled;
      let favs = [];
      try {
        favs = JSON.parse(localStorage.getItem('gsd_favorites')) || [];
      } catch (e) {
        favs = [];
      }

      const adId = ad.id || ad.title;
      if (!isLiked) {
        if (!favs.some(f => String(f.id || f.title) === String(adId))) {
          // On exclut la lourde image Base64 (si > 50 Ko) pour ne jamais saturer le localStorage
          const safePhoto = (ad.photo && ad.photo.length > 15000000) ? '' : (ad.photo || '');
          favs.unshift({
            id: adId,
            title: ad.title,
            price: ad.price,
            city: ad.city,
            district: ad.district,
            category: ad.category,
            sellerName: ad.sellerName,
            photo: safePhoto
          });
        }
      } else {
        favs = favs.filter(f => String(f.id || f.title) !== String(adId));
      }

      try {
        localStorage.setItem('gsd_favorites', JSON.stringify(favs));
      } catch (err) {
        // En dernier recours, on vide les anciennes photos et on sauvegarde uniquement les infos texte
        const minimalFavs = favs.map(item => ({ ...item, photo: '' }));
        localStorage.setItem('gsd_favorites', JSON.stringify(minimalFavs));
      }

      // Mise à jour immédiate et garantie du compteur rouge dans la barre de navigation
      if (typeof window.refreshFavBadge === 'function') {
        window.refreshFavBadge();
      } else {
        document.querySelectorAll('.fav-count-badge').forEach(b => {
          b.textContent = favs.length;
          b.style.setProperty('display', favs.length > 0 ? 'flex' : 'none', 'important');
        });
      }
    });

      card.addEventListener('click', () => {
        try {
          localStorage.setItem('gsd_selected_ad', JSON.stringify(ad));
        } catch (err) {
          // Si le stockage local est plein, on sauvegarde l'annonce sans ses photos lourdes (detail.js les récupérera via l'id)
          const lightAd = Object.assign({}, ad, { photo: '', photos: [] });
          try {
            localStorage.setItem('gsd_selected_ad', JSON.stringify(lightAd));
          } catch (e2) {}
        }
        const adParam = ad.id ? '?id=' + encodeURIComponent(ad.id) : '';
        window.location.href = 'annonce/detail.html' + adParam;
      });

    return card;
}

function renderSection(container, subtitleText, titleText, catFilter, adsList) {
    if (adsList.length === 0) return;
    const sec = document.createElement('section');
    sec.className = 'home-block';

    if (subtitleText) {
        const sub = document.createElement('p');
        sub.style.cssText = 'font-size:0.85rem; color:#4a4a4a; font-weight:700; margin-bottom:2px;';
        sub.textContent = subtitleText;
        sec.appendChild(sub);
    }

    const hdr = document.createElement('div');
    hdr.className = 'row-header';
    const h3 = document.createElement('h3');
    h3.className = 'block-title';
    h3.style.marginBottom = '0';
    h3.textContent = titleText;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-see-more';
    btn.textContent = "Voir plus d'annonces →";
    btn.addEventListener('click', () => filterByCategory(catFilter));

    hdr.appendChild(h3);
    hdr.appendChild(btn);

    const grid = document.createElement('div');
    grid.className = 'lbc-cards-row';
    if (adsList.length === 0) {
        grid.innerHTML = '<div style="grid-column: 1 / -1; background: #ffffff; border: 1px dashed #d0d5dd; border-radius: 14px; padding: 22px; text-align: center; color: #666;"><strong style="color:#1a1a1a;">Aucune annonce publiée ici pour le moment</strong><br><small>Soyez le premier à déposer une annonce dans cette catégorie !</small></div>';
        } else {
        adsList.slice(0, 5).forEach(ad => grid.appendChild(createLbcCard(ad)));
    }

    sec.appendChild(hdr);
    sec.appendChild(grid);
    container.appendChild(sec);
}

function renderHomeFeed() {
    const container = document.getElementById('homeFeedSections');
    if (!container) return;
    container.innerHTML = '';

    const allAds = getAllAds();
    renderSection(container, 'En ce moment sur Global Service Digital', 'Annonces à la une en Guinée', 'ALL', allAds);

    const mainCats = ['Véhicules', 'Électronique', 'Immobilier', 'Matériel pro', 'Emploi', 'Mode', 'Maison & Jardin', 'Famille', 'Loisirs', 'Autres'];
    allAds.forEach(a => {
      if (a.category && !mainCats.some(c => c.toLowerCase() === a.category.toLowerCase())) {
        mainCats.push(a.category);
      }
    });

    mainCats.forEach(cat => {
      const items = allAds.filter(a => a.category && a.category.toLowerCase() === cat.toLowerCase());
      if (items.length > 0) {
        renderSection(container, '', cat, cat, items);
      }
    });

}

renderHomeFeed();

// 5. FILTRAGE ET RECHERCHE
const filteredSection = document.getElementById('filteredResultsSection');
const filteredTitle = document.getElementById('filteredTitle');
const filteredGrid = document.getElementById('filteredCardsGrid');
const homeFeedSections = document.getElementById('homeFeedSections');

function filterByCategory(catName) {
    const all = getAllAds();
    const list = catName === 'ALL' ? all : all.filter(a => a.category.toLowerCase() === catName.toLowerCase());
    if (filteredTitle) filteredTitle.textContent = catName === 'ALL' ? 'Toutes les annonces en Guinée' : catName;
    if (filteredGrid) {
        filteredGrid.innerHTML = '';
        list.forEach(ad => filteredGrid.appendChild(createLbcCard(ad)));
    }
    if (homeFeedSections) homeFeedSections.classList.add('hidden');
    if (filteredSection) filteredSection.classList.remove('hidden');
}

const btnClearFilter = document.getElementById('btnClearFilter');
if (btnClearFilter) {
    btnClearFilter.addEventListener('click', () => {
        if (filteredSection) filteredSection.classList.add('hidden');
        if (homeFeedSections) homeFeedSections.classList.remove('hidden');
    });
}

document.querySelectorAll('.trend-card').forEach(card => {
    card.addEventListener('click', (e) => {
        e.preventDefault();
        filterByCategory(card.dataset.cat);
    });
});

document.querySelectorAll('.categories-nav a').forEach(link => {
  link.addEventListener('click', (e) => {
    if (link.classList.contains('bons-plans')) return;
    e.preventDefault();
    const txt = link.textContent.trim();
    filterByCategory(txt === 'Bons plans !' ? 'ALL' : txt);
  });
});
const searchForm = document.getElementById('searchForm') || document.getElementById('globalSearchForm');
const searchInput = document.getElementById('searchInput') || document.getElementById('globalSearchInput');
if (searchForm && searchInput) {
    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        e.stopImmediatePropagation();
        const q = searchInput.value.trim();
        if (!q) return;
        window.location.href = 'categories/categorie.html?q=' + encodeURIComponent(q);
    }, true);
}


// Appliquer automatiquement tes images locales de images/accueil/ sur les blocs de l'accueil
(function applyHomeCustomImages() {
    // 1. Bannière "C'est le moment de vendre"
    document.querySelectorAll('.sell-cta-banner').forEach(box => {
        box.style.setProperty('background', "linear-gradient(rgba(0,0,0,0.42), rgba(0,0,0,0.42)), url('images/accueil/banniere-vendre.jpeg') center/cover no-repeat", 'important');
        box.style.setProperty('color', '#ffffff', 'important');
        const h = box.querySelector('h1, h2, h3, p');
        if (h) h.style.setProperty('color', '#ffffff', 'important');
    });


    // 2. Les 5 cartes "Tendance en ce moment"
    const trendImagesMap = {
        "Changez de décor": "images/accueil/tendance-decor.jpg",
        "Équipez-vous": "images/accueil/tendance-tech.jpeg",
        "Relevez de nouveaux défis": "images/accueil/tendance-defis.jpeg",
        "Trouvez votre nouveau cocon": "images/accueil/tendance-cocon.jpeg",
        "Véhicules & Mobilité": "images/accueil/tendance-vehicules.jpeg"
    };

    document.querySelectorAll('.trend-card').forEach(card => {
        const span = card.querySelector('span');
        const txt = (span ? span.textContent : card.textContent).trim();
        if (trendImagesMap[txt]) {
            card.style.setProperty('background', "linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.15) 65%), url('" + trendImagesMap[txt] + "') center/cover no-repeat", 'important');
            card.style.setProperty('color', '#ffffff', 'important');
        }
    });
})();
   // Synchronisation instantanée en temps réel dès que gsd_favorites est modifié
  function syncFromStorage() {
    const favs = JSON.parse(localStorage.getItem('gsd_favorites')) || [];
    const favTitles = favs.map(item => String(item.title).trim().toLowerCase());

    document.querySelectorAll('.lbc-card').forEach(card => {
      const title = card.querySelector('.lbc-title')?.textContent.trim().toLowerCase();
      if (!title) return;
      const isFav = favTitles.includes(title);

      const btn = card.querySelector('.lbc-fav-btn');
      const svg = btn?.querySelector('svg');
           if (btn) btn.classList.toggle('active', isFav);
           if (svg) {
        svg.setAttribute('fill', isFav ? '#009444' : 'none');
        svg.setAttribute('stroke', isFav ? '#009444' : 'currentColor');
      }

    });

    if (typeof refreshHomeBadges === 'function') refreshHomeBadges();
}

  // Synchroniser le thème (clair, sombre ou appareil) y compris au retour arrière (pageshow)
  function applyGlobalTheme() {
    const u = JSON.parse(localStorage.getItem('gsd_user'));
    const sysDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const t = (u && u.settings && u.settings.theme) || localStorage.getItem('gsd_theme') || 'light';
    const isDark = t === 'dark' || (t === 'system' && sysDark);
    document.body.classList.toggle('dark-theme', !!isDark);
  }
  applyGlobalTheme();
  window.addEventListener('pageshow', applyGlobalTheme);
  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyGlobalTheme);
  }

  // Déclencher à la milliseconde exacte où localStorage est modifié (zéro attente)
  const origSetItem = localStorage.setItem;
  localStorage.setItem = function (key) {
    origSetItem.apply(this, arguments);
    if (key === 'gsd_favorites') syncFromStorage();
  };
  window.addEventListener('pageshow', syncFromStorage);
    function sauvegarderRechercheActuelle(motCle, categorie, lieu, prixMax) {
  const recherches = JSON.parse(localStorage.getItem('gsd_recherches')) || [];

  // Construit l'URL réelle avec les paramètres de recherche
  const params = new URLSearchParams();
  if (motCle) params.set('q', motCle);
  if (categorie) params.set('cat', categorie);
  if (lieu) params.set('lieu', lieu);
  if (prixMax) params.set('max', prixMax);

  const nouvelleRecherche = {
    id: Date.now(),
    titre: motCle || categorie || 'Recherche personnalisée',
    categorie: categorie || '',
    lieu: lieu || '',
    prixMax: prixMax || '',
    alerte: true,
    url: `../index.html?${params.toString()}`
  };

  recherches.unshift(nouvelleRecherche);
  localStorage.setItem('gsd_recherches', JSON.stringify(recherches));
  alert('Recherche sauvegardée avec succès !');
}
    // Déclenche automatiquement la recherche si un paramètre ?q=... est présent dans l'URL
    window.addEventListener('DOMContentLoaded', () => {
      const params = new URLSearchParams(window.location.search);
      const motCleUrl = params.get('q');
    
      if (motCleUrl) {
        // Attend un court instant que navbar.js ait injecté #globalSearchInput
        setTimeout(() => {
          const searchInput = document.getElementById('globalSearchInput');
          const searchForm = document.getElementById('globalSearchForm');
    
          if (searchInput) {
            searchInput.value = motCleUrl;
            // Déclenche l'événement 'input' au cas où ton filtre fonctionne en temps réel
            searchInput.dispatchEvent(new Event('input', { bubbles: true }));
          }
    
          if (searchForm) {
            // Déclenche la soumission du formulaire si ton filtre s'active au submit
            searchForm.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
          }
        }, 100);
      }
    });
     // Liaison entre "Mes recherches" (gsd_recherches) et "Recherches récentes" sur l'accueil
    window.addEventListener('DOMContentLoaded', () => {
      const conteneurRecentes = document.getElementById('recentSearchBox');
      if (!conteneurRecentes) return;
    
        let u = null;
        try { u = JSON.parse(localStorage.getItem('gsd_user') || 'null'); } catch (e) {}
    
        const soldIds = new Set((JSON.parse(localStorage.getItem('gsd_sold_ads') || '[]')).map(String));
        const purchasedTexts = [
          ...((u && Array.isArray(u.transactions) ? u.transactions : []).map(tx => `${tx.type || ''} ${tx.detail || ''}`.toLowerCase())),
          ...Array.from(soldIds).map(id => id.toLowerCase())
        ];
    
        const allAds = [
          ...(JSON.parse(localStorage.getItem('gsd_all_ads') || '[]')),
          ...(JSON.parse(localStorage.getItem('gsd_ads') || '[]')),
          ...(u && Array.isArray(u.myAds) ? u.myAds : [])
        ].filter(ad => !soldIds.has(String(ad.id)) && ad.status !== 'sold');
    
      const toutesRecherches = JSON.parse(localStorage.getItem('gsd_recherches')) || [];
    
    // Supprime uniquement les recherches dont l'annonce a été vendue
    const recherches = toutesRecherches.filter(r => {
      const q = (r.titre || '').trim().toLowerCase();
      if (!q) return false;
      if (r.adId && soldIds.has(String(r.adId))) return false;
      if (purchasedTexts.some(txt => txt.includes(q))) return false;
      return true;
    });
    
    if (recherches.length !== toutesRecherches.length) {
      localStorage.setItem('gsd_recherches', JSON.stringify(recherches));
    }
    
    // Si aucune recherche, on s'arrête ici pour laisser le message HTML par défaut visible
    if (recherches.length === 0) {
      return;
    }
    
    conteneurRecentes.style.cssText = 'display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 12px; width: 100%; background: transparent; border: none; padding: 0; text-align: left;';
    
    conteneurRecentes.innerHTML = recherches.slice(0, 6).map(r => {
      const rawTitre = (r.titre || '').trim();
      const titre = rawTitre.replace(/^Résultats pour\s*["«']?|["»']?$/gi, '').trim();
      const qClean = titre.toLowerCase();
      const targetUrl = APP_ROOT + 'categories/categorie.html?q=' + encodeURIComponent(titre);
    
      const matchAd = allAds.find(ad =>
        (ad.title || '').toLowerCase().includes(qClean) ||
        (ad.category || '').toLowerCase().includes(qClean) ||
        (ad.city || '').toLowerCase().includes(qClean)
      );
    
      const imgUrl = r.photo || (matchAd && (matchAd.photo || matchAd.image || (matchAd.images && matchAd.images[0]))) || (APP_ROOT + 'images/logo.png');
    
          return '<a href="' + targetUrl + '" class="gsd-recent-item" style="display:block; border-radius:14px; overflow:hidden; text-decoration:none; color:inherit; border:1px solid rgba(128,128,128,0.2);">' +
            '<div style="height:105px; width:100%; overflow:hidden;">' +
              '<img data-ad-id="' + (r.adId || '') + '" src="' + imgUrl + '" alt="' + titre + '" style="width:100%; height:100%; object-fit:cover; display:block;">' +
            '</div>' +
            '<div style="padding:10px;">' +
              '<strong style="display:block; font-size:0.88rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' + titre + '</strong>' +
              '<span style="font-size:0.75rem; color:#059669; font-weight:500;">Voir ›</span>' +
            '</div>' +
          '</a>';

        }).join('');
        
        if (window.GSD_DB && typeof window.GSD_DB.getAllAds === 'function') {
          window.GSD_DB.getAllAds().then(dbAds => {
            conteneurRecentes.querySelectorAll('img[data-ad-id]').forEach(img => {
              const targetId = img.dataset.adId;
              const titre = (img.alt || '').toLowerCase();
              const found = dbAds.find(ad =>
                (targetId && String(ad.id) === String(targetId)) ||
                (titre && (ad.title || '').toLowerCase().includes(titre))
              );
              const src = found && (found.photo || found.image || (found.images && found.images[0]));
              if (src) img.src = src;
            });
          }).catch(() => {});
        }

    });
// Charger automatiquement les annonces et photos depuis IndexedDB (GSD_DB)
(async function restoreImagesFromDB() {
    if (!window.GSD_DB) return;
    try {
        const dbAds = await window.GSD_DB.getAllAds();
        if (!dbAds || dbAds.length === 0) return;

        let localAds = [];
        try { localAds = JSON.parse(localStorage.getItem('gsd_all_ads')) || []; } catch (e) {}
        const dbMap = new Map(dbAds.map(a => [String(a.id), a]));

        const merged = localAds.map(ad => {
            const full = dbMap.get(String(ad.id));
            return full ? { ...ad, photo: full.photo || ad.photo, photos: full.photos || ad.photos } : ad;
        });

        dbAds.forEach(full => {
            if (!merged.some(a => String(a.id) === String(full.id))) {
                merged.unshift(full);
            }
        });

        const lightList = merged.map(a => ({ ...a, photos: a.photo ? [a.photo] : [] }));
        try { localStorage.setItem('gsd_all_ads', JSON.stringify(lightList)); } catch (e) {}

        if (typeof renderHomeFeed === 'function') {
            renderHomeFeed();
        }
    } catch (e) {
        console.error('Erreur chargement photos IndexedDB :', e);
    }
})();
