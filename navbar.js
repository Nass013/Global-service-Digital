const SITE_ROOT = (() => {
  const s = document.currentScript || document.querySelector('script[src*="navbar.js"]');
  return s ? new URL('.', s.src).href : './';
})();

// Applique immédiatement le thème sauvegardé sur toutes les pages
(function initTheme() {
  let u = null;
  try { u = JSON.parse(localStorage.getItem('gsd_user')); } catch (e) {}
  const sysDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const t = (u && u.settings && u.settings.theme) || localStorage.getItem('gsd_theme') || 'light';
  const isDark = t === 'dark' || (t === 'system' && sysDark);

  const apply = () => {
    if (document.body) {
      document.body.classList.toggle('dark-theme', !!isDark);
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', apply);
  } else {
    apply();
  }
})();

window.gsdSetSiteTheme = function (mode) {
  localStorage.setItem('gsd_theme', mode);
  const sysDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = mode === 'dark' || (mode === 'system' && sysDark);
  if (document.body) {
    document.body.classList.toggle('dark-theme', isDark);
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

document.addEventListener('click', function (e) {
  const btn = e.target.closest('#guestThemeBar button, [data-gsd-theme]');
  if (!btn) return;
  const txt = btn.textContent || '';
  const mode = btn.getAttribute('data-gsd-theme') || btn.dataset.theme ||
    (txt.includes('🌙') ? 'dark' : txt.includes('💻') ? 'system' : 'light');
  window.gsdSetSiteTheme(mode);
});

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
    window.location.replace(SITE_ROOT + 'page%20connexion/login.html');
  }

  document.addEventListener('click', blockSubpageIfGuest, true);
})();
function injectGlobalNavbar() {
  const headerEl = document.querySelector('header.navbar');
  if (!headerEl || headerEl.dataset.gsdLoaded === 'true') return;
  headerEl.dataset.gsdLoaded = 'true';

  const userRaw = localStorage.getItem('gsd_user');
  let user = null;
  try { user = userRaw ? JSON.parse(userRaw) : null; } catch (e) { user = null; }

  // Injecter le HTML complet de la barre (avec SITE_ROOT pour marcher partout sans 404)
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

  // Protection visiteur
  function goLogin(e) {
    if (e) e.preventDefault();
    window.location.href = SITE_ROOT + 'page%20connexion/login.html';
  }

  document.getElementById('globalBtnDeposer').addEventListener('click', (e) => {
    if (!user) goLogin(e);
  });

  document.querySelectorAll('.global-protected').forEach(el => {
    el.addEventListener('click', (e) => {
      if (!user) goLogin(e);
    });
  });

  // Recherche depuis n'importe quelle page -> sauvegarde et renvoie vers l'accueil avec le mot-clé (Zéro 404)
  document.getElementById('globalSearchForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const q = document.getElementById('globalSearchInput').value.trim();
    if (q) {
      let recherches = JSON.parse(localStorage.getItem('gsd_recherches')) || [];
      recherches = recherches.filter(r => r.titre.toLowerCase() !== q.toLowerCase());
      recherches.unshift({
        id: Date.now(),
        titre: q,
        categorie: '',
        lieu: '',
        prixMax: '',
        alerte: true,
        url: SITE_ROOT + 'index.html?q=' + encodeURIComponent(q)
      });
      localStorage.setItem('gsd_recherches', JSON.stringify(recherches));
      window.location.href = SITE_ROOT + 'index.html?q=' + encodeURIComponent(q);
    }
  });
  // Avatar connecté ou bouton Se connecter (Version 1 complète avec cadres et Mes projets)
  const slot = document.getElementById('globalAccountSlot');
  if (user) {
    const first = user.firstName || 'Membre';
    const last = user.lastName || '';
    const pseudo = last ? first + '_' + last.charAt(0).toUpperCase() : first;
    const avatar = user.avatarUrl ? '<img src="' + user.avatarUrl + '">' : first.charAt(0).toUpperCase();

    slot.innerHTML = `
      <div class="profile-dropdown-wrapper" style="border: none !important; outline: none !important; background: transparent !important; box-shadow: none !important; padding: 0 !important;">
        <a href="#" class="action-item profile-trigger" style="border: none !important; outline: none !important; background: transparent !important; box-shadow: none !important; padding: 0 !important;">
          <span class="online-dot"></span>
          <div class="nav-avatar-circle">${avatar}</div>
        </a>
        <div class="profile-dropdown-menu">
          <a href="${SITE_ROOT}compte/compte.html?tab=profil" class="dd-user-card" style="text-decoration:none; color:inherit;">
            <div class="dd-user-left">
              <div class="dd-avatar">${avatar}</div>
              <div>
                <span class="dd-username">${pseudo}</span>
                <span class="dd-privacy">🔒 Numéro masqué • Voir profil</span>
              </div>
            </div>
            <span>›</span>
          </a>

          <a href="${SITE_ROOT}compte/compte.html?tab=wallet" class="dd-wallet-card" style="text-decoration:none; color:inherit;">
            <div>
              <span>Porte-monnaie</span><br>
              <strong>${Number(user.balance || 0).toLocaleString('fr-FR')} GNF</strong><br>
              <small>Solde disponible</small>
            </div>
            <span>›</span>
          </a>

          <div class="dd-activities-grid">
            <a href="${SITE_ROOT}compte/compte.html?tab=annonces" class="dd-activity-btn">
              <span>📋</span>
              <span>Annonces</span>
            </a>
            <a href="${SITE_ROOT}compte/compte.html?tab=transactions" class="dd-activity-btn">
              <span>🪙</span>
              <span>Transactions</span>
            </a>
          </div>

          <div class="dd-section-title">Mes projets</div>
          <a href="${SITE_ROOT}compte/compte.html?tab=projets" class="dd-link">
            <div>🚗 Véhicules & Pièces <small>Alertes auto/moto</small></div>
            <span>›</span>
          </a>
          <a href="${SITE_ROOT}compte/compte.html?tab=projets" class="dd-link">
            <div>📱 Électronique & Tech <small>Recherches tech</small></div>
            <span>›</span>
          </a>
          <a href="${SITE_ROOT}compte/compte.html?tab=projets" class="dd-link">
            <div>🏪 Boutique & Grossistes <small>Espace pro</small></div>
            <span>›</span>
          </a>

          <div class="dd-section-title">Mon compte</div>
          <a href="${SITE_ROOT}compte/compte.html?tab=infos" class="dd-link">
            <span>🛡️ Mes informations personnelles</span>
            <span>›</span>
          </a>
          <a href="${SITE_ROOT}compte/compte.html?tab=parametres" class="dd-link">
            <span>⚙️ Mes paramètres</span>
            <span>›</span>
          </a>

          <div class="dd-footer-btns">
            <button type="button" class="dd-btn-help" onclick="window.location.href='${SITE_ROOT}compte/compte.html?tab=parametres'">💬 Besoin d'aide ?</button>
            <button type="button" class="dd-btn-logout" id="globalLogoutBtn">Me déconnecter</button>
          </div>
        </div>
      </div>
    `;

    slot.querySelector('.profile-trigger').addEventListener('click', e => e.preventDefault());
    document.getElementById('globalLogoutBtn').addEventListener('click', () => {
      localStorage.removeItem('gsd_user');
      window.location.href = SITE_ROOT + 'index.html';
    });
  } else {
    slot.innerHTML = `
      <div style="display: flex; align-items: center; gap: 10px;">
        <div class="gsd-guest-theme" style="display:inline-flex; align-items:center; background:rgba(128,128,128,0.12); border-radius:20px; padding:3px; gap:2px;">
          <button type="button" data-gsd-theme="light" onclick="gsdSetSiteTheme('light')" title="Mode Clair" style="border:none; background:transparent; cursor:pointer; padding:4px 8px; border-radius:16px; font-size:14px;">☀️</button>
          <button type="button" data-gsd-theme="dark" onclick="gsdSetSiteTheme('dark')" title="Mode Sombre" style="border:none; background:transparent; cursor:pointer; padding:4px 8px; border-radius:16px; font-size:14px;">🌙</button>
          <button type="button" data-gsd-theme="system" onclick="gsdSetSiteTheme('system')" title="Mode Appareil" style="border:none; background:transparent; cursor:pointer; padding:4px 8px; border-radius:16px; font-size:14px;">💻</button>
        </div>
        <a href="${SITE_ROOT}page%20connexion/login.html" class="action-item">
          <span>Se connecter</span>
        </a>
      </div>
    `;
  }

  // Afficher le compteur de messages reçus non lus
  if (user) {
    const key = 'gsd_chats_' + (user.email || user.firstName);
    const chats = JSON.parse(localStorage.getItem(key)) || [];
    const unreadTotal = chats.reduce((sum, c) => sum + (c.unread || 0), 0);
    document.querySelectorAll('.msg-unread-badge').forEach(b => {
      if (unreadTotal > 0) {
        b.textContent = unreadTotal;
        b.style.display = 'flex';
      }
    });
  }

  // Mise à jour de la présence en temps réel
  if (user) {
    const pseudoPresence = user.lastName ? user.firstName + '_' + user.lastName.charAt(0).toUpperCase() : user.firstName;
    const updateMyPresence = () => {
      const pres = JSON.parse(localStorage.getItem('gsd_presence')) || {};
      pres[pseudoPresence] = { online: true, lastSeen: Date.now() };
      localStorage.setItem('gsd_presence', JSON.stringify(pres));
    };
    updateMyPresence();
    setInterval(updateMyPresence, 10000);

    const logoutBtn = document.getElementById('globalLogoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        const pres = JSON.parse(localStorage.getItem('gsd_presence')) || {};
        pres[pseudoPresence] = { online: false, lastSeen: Date.now() };
        localStorage.setItem('gsd_presence', JSON.stringify(pres));
      });
    }
  }

  window.updateTopNavBadges = function () {
    const favs = JSON.parse(localStorage.getItem('gsd_favorites')) || [];
    document.querySelectorAll('.fav-count-badge').forEach(b => {
      b.textContent = favs.length;
      if (favs.length > 0) {
        b.style.cssText = 'display:flex !important; position:absolute; top:-4px; right:6px; min-width:18px; height:18px; border-radius:999px; background:#ef4444; color:#fff; font-size:11px; font-weight:700; align-items:center; justify-content:center; padding:0 5px; z-index:10;';
        if (b.parentElement) b.parentElement.style.position = 'relative';
      } else {
        b.style.display = 'none';
      }
    });

    if (user) {
      const chatKey = 'gsd_chats_' + (user.email || user.firstName);
      const chats = JSON.parse(localStorage.getItem(chatKey)) || [];
      const unreadTotal = chats.reduce((sum, c) => sum + (c.unread || 0), 0);
      document.querySelectorAll('.msg-unread-badge').forEach(b => {
        b.textContent = unreadTotal;
        if (unreadTotal > 0) {
          b.style.setProperty('display', 'flex', 'important');
        } else {
          b.style.setProperty('display', 'none', 'important');
        }
      });
    }
  };
  window.updateTopNavBadges();

  // Appliquer le thème sombre globalement sur toutes les pages
  if (user && user.settings && user.settings.theme === 'dark') {
    document.body.classList.add('dark-theme');
  }
  // Redirection propre et sans tremblement lors de la validation d'une recherche
  const gSearchForm = document.getElementById('globalSearchForm') || document.querySelector('.search-bar');
  const gSearchInput = document.getElementById('globalSearchInput') || document.querySelector('.search-bar input');
  const gSearchBtn = gSearchForm ? gSearchForm.querySelector('button') : null;

  const launchGsdSearch = (e) => {
    if (e) { e.preventDefault(); e.stopImmediatePropagation(); }
    const qVal = gSearchInput ? gSearchInput.value.trim() : '';
    if (!qVal) return;
    window.location.href = SITE_ROOT + 'categories/categorie.html?q=' + encodeURIComponent(qVal);
  };

  if (gSearchForm && gSearchInput) {
    gSearchForm.addEventListener('submit', launchGsdSearch, true);
    if (gSearchBtn) gSearchBtn.addEventListener('click', launchGsdSearch, true);
    gSearchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') launchGsdSearch(e);
    }, true);
  }


  // Injecter les correctifs CSS prioritaires pour le mode sombre sur tout le site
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

    body.dark-theme section a:not(.trend-card):not([href*="annonce"]),
    body.dark-theme .block-header a, body.dark-theme .section-header a { color: #4ade80 !important; }

    body.dark-theme .profile-banner, body.dark-theme .card-box, body.dark-theme #myAdsList > *,
    body.dark-theme .ads-grid-list > *, body.dark-theme #txHistoryList > *, body.dark-theme .recent-search-card,
    body.dark-theme [style*="background:#fff"], body.dark-theme [style*="background: #fff"],
    body.dark-theme [style*="background:#ffffff"], body.dark-theme [style*="background: #ffffff"],
    body.dark-theme [style*="background: white"], body.dark-theme [style*="background-color: #fff"],
    body.dark-theme [style*="background-color: white"] {
      background-color: #1b2420 !important; background: #1b2420 !important;
      color: #e2e8f0 !important; border-color: #2d3b34 !important;
    }

    body.dark-theme #dropZone, body.dark-theme #photoDropZone,
    body.dark-theme .upload-area, body.dark-theme .file-drop-zone {
      background-color: #141b18 !important;
      background: #141b18 !important;
      border: 2px dashed #16a34a !important;
      color: #e2e8f0 !important;
    }

    .gsd-plus-square, header .plus-box, .navbar .plus-box, .btn-deposer .plus-box {
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      width: 18px !important;
      height: 18px !important;
      border: 1.5px solid #ffffff !important;
      border-radius: 4px !important;
      color: #ffffff !important;
      background: transparent !important;
      font-size: 13px !important;
      line-height: 1 !important;
      margin-right: 4px !important;
    }

    body.dark-theme [class*="badge"],
    body.dark-theme [class*="pill"],
    body.dark-theme [class*="delivery"],
    body.dark-theme [class*="livraison"],
    body.dark-theme [class*="currency"],
    body.dark-theme [class*="devise"],
    body.dark-theme [class*="suffix"],
    body.dark-theme .lbc-delivery-tag {
      background-color: #26332d !important;
      color: #ffffff !important;
      border: 1px solid #3a4d44 !important;
    }

    header #globalAccountSlot > .profile-dropdown-wrapper > .profile-trigger,
    .navbar #globalAccountSlot > .profile-dropdown-wrapper > .profile-trigger,
    body.dark-theme #globalAccountSlot,
    body.dark-theme #globalAccountSlot > button,
    body.dark-theme #globalAccountSlot > a,
    body.dark-theme .nav-account-btn,
    body.dark-theme .user-menu-btn {
      border: none !important;
      outline: none !important;
      background: transparent !important;
      box-shadow: none !important;
    }

    .profile-dropdown-menu .dd-user-card,
    .profile-dropdown-menu .dd-wallet-card,
    .profile-dropdown-menu .dd-activity-btn {
      border: 1px solid rgba(255, 255, 255, 0.22) !important;
      border-radius: 12px !important;
    }

    body:not(.dark-theme) .profile-dropdown-menu .dd-user-card,
    body:not(.dark-theme) .profile-dropdown-menu .dd-wallet-card,
    body:not(.dark-theme) .profile-dropdown-menu .dd-activity-btn {
      border: 1px solid rgba(0, 0, 0, 0.14) !important;
    }

    body.dark-theme input,
    body.dark-theme textarea,
    body.dark-theme select {
      background-color: #141b18 !important;
      color: #ffffff !important;
      border: 1px solid #3a4d44 !important;
    }

    html body.dark-theme #btnBannerDeposer .plus-box,
    html body.dark-theme button#btnBannerDeposer span.plus-box {
      background: transparent !important;
      color: #ffffff !important;
      border: none !important;
      box-shadow: none !important;
    }

    body.dark-theme .nav-avatar-circle,
    .nav-avatar-circle {
      border: 2px solid #009444 !important;
      border-radius: 50% !important;
      overflow: hidden !important;
    }

    html body.dark-theme .home-block a,
    html body.dark-theme .home-block button:not(.fav-btn),
    html body.dark-theme .home-block span {
      color: #4ade80 !important;
    }

    html body.dark-theme .home-block article *,
    html body.dark-theme .home-block [class*="card"] * {
      color: #e2e8f0 !important;
    }

    body.dark-theme .search-box input,
    body.dark-theme .search-bar input,
    html body.dark-theme header input,
    html body.dark-theme nav input,
    html body.dark-theme [class*="search"] input {
      border: none !important;
      outline: none !important;
      background: transparent !important;
      box-shadow: none !important;
    }

    body.dark-theme .fav-count-badge,
    body.dark-theme .msg-unread-badge {
      position: absolute !important;
      top: -4px !important;
      right: 6px !important;
      min-width: 18px !important;
      height: 18px !important;
      border-radius: 999px !important;
      background-color: #ef4444 !important;
      color: #ffffff !important;
      font-size: 11px !important;
      font-weight: 700 !important;
      align-items: center !important;
      justify-content: center !important;
      border: none !important;
      z-index: 10 !important;
    }

    body.dark-theme [class*="confidential"],
    body.dark-theme [class*="info-box"],
    body.dark-theme [class*="alert"],
    body.dark-theme [class*="notice"],
    body.dark-theme [class*="security"],
    body.dark-theme form div[style*="background"] {
      background-color: #1b2420 !important;
      background: #1b2420 !important;
      color: #e2e8f0 !important;
      border: 1px solid #2d3b34 !important;
    }

    body.dark-theme header img[src*="logo"],
    body.dark-theme .navbar img[src*="logo"],
    body.dark-theme .logo img {
      background: transparent !important;
      padding: 0 !important;
      filter: invert(1) hue-rotate(180deg) brightness(1.15) !important;
      mix-blend-mode: lighten !important;
    }

    body.dark-theme .navbar [class*="drop"],
    body.dark-theme header [class*="drop"],
    body.dark-theme .user-dropdown,
    body.dark-theme .profile-dropdown {
      background-color: #1b2420 !important;
      border: 1px solid #2d3b34 !important;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5) !important;
    }
  `;
  document.head.appendChild(darkFixStyle);

  // Mettre à jour et synchroniser le compteur Favoris automatiquement
  window.refreshFavBadge = function () {
    const favsList = JSON.parse(localStorage.getItem('gsd_favorites')) || [];
    document.querySelectorAll('.fav-count-badge').forEach(badge => {
      if (favsList.length > 0) {
        badge.textContent = favsList.length;
        badge.style.setProperty('display', 'flex', 'important');
        badge.style.setProperty('position', 'absolute', 'important');
        badge.style.setProperty('top', '-4px', 'important');
        badge.style.setProperty('right', '6px', 'important');
        badge.style.setProperty('min-width', '18px', 'important');
        badge.style.setProperty('height', '18px', 'important');
        badge.style.setProperty('border-radius', '999px', 'important');
        badge.style.setProperty('background-color', '#ef4444', 'important');
        badge.style.setProperty('color', '#ffffff', 'important');
        badge.style.setProperty('font-size', '11px', 'important');
        badge.style.setProperty('font-weight', '700', 'important');
        badge.style.setProperty('align-items', 'center', 'important');
        badge.style.setProperty('justify-content', 'center', 'important');
        badge.style.setProperty('z-index', '99', 'important');
        if (badge.parentElement) badge.parentElement.style.setProperty('position', 'relative', 'important');
      } else {
        badge.textContent = '0';
        badge.style.setProperty('display', 'none', 'important');
      }
    });
  };
  window.refreshFavBadge();
  window.addEventListener('storage', window.refreshFavBadge);
}

function injectGlobalFooter() {
  if (document.querySelector('.gsd-footer')) return;
  const basePath = SITE_ROOT;
  const infoUrl = SITE_ROOT + 'infos/info.html';
  if (!document.getElementById('gsdFooterInlineStyle')) {
    const fStyle = document.createElement('style');
    fStyle.id = 'gsdFooterInlineStyle';
    fStyle.textContent = `
      .gsd-footer { background:#161e1a; color:#e2e8f0; padding:36px 20px 24px; margin-top:40px; border-top:1px solid #2d3b34; font-family:inherit; }
      body:not(.dark-theme) .gsd-footer { background:#f8fafc; color:#1e293b; border-top:1px solid #e2e8f0; }
      .gsd-footer-container { max-width:1180px; margin:0 auto; }
      .gsd-footer-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:28px; margin-bottom:28px; }
      .gsd-footer-col h4 { font-size:0.88rem; font-weight:800; margin:0 0 12px; color:#fff; }
      body:not(.dark-theme) .gsd-footer-col h4 { color:#0f172a; }
      .gsd-footer-col ul { list-style:none !important; padding:0 !important; margin:0 !important; display:flex; flex-direction:column; gap:9px; }
      .gsd-footer a, .gsd-footer a:visited { color:#cbd5e1 !important; text-decoration:none !important; font-size:0.88rem; }
      body:not(.dark-theme) .gsd-footer a, body:not(.dark-theme) .gsd-footer a:visited { color:#475569 !important; }
      .gsd-footer a:hover { color:#4ade80 !important; }
      .gsd-footer-subtitle { margin-top:20px !important; }
      .gsd-app-badges { display:flex; flex-direction:column; gap:10px; }
      .gsd-store-btn { display:inline-flex; align-items:center; gap:10px; padding:9px 14px; border-radius:10px; border:1px solid #3a4d44; background:#1f2924; color:#fff !important; max-width:190px; }
      .gsd-store-text span { display:block; font-size:0.68rem; opacity:0.8; }
      .gsd-store-text strong { font-size:0.88rem; }
      .gsd-footer-bottom { border-top:1px solid #2d3b34; padding-top:20px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:14px; }
      .gsd-copyright { font-size:0.84rem; color:#94a3b8; margin:0; }
      .gsd-socials { display:flex; align-items:center; gap:10px; }
      .gsd-socials a { width:36px; height:36px; border-radius:50%; background:#26332d; color:#fff !important; display:inline-flex; align-items:center; justify-content:center; }
      @media (max-width:768px) {
        .gsd-footer-grid { grid-template-columns:1fr !important; gap:22px; }
        .gsd-footer-subtitle, .gsd-app-badges { display:none !important; }
        .gsd-footer-bottom { flex-direction:column; align-items:flex-start; }
      }
    `;
    document.head.appendChild(fStyle);
  }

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
          <h4 class="gsd-footer-subtitle">NOS APPLICATIONS</h4>
          <div class="gsd-app-badges">
            <a href="https://apple.com" target="_blank" rel="noopener noreferrer" class="gsd-store-btn" aria-label="Télécharger dans l'App Store">
              <svg width="22" height="22" viewBox="0 0 384 512" fill="currentColor">
                <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"/>
              </svg>
              <div class="gsd-store-text">
                <span>Télécharger dans</span>
                <strong>l'App Store</strong>
              </div>
            </a>
            <a href="https://google.com" target="_blank" rel="noopener noreferrer" class="gsd-store-btn" aria-label="Disponible sur Google Play">
              <svg width="20" height="20" viewBox="0 0 512 512">
                <path fill="#4CAF50" d="M48 59.49v393a14.16 14.16 0 0 0 4.39 10.37L260.16 255 52.39 49.12A14.16 14.16 0 0 0 48 59.49z"/>
                <path fill="#2196F3" d="M345.8 174.88L89.22 32.64l-.16-.09c-14.62-8.11-28.56-5.22-36.67 16.57L260.16 255z"/>
                <path fill="#FFEB3B" d="M460.29 238.42l-114.49-63.54L260.16 255l85.64 80.12 114.49-63.54c15.61-8.66 15.61-24.5 0-33.16z"/>
                <path fill="#F44336" d="M52.39 462.88c8.11 21.79 22.05 24.68 36.67 16.57l.16-.09L345.8 335.12 260.16 255z"/>
              </svg>
              <div class="gsd-store-text">
                <span>DISPONIBLE SUR</span>
                <strong>Google Play</strong>
              </div>
            </a>
          </div>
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
            <li><a href="${infoUrl}?page=pro-immobilier" class="gsd-internal-link">Immobilier</a></li>
            <li><a href="${infoUrl}?page=pro-auto" class="gsd-internal-link">Automobile & Engins</a></li>
            <li><a href="${infoUrl}?page=pro-emploi" class="gsd-internal-link">Emploi & Services</a></li>
            <li><a href="${infoUrl}?page=pro-boutiques" class="gsd-internal-link">Boutiques & Commerces</a></li>
            <li><a href="${infoUrl}?page=pro-pub" class="gsd-internal-link">Publicité sur le site</a></li>
          </ul>
        </div>

        <div class="gsd-footer-col">
          <h4>DES QUESTIONS ?</h4>
          <ul>
            <li><a href="${infoUrl}?page=aide" class="gsd-internal-link">Centre d'aide</a></li>
            <li><a href="${infoUrl}?page=transaction-securisee" class="gsd-internal-link">Transaction sécurisée</a></li>
            <li><a href="${infoUrl}?page=conseils-securite" class="gsd-internal-link">Conseils de sécurité</a></li>
            <li><a href="${infoUrl}?page=signaler" class="gsd-internal-link">Signaler une annonce</a></li>
            <li><a href="${infoUrl}?page=contact" class="gsd-internal-link">Contactez-nous</a></li>
          </ul>
        </div>

      </div>

      <div class="gsd-footer-bottom">
        <p class="gsd-copyright">© 2026 Guinée Sans Doute (GSD) — Tous droits réservés</p>
             <div class="gsd-socials">
          <span>Retrouvez-nous sur :</span>
          <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook" title="Facebook">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z"/></svg>
          </a>
          <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram" title="Instagram">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z"/></svg>
          </a>
          <a href="https://wa.me" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" title="WhatsApp">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2m.01 1.67c2.2 0 4.26.86 5.82 2.42a8.225 8.225 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23-1.48 0-2.93-.39-4.19-1.15l-.3-.17-3.12.82.83-3.04-.2-.32a8.188 8.188 0 0 1-1.26-4.38c.01-4.54 3.7-8.24 8.25-8.24M8.53 7.33c-.16 0-.43.06-.66.31-.22.25-.86.84-.86 2.05s.88 2.38 1 2.54c.12.16 1.73 2.64 4.19 3.7.58.25 1.04.4 1.4.51.59.19 1.12.16 1.54.1.47-.07 1.45-.59 1.65-1.16.21-.57.21-1.06.15-1.16-.07-.1-.23-.16-.48-.29-.25-.12-1.45-.72-1.68-.8-.22-.08-.39-.12-.55.12-.16.25-.63.8-.78.96-.14.16-.29.18-.53.06-.25-.12-1.04-.38-1.98-1.22-.73-.65-1.23-1.46-1.37-1.7-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.16.04-.31-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47z"/></svg>
          </a>
          <a href="https://tiktok.com" target="_blank" rel="noopener noreferrer" aria-label="TikTok" title="TikTok">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M16.6 5.82s.51.5 0 0A4.278 4.278 0 0 1 15.54 3h-3.09v12.4a2.592 2.592 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z"/></svg>
          </a>
        </div>

      </div>
    </div>
  </footer>`;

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

  burgerBtn.addEventListener('click', () => { drawer.classList.add('open'); document.body.style.overflow = 'hidden'; });
  document.getElementById('gsdDrawerClose').addEventListener('click', () => { drawer.classList.remove('open'); document.body.style.overflow = ''; });
}

function renderSearchResultsFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const queryParam = (params.get('q') || '').trim();
  const catParam = (params.get('cat') || '').trim();
  if (!queryParam && !catParam) return;

  const searchInput = document.getElementById('globalSearchInput') || document.getElementById('searchInput');
  if (searchInput && queryParam) searchInput.value = queryParam;

  if (typeof filterByCategory === 'function' && catParam && !queryParam) {
    filterByCategory(catParam);
  }
}


function startNavbarAndSite() {
  injectGlobalNavbar();
  injectGlobalFooter();
  initMobileDrawer();
  renderSearchResultsFromUrl();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startNavbarAndSite);
} else {
  startNavbarAndSite();
}


if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(SITE_ROOT + 'sw.js').catch(() => {});
  });
}
// Enregistrement automatique immédiat des recherches effectuées
(function autoSaveRecentSearch() {
  const params = new URLSearchParams(window.location.search);
  const rawTitre = (params.get('q') || '').trim();
  const categorie = (params.get('cat') || '').trim();
  const lieu = (params.get('city') || params.get('lieu') || '').trim();
  const prixMax = (params.get('max') || params.get('prixMax') || '').trim();

  // On enregistre uniquement s'il y a un mot-clé, une catégorie ou un lieu
  if (!rawTitre && !categorie && !lieu) return;

  const cleanTitre = rawTitre.replace(/^Résultats pour\s*["«']?|["»']?$/gi, '').trim() || categorie || lieu;

  setTimeout(() => {
    const firstCard = document.querySelector('[data-id], [data-ad-id], .ad-card, .annonce-card, main a[href*="id="]');
    let adId = params.get('id') || (firstCard && (firstCard.dataset.id || firstCard.dataset.adId)) || '';
    if (!adId && firstCard && firstCard.href) {
      try { adId = new URL(firstCard.href).searchParams.get('id') || ''; } catch (err) {}
    }

    let list = JSON.parse(localStorage.getItem('gsd_recherches') || '[]');

    list = list.filter(r =>
      !((r.titre || '').toLowerCase() === cleanTitre.toLowerCase() &&
        (r.categorie || '').toLowerCase() === categorie.toLowerCase() &&
        (r.lieu || '').toLowerCase() === lieu.toLowerCase())
    );

    list.unshift({
      id: Date.now(),
      adId,
      titre: cleanTitre,
      categorie,
      lieu,
      prixMax,
      alerte: true,
      url: window.location.href
    });

    localStorage.setItem('gsd_recherches', JSON.stringify(list.slice(0, 15)));
  }, 600);
})();
// Défilement automatique vers le contenu principal sur mobile et tablette (<= 1024px)
(function globalMobileAutoScroll() {
  function jumpToMainContent(smooth = true) {
    if (window.innerWidth > 1024) return;

    // Cible le bloc de contenu principal (résultats, formulaire, annonce, article...)
    const target = document.querySelector(
      '#infoContent, .info-content, .infos-content, .info-body, ' +
      '#filteredTitle, .results-grid, .ads-grid, #adsContainer, ' +
      '.detail-container, .account-content, .compte-content, ' +
      'main article, main section:last-of-type, main'
    );

    if (target) {
      const top = target.getBoundingClientRect().top + window.scrollY - 68;
      window.scrollTo({
        top: Math.max(0, top),
        behavior: smooth ? 'smooth' : 'auto'
      });
    }
  }

  // 1. À l'arrivée sur une page via un lien (?q=, ?cat=, ?page=, #...)
  window.addEventListener('DOMContentLoaded', () => {
    if (window.location.search || window.location.hash) {
      setTimeout(() => jumpToMainContent(false), 180);
    }
  });

  // 2. Lors d'un clic sur un onglet, un filtre ou un lien interne sur la même page
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest(
      'aside a, .info-sidebar a, .infos-menu a, .account-menu a, ' +
      '.compte-menu a, [data-section], [data-tab], [data-info], .tab-btn'
    );
    if (!trigger) return;
    setTimeout(() => jumpToMainContent(true), 120);
  });
})();


