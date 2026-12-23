const SITE_ROOT = document.currentScript ? new URL('.', document.currentScript.src).href : './';

// ============================================================================
// 1. GESTION UNIFIÉE DU THÈME (CLAIR / SOMBRE / SYSTÈME)
// ============================================================================
window.gsdSetSiteTheme = function (mode) {
  localStorage.setItem('gsd_theme', mode);
  localStorage.setItem('gsd_guest_theme', mode);

  let u = null;
  try { u = JSON.parse(localStorage.getItem('gsd_user') || 'null'); } catch (e) {}
  if (u) {
    u.settings = Object.assign({}, u.settings, { theme: mode });
    try { localStorage.setItem('gsd_user', JSON.stringify(u)); } catch (e) {}
  }

  const sysDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = mode === 'dark' || (mode === 'system' && sysDark);

  if (document.body) {
    document.body.classList.toggle('dark-theme', !!isDark);
  }

  document.querySelectorAll('[data-gsd-theme], #guestThemeBar button').forEach(btn => {
    const btnMode = btn.getAttribute('data-gsd-theme') || btn.dataset.theme;
    if (btnMode) {
      const active = btnMode === mode;
      btn.style.background = active ? '#009444' : 'transparent';
      btn.style.color = active ? '#ffffff' : 'inherit';
    }
  });
};

function applyGlobalTheme() {
  let u = null;
  try { u = JSON.parse(localStorage.getItem('gsd_user') || 'null'); } catch (e) {}
  const saved = (u && u.settings && u.settings.theme)
    || localStorage.getItem('gsd_theme')
    || localStorage.getItem('gsd_guest_theme')
    || 'light';
  window.gsdSetSiteTheme(saved);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', applyGlobalTheme);
} else {
  applyGlobalTheme();
}
window.addEventListener('pageshow', applyGlobalTheme);
if (window.matchMedia) {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyGlobalTheme);
}

document.addEventListener('click', function (e) {
  const btn = e.target.closest('#guestThemeBar button, [data-gsd-theme]');
  if (!btn) return;
  const txt = btn.textContent || '';
  const mode = btn.getAttribute('data-gsd-theme') || btn.dataset.theme ||
    (txt.includes('🌙') ? 'dark' : txt.includes('💻') ? 'system' : 'light');
  window.gsdSetSiteTheme(mode);
});

// ============================================================================
// 2. PROTECTION DES PAGES PRIVÉES SI VISITEUR DÉCONNECTÉ
// ============================================================================
(function () {
  function blockSubpageIfGuest(e) {
    if (localStorage.getItem('gsd_user')) return;
    if (window.location.pathname.includes('login.html')) return;

    const targetEl = e.target.nodeType === 1 ? e.target : e.target.parentElement;
    if (targetEl && (targetEl.closest('.gsd-guest-theme') || targetEl.closest('[data-gsd-theme]') || targetEl.closest('[onclick*="Theme"]'))) return;

    const anchor = e.target.closest('a');
    if (anchor) {
      const href = anchor.getAttribute('href') || '';
      if (href.includes('login.html') || href.includes('index.html') || anchor.target === '_blank') return;
    }

    const interactive = e.target.closest('a, button, .cat-item, .nav-cat-link, [onclick], [data-cat], .mega-menu li');
    if (!interactive) return;

    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    window.location.href = SITE_ROOT + 'page%20connexion/login.html';
  }

  document.addEventListener('click', blockSubpageIfGuest, true);
})();

// ============================================================================
// 3. BARRE DE NAVIGATION GLOBALE + RECHERCHE SANS 404
// ============================================================================
(function initGlobalSiteUI() {
  const headerEl = document.querySelector('header.navbar');
  let user = null;
  try { user = JSON.parse(localStorage.getItem('gsd_user') || 'null'); } catch (e) {}

  if (headerEl) {
    headerEl.innerHTML = `
      <div class="navbar-top">
        <a href="${SITE_ROOT}index.html" class="logo" title="Accueil Global Service Digital">
          <img src="${SITE_ROOT}images/logo.png" alt="Logo Global Service Digital">
        </a>

        <a href="${SITE_ROOT}annonce/deposer.html" class="btn-deposer" id="globalBtnDeposer">
          <span class="gsd-plus-square">+</span> Déposer une annonce
        </a>

        <form class="search-bar" id="globalSearchForm">
          <input type="text" id="globalSearchInput" placeholder="Rechercher sur Global Service Digital" aria-label="Rechercher">
          <button type="submit" class="search-btn" aria-label="Lancer la recherche">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </button>
        </form>

        <nav class="user-actions">
          <a href="${SITE_ROOT}recherche/recherche.html" class="action-item global-protected">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
            </svg>
            <span>Mes recherches</span>
          </a>

          <a href="${SITE_ROOT}favoris/favoris.html" class="action-item global-protected">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
            <span>Favoris</span>
            <span class="fav-count-badge"></span>
          </a>

          <a href="${SITE_ROOT}message/message.html" class="action-item global-protected">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
            <span>Messages</span><span class="msg-unread-badge"></span>
          </a>

          <div id="globalAccountSlot"></div>
        </nav>
      </div>

      <nav class="categories-nav" aria-label="Catégories">
        <ul>
          <li><a href="${SITE_ROOT}index.html?cat=Immobilier">Immobilier</a></li>
          <li class="dot">•</li>
          <li><a href="${SITE_ROOT}index.html?cat=Véhicules">Véhicules</a></li>
          <li class="dot">•</li>
          <li><a href="${SITE_ROOT}index.html?cat=Matériel pro">Matériel pro</a></li>
          <li class="dot">•</li>
          <li><a href="${SITE_ROOT}index.html?cat=Emploi">Emploi</a></li>
          <li class="dot">•</li>
          <li><a href="${SITE_ROOT}index.html?cat=Mode">Mode</a></li>
          <li class="dot">•</li>
          <li><a href="${SITE_ROOT}index.html?cat=Maison & Jardin">Maison & Jardin</a></li>
          <li class="dot">•</li>
          <li><a href="${SITE_ROOT}index.html?cat=Famille">Famille</a></li>
          <li class="dot">•</li>
          <li><a href="${SITE_ROOT}index.html?cat=Électronique">Électronique</a></li>
          <li class="dot">•</li>
          <li><a href="${SITE_ROOT}index.html?cat=Loisirs">Loisirs</a></li>
          <li class="dot">•</li>
          <li><a href="${SITE_ROOT}index.html?cat=Autres">Autres</a></li>
          <li class="dot">•</li>
          <li><a href="${SITE_ROOT}categories/bons-plans.html" class="bons-plans">Bons plans !</a></li>
        </ul>
      </nav>
    `;

    // Recherche globale -> redirige toujours vers SITE_ROOT + index.html?q=... (aucun 404)
    document.getElementById('globalSearchForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const q = document.getElementById('globalSearchInput').value.trim();
      if (!q) return;

      let recherches = JSON.parse(localStorage.getItem('gsd_recherches') || '[]');
      recherches = recherches.filter(r => (r.titre || '').toLowerCase() !== q.toLowerCase());
      recherches.unshift({
        id: Date.now(),
        titre: q,
        categorie: '',
        lieu: '',
        prixMax: '',
        alerte: true,
        url: SITE_ROOT + 'index.html?q=' + encodeURIComponent(q)
      });
      try { localStorage.setItem('gsd_recherches', JSON.stringify(recherches)); } catch (err) {}
      window.location.href = SITE_ROOT + 'index.html?q=' + encodeURIComponent(q);
    });

    // Menu Compte connecté ou bouton Se connecter
  const slot = document.getElementById('globalAccountSlot');
  if (slot) {
    if (user) {
      const first = user.firstName || 'Membre';
      const last = user.lastName || '';
      const pseudo = last ? first + '_' + last.charAt(0).toUpperCase() : first;
      const avatar = user.avatarUrl ? '<img src="' + user.avatarUrl + '">' : first.charAt(0).toUpperCase();

      slot.innerHTML = `
        <div class="profile-dropdown-wrapper" style="border:none!important;background:transparent!important;padding:0!important;">
          <a href="#" class="action-item profile-trigger" style="border:none!important;background:transparent!important;padding:0!important;">
            <span class="online-dot"></span>
            <div class="nav-avatar-circle">${avatar}</div>
          </a>
          <div class="profile-dropdown-menu">
            <a href="${SITE_ROOT}compte/compte.html?tab=profil" class="dd-user-card" style="text-decoration:none;color:inherit;">
              <div class="dd-user-left">
                <div class="dd-avatar">${avatar}</div>
                <div>
                  <span class="dd-username">${pseudo}</span>
                  <span class="dd-privacy">🔒 Numéro masqué • Voir profil</span>
                </div>
              </div>
              <span>›</span>
            </a>

            <a href="${SITE_ROOT}compte/compte.html?tab=wallet" class="dd-wallet-card" style="text-decoration:none;color:inherit;">
              <div>
                <span>Porte-monnaie</span><br>
                <strong>${Number(user.balance || 0).toLocaleString('fr-FR')} GNF</strong><br>
                <small>Solde disponible</small>
              </div>
              <span>›</span>
            </a>

            <div class="dd-activities-grid">
              <a href="${SITE_ROOT}compte/compte.html?tab=annonces" class="dd-activity-btn"><span>📋</span><span>Annonces</span></a>
              <a href="${SITE_ROOT}compte/compte.html?tab=transactions" class="dd-activity-btn"><span>🪙</span><span>Transactions</span></a>
            </div>

            <div class="dd-section-title">Mes projets</div>
            <a href="${SITE_ROOT}compte/compte.html?tab=projets" class="dd-link"><div>🚗 Véhicules & Pièces <small>Alertes auto/moto</small></div><span>›</span></a>
            <a href="${SITE_ROOT}compte/compte.html?tab=projets" class="dd-link"><div>📱 Électronique & Tech <small>Recherches tech</small></div><span>›</span></a>
            <a href="${SITE_ROOT}compte/compte.html?tab=projets" class="dd-link"><div>🏪 Boutique & Grossistes <small>Espace pro</small></div><span>›</span></a>

            <div class="dd-section-title">Mon compte</div>
            <a href="${SITE_ROOT}compte/compte.html?tab=infos" class="dd-link"><span>🛡️ Mes informations personnelles</span><span>›</span></a>
            <a href="${SITE_ROOT}compte/compte.html?tab=parametres" class="dd-link"><span>⚙️ Mes paramètres</span><span>›</span></a>

            <div class="dd-footer-btns">
              <button type="button" class="dd-btn-help" onclick="window.location.href='${SITE_ROOT}compte/compte.html?tab=parametres'">💬 Besoin d'aide ?</button>
              <button type="button" class="dd-btn-logout" id="globalLogoutBtn">Me déconnecter</button>
            </div>
          </div>
        </div>
      `;

      slot.querySelector('.profile-trigger').addEventListener('click', e => e.preventDefault());
      document.getElementById('globalLogoutBtn').addEventListener('click', () => {
        const pres = JSON.parse(localStorage.getItem('gsd_presence') || '{}');
        pres[pseudo] = { online: false, lastSeen: Date.now() };
        localStorage.setItem('gsd_presence', JSON.stringify(pres));
        localStorage.removeItem('gsd_user');
        window.location.href = SITE_ROOT + 'index.html';
      });

      const updateMyPresence = () => {
        const pres = JSON.parse(localStorage.getItem('gsd_presence') || '{}');
        pres[pseudo] = { online: true, lastSeen: Date.now() };
        localStorage.setItem('gsd_presence', JSON.stringify(pres));
      };
      updateMyPresence();
      setInterval(updateMyPresence, 10000);
    } else {
      slot.innerHTML = `
               <div style="display:flex;align-items:center;gap:10px;">
          <div class="gsd-guest-theme" style="display:inline-flex;align-items:center;background:rgba(128,128,128,0.12);border-radius:20px;padding:3px;gap:2px;">
            <button type="button" data-gsd-theme="light" title="Mode Clair" style="border:none;background:transparent;cursor:pointer;padding:4px 8px;border-radius:16px;font-size:14px;">☀️</button>
            <button type="button" data-gsd-theme="dark" title="Mode Sombre" style="border:none;background:transparent;cursor:pointer;padding:4px 8px;border-radius:16px;font-size:14px;">🌙</button>
            <button type="button" data-gsd-theme="system" title="Mode Appareil" style="border:none;background:transparent;cursor:pointer;padding:4px 8px;border-radius:16px;font-size:14px;">💻</button>
          </div>
          <a href="${SITE_ROOT}page%20connexion/login.html" class="action-item"><span>Se connecter</span></a>
        </div>
      `;
    }
  }
}

  // ==========================================================================
  // 4. COMPTEURS FAVORIS & MESSAGES NON LUS
  // ==========================================================================
  window.refreshFavBadge = function () {
    const favsList = JSON.parse(localStorage.getItem('gsd_favorites') || '[]');
    document.querySelectorAll('.fav-count-badge').forEach(badge => {
      if (favsList.length > 0) {
        badge.textContent = favsList.length;
        badge.style.cssText = 'display:flex!important;position:absolute;top:-4px;right:6px;min-width:18px;height:18px;border-radius:999px;background:#ef4444;color:#fff;font-size:11px;font-weight:700;align-items:center;justify-content:center;padding:0 5px;z-index:99;';
        if (badge.parentElement) badge.parentElement.style.position = 'relative';
      } else {
        badge.textContent = '0';
        badge.style.display = 'none';
      }
    });
  };

  window.updateTopNavBadges = function () {
    window.refreshFavBadge();
    if (user) {
      const chatKey = 'gsd_chats_' + (user.email || user.firstName);
      const chats = JSON.parse(localStorage.getItem(chatKey) || '[]');
      const unreadTotal = chats.reduce((sum, c) => sum + (c.unread || 0), 0);
      document.querySelectorAll('.msg-unread-badge').forEach(b => {
        b.textContent = unreadTotal;
        b.style.setProperty('display', unreadTotal > 0 ? 'flex' : 'none', 'important');
      });
    }
  };
  window.updateTopNavBadges();
  window.addEventListener('storage', window.refreshFavBadge);

  // ==========================================================================
  // 5. AFFICHAGE DIRECT DES ANNONCES PUBLIÉES LORS D'UNE RECHERCHE (?q= ou ?cat=)
  // ==========================================================================
  function renderSearchResultsFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const queryParam = (params.get('q') || '').trim();
    const catParam = (params.get('cat') || '').trim();

    if (!queryParam && !catParam) return;

    const searchInput = document.getElementById('globalSearchInput');
    if (searchInput && queryParam) searchInput.value = queryParam;

    const allAds = [
      ...(JSON.parse(localStorage.getItem('gsd_all_ads') || '[]')),
      ...(JSON.parse(localStorage.getItem('gsd_ads') || '[]')),
      ...(user && Array.isArray(user.myAds) ? user.myAds : [])
    ];
    const uniqueAds = Array.from(new Map(allAds.map(ad => [ad.id || ad.title, ad])).values());

    const results = uniqueAds.filter(ad => {
      const matchQuery = !queryParam ||
        (ad.title || '').toLowerCase().includes(queryParam.toLowerCase()) ||
        (ad.category || '').toLowerCase().includes(queryParam.toLowerCase()) ||
        (ad.city || '').toLowerCase().includes(queryParam.toLowerCase()) ||
        (ad.district || '').toLowerCase().includes(queryParam.toLowerCase()) ||
        (ad.description || '').toLowerCase().includes(queryParam.toLowerCase());

      const matchCat = !catParam ||
        (ad.category || '').toLowerCase() === catParam.toLowerCase();

      return matchQuery && matchCat;
    });

    const targetContainer = document.querySelector('main') || document.querySelector('.home-container') || document.body;
    const oldSection = document.getElementById('gsdSearchResultsBlock');
    if (oldSection) oldSection.remove();

    const section = document.createElement('section');
    section.id = 'gsdSearchResultsBlock';
    section.style.cssText = 'max-width:1180px;margin:22px auto;padding:0 20px;';

    const label = queryParam ? `Résultats pour « ${queryParam} »` : `Catégorie : ${catParam}`;

    if (results.length === 0) {
      section.innerHTML = `
        <div style="padding:20px;border-radius:16px;border:1px solid #2d3b34;background:rgba(0,148,68,0.06);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
          <div>
            <h2 style="margin:0 0 4px 0;font-size:1.15rem;">${label} (0)</h2>
            <p style="margin:0;opacity:0.8;font-size:0.9rem;">Aucune annonce publiée ne correspond à cette recherche.</p>
          </div>
          <a href="${SITE_ROOT}index.html" style="background:#009444;color:#fff;padding:8px 16px;border-radius:999px;text-decoration:none;font-weight:700;font-size:0.88rem;">Voir toutes les annonces</a>
        </div>
      `;
    } else {
      section.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <h2 style="margin:0;font-size:1.2rem;">${label} (${results.length} annonce${results.length > 1 ? 's' : ''})</h2>
          <a href="${SITE_ROOT}index.html" style="border:1.5px solid #009444;color:#009444;padding:6px 14px;border-radius:999px;text-decoration:none;font-weight:700;font-size:0.85rem;">✕ Tout afficher</a>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill, minmax(230px, 1fr));gap:16px;">
           ${results.map(ad => `
            <a href="${SITE_ROOT}annonce/detail.html?id=${encodeURIComponent(ad.id || '')}" class="gsd-search-card" style="text-decoration:none;color:inherit;border:1px solid #2d3b34;border-radius:14px;overflow:hidden;display:block;background:rgba(255,255,255,0.03);">
              <div style="height:185px;background:#1f2924;display:flex;align-items:center;justify-content:center;overflow:hidden;">
                ${ad.photo ? `<img src="${ad.photo}" alt="${ad.title}" style="width:100%;height:100%;object-fit:cover;">` : '<span style="font-size:2.5rem;">📦</span>'}
              </div>
              <div style="padding:12px;">
                <strong style="display:block;font-size:0.98rem;margin-bottom:4px;">${ad.title}</strong>
                <span style="color:#009444;font-weight:800;font-size:0.95rem;">${Number(ad.price || 0).toLocaleString('fr-FR')} GNF</span>
                <small style="display:block;opacity:0.75;margin-top:6px;">📍 ${ad.city || 'Guinée'}${ad.district ? ' · ' + ad.district : ''}</small>
              </div>
            </a>
          `).join('')}
        </div>
      `;


    targetContainer.prepend(section);

    section.querySelectorAll('.gsd-search-card').forEach((card, idx) => {
      card.addEventListener('click', () => {
        try { localStorage.setItem('gsd_selected_ad', JSON.stringify(results[idx])); } catch (e) {}
      });
    });
  }

  // ==========================================================================
  // 6. CORRECTIFS CSS MODE SOMBRE GLOBAUX
  // ==========================================================================
  const darkFixStyle = document.createElement('style');
  darkFixStyle.textContent = `
    body.dark-theme h1, body.dark-theme h2, body.dark-theme h3, body.dark-theme h4,
    body.dark-theme p, body.dark-theme label, body.dark-theme li, body.dark-theme span { color: #e2e8f0; }

    body.dark-theme .dashboard-sidebar .side-tab { color: #e2e8f0 !important; background-color: transparent !important; }
    body.dark-theme .dashboard-sidebar .side-tab:hover { background-color: #26332d !important; }
    body.dark-theme .dashboard-sidebar .side-tab.active { background-color: #16a34a !important; color: #ffffff !important; }

    body.dark-theme .btn-change-photo, body.dark-theme .followers-row > *,
    body.dark-theme .followers-row button, body.dark-theme .followers-row span {
      background-color: #26332d !important; color: #ffffff !important; border: 1px solid #3a4d44 !important;
    }

    body.dark-theme .profile-banner, body.dark-theme .card-box, body.dark-theme #myAdsList > *,
    body.dark-theme .ads-grid-list > *, body.dark-theme #txHistoryList > *, body.dark-theme .recent-search-card,
    body.dark-theme [style*="background:#fff"], body.dark-theme [style*="background: #fff"],
    body.dark-theme [style*="background:#ffffff"], body.dark-theme [style*="background: #ffffff"],
    body.dark-theme [style*="background: white"], body.dark-theme [style*="background-color: #fff"] {
      background-color: #1b2420 !important; background: #1b2420 !important;
      color: #e2e8f0 !important; border-color: #2d3b34 !important;
    }

    body.dark-theme #dropZone, body.dark-theme #photoDropZone, body.dark-theme .upload-area {
      background-color: #141b18 !important; border: 2px dashed #16a34a !important; color: #e2e8f0 !important;
    }

    .gsd-plus-square, header .plus-box, .navbar .plus-box {
      display: inline-flex !important; align-items: center !important; justify-content: center !important;
      width: 18px !important; height: 18px !important; border: 1.5px solid #ffffff !important;
      border-radius: 4px !important; color: #ffffff !important; background: transparent !important;
      font-size: 13px !important; line-height: 1 !important; margin-right: 4px !important;
    }

    body.dark-theme .lbc-delivery-tag, body.dark-theme [class*="badge"]:not(.fav-count-badge):not(.msg-unread-badge) {
      background-color: #26332d !important; color: #ffffff !important; border: 1px solid #3a4d44 !important;
    }

    body.dark-theme input:not(.search-bar input):not(header input), body.dark-theme textarea, body.dark-theme select {
      background-color: #141b18 !important; color: #ffffff !important; border: 1px solid #3a4d44 !important;
    }

    body.dark-theme header input, body.dark-theme .search-bar input {
      border: none !important; outline: none !important; background: transparent !important; box-shadow: none !important;
    }

    body.dark-theme header img[src*="logo"], body.dark-theme .logo img {
      background: transparent !important; filter: invert(1) hue-rotate(180deg) brightness(1.15) !important; mix-blend-mode: lighten !important;
    }

    .profile-dropdown-menu .dd-user-card, .profile-dropdown-menu .dd-wallet-card, .profile-dropdown-menu .dd-activity-btn {
      border: 1px solid rgba(255, 255, 255, 0.22) !important;
      border-radius: 12px !important;
    }

    body:not(.dark-theme) .profile-dropdown-menu .dd-user-card,
    body:not(.dark-theme) .profile-dropdown-menu .dd-wallet-card,
    body:not(.dark-theme) .profile-dropdown-menu .dd-activity-btn {
      border: 1px solid rgba(0, 0, 0, 0.14) !important;
    }
  `;
  document.head.appendChild(darkFixStyle);

  // ==========================================================================
  // 7. FOOTER GLOBAL & MENU HAMBURGER MOBILE
  // ==========================================================================
  function injectGlobalFooter() {
    if (document.querySelector('.gsd-footer')) return;
    const infoUrl = SITE_ROOT + 'infos/info.html';
    const footerHTML = `
      <footer class="gsd-footer">
        <div class="gsd-footer-container">
          <div class="gsd-footer-grid">
            <div class="gsd-footer-col">
              <h4>À PROPOS DE NOUS</h4>
              <ul>
                <li><a href="${infoUrl}?page=qui-sommes-nous" class="gsd-internal-link">Qui sommes-nous ?</a></li>
                <li><a href="${infoUrl}?page=engagements" class="gsd-internal-link">Nos engagements</a></li>
                <li><a href="${infoUrl}?page=rejoindre" class="gsd-internal-link">Nous rejoindre</a></li>
                <li><a href="${infoUrl}?page=presse" class="gsd-internal-link">Espace presse</a></li>
              </ul>
            </div>
            <div class="gsd-footer-col">
              <h4>INFORMATIONS LÉGALES</h4>
              <ul>
                <li><a href="${infoUrl}?page=cgu" class="gsd-internal-link">Conditions générales d'utilisation</a></li>
                <li><a href="${infoUrl}?page=cgv" class="gsd-internal-link">Conditions générales de vente</a></li>
                <li><a href="${infoUrl}?page=confidentialite" class="gsd-internal-link">Politique de confidentialité</a></li>
                <li><a href="${infoUrl}?page=cookies" class="gsd-internal-link">Gestion des cookies</a></li>
                <li><a href="${infoUrl}?page=securite" class="gsd-internal-link">Confiance et sécurité</a></li>
              </ul>
            </div>
            <div class="gsd-footer-col">
              <h4>NOS SOLUTIONS PROS</h4>
              <ul>
                <li><a href="${SITE_ROOT}index.html?cat=Immobilier" class="gsd-internal-link">Immobilier</a></li>
                <li><a href="${SITE_ROOT}index.html?cat=Véhicules" class="gsd-internal-link">Automobile & Engins</a></li>
                <li><a href="${SITE_ROOT}index.html?cat=Emploi" class="gsd-internal-link">Emploi & Services</a></li>
                <li><a href="${SITE_ROOT}annonce/deposer.html" class="gsd-internal-link">Publicité sur le site</a></li>
              </ul>
            </div>
            <div class="gsd-footer-col">
              <h4>DES QUESTIONS ?</h4>
              <ul>
                <li><a href="${infoUrl}?page=aide" class="gsd-internal-link">Centre d'aide</a></li>
                <li><a href="${infoUrl}?page=securite" class="gsd-internal-link">Transaction sécurisée</a></li>
                <li><a href="${SITE_ROOT}message/message.html" class="gsd-internal-link">Contactez-nous</a></li>
              </ul>
            </div>
          </div>
          <div class="gsd-footer-bottom">
            <p class="gsd-copyright">© 2026 Guinée Sans Doute (GSD) — Tous droits réservés</p>
          </div>
        </div>
      </footer>
    `;
    document.body.insertAdjacentHTML('beforeend', footerHTML);
  }

  function initMobileDrawer() {
    const navbarTop = document.querySelector('.navbar-top');
    if (!navbarTop || document.getElementById('gsdMobileMenuBtn')) return;

    const burgerBtn = document.createElement('button');
    burgerBtn.id = 'gsdMobileMenuBtn';
    burgerBtn.type = 'button';
    burgerBtn.setAttribute('aria-label', 'Ouvrir le menu');
    burgerBtn.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>`;
    navbarTop.insertBefore(burgerBtn, navbarTop.firstChild);

    const categories = ['Immobilier', 'Véhicules', 'Matériel pro', 'Emploi', 'Mode', 'Maison & Jardin', 'Famille', 'Électronique', 'Loisirs', 'Autres'];
    const catLinks = categories.map(c => `<a href="${SITE_ROOT}index.html?cat=${encodeURIComponent(c)}" class="gsd-drawer-item">${c}</a>`).join('');

    const drawer = document.createElement('div');
    drawer.id = 'gsdMobileDrawer';
    drawer.innerHTML = `
      <div class="gsd-drawer-header">
        <span style="width:28px;"></span>
        <a href="${SITE_ROOT}index.html" class="gsd-drawer-logo"><img src="${SITE_ROOT}images/logo.png" alt="GSD"></a>
        <button type="button" id="gsdDrawerClose" aria-label="Fermer">✕</button>
      </div>
      <div class="gsd-drawer-body">
        <a href="${SITE_ROOT}annonce/deposer.html" class="gsd-drawer-item">➕ Déposer une annonce</a>
        <a href="${SITE_ROOT}message/message.html" class="gsd-drawer-item">💬 Messages</a>
        <a href="${SITE_ROOT}favoris/favoris.html" class="gsd-drawer-item">❤️ Favoris</a>
        <a href="${SITE_ROOT}categories/bons-plans.html" class="gsd-drawer-item">🎟️ Bons plans !</a>
        <hr class="gsd-drawer-sep">
        <div class="gsd-drawer-label">Catégories</div>
        ${catLinks}
      </div>
    `;
    document.body.appendChild(drawer);

    burgerBtn.addEventListener('click', () => {
      drawer.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
    document.getElementById('gsdDrawerClose').addEventListener('click', () => {
      drawer.classList.remove('open');
      document.body.style.overflow = '';
    });
  }

  const onReady = () => {
    injectGlobalFooter();
    initMobileDrawer();
    renderSearchResultsFromUrl();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onReady);
  } else {
    onReady();
  }

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register(SITE_ROOT + 'sw.js').catch(() => {});
    });
  }
})();
