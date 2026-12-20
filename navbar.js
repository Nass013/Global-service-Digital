// Applique immédiatement le thème sauvegardé sur toutes les pages
(function initTheme() {
  let theme = localStorage.getItem('gsd_theme');

  // Compatibilité si le thème était enregistré dans gsd_user
  if (!theme) {
    try {
      const user = JSON.parse(localStorage.getItem('gsd_user'));
      if (user && user.theme) theme = user.theme;
    } catch (e) {}
  }

  const apply = () => {
    if (document.body) {
      document.body.classList.toggle('dark-theme', theme === 'dark');
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', apply);
  } else {
    apply();
  }
})();

(function () {
  function blockSubpageIfGuest(e) {
    if (localStorage.getItem('gsd_user')) return;
    if (window.location.pathname.includes('login.html')) return;

    if (e.target.closest('.gsd-guest-theme')) return;
    const anchor = e.target.closest('a');
    if (anchor) {
      const href = anchor.getAttribute('href') || '';
      if (href.includes('login.html') || href.includes('index.html')) return;
    }

    const interactive = e.target.closest('a, button, .cat-item, .nav-cat-link, [onclick], [data-cat], .mega-menu li');
    if (!interactive) return;

    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    window.location.replace('../page%20connexion/login.html');
  }

  document.addEventListener('pointerdown', blockSubpageIfGuest, true);
  document.addEventListener('click', blockSubpageIfGuest, true);
})();


(function injectGlobalNavbar() {
  const headerEl = document.querySelector('header.navbar');
  if (!headerEl) return;

  const userRaw = localStorage.getItem('gsd_user');
  let user = null;
  try { user = userRaw ? JSON.parse(userRaw) : null; } catch (e) { user = null; }
  const savedUserTheme = JSON.parse(localStorage.getItem('gsd_user'));
  const sysDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const chosenTheme = savedUserTheme && savedUserTheme.settings && savedUserTheme.settings.theme;
  if (chosenTheme === 'dark' || (chosenTheme === 'system' && sysDark)) {
    document.body.classList.add('dark-theme');
  }

  // Injecter le HTML complet de la barre (adapté aux sous-dossiers ../)
  headerEl.innerHTML = `
    <div class="navbar-top">
      <a href="../index.html" class="logo" title="Accueil Global Service Digital">
        <img src="../images/logo.png" alt="Logo Global Service Digital">
      </a>

      <a href="../annonce/deposer.html" class="btn-deposer" id="globalBtnDeposer">
        <span class="gsd-plus-square">+</span> Déposer une annonce
      </a>

      <form class="search-bar" id="globalSearchForm">
        <input type="text" id="globalSearchInput" placeholder="Rechercher sur Global Service Digital" aria-label="Rechercher">
        <button type="submit" class="search-btn" aria-label="Lancer la recherche">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
        </button>
      </form>

      <nav class="user-actions">
        <a href="../recherche/recherche.html" class="action-item global-protected">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
          </svg>
          <span>Mes recherches</span>
        </a>

        <a href="../favoris/favoris.html" class="action-item global-protected">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
          </svg>
          <span>Favoris</span>
          <span class="fav-count-badge"></span>
        </a>

        <a href="../message/message.html" class="action-item global-protected">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>
          <span>Messages</span><span class="msg-unread-badge"></span>
        </a>

        <div id="globalAccountSlot"></div>
      </nav>
    </div>

    <nav class="categories-nav" aria-label="Catégories">
      <ul>
        <li><a href="../index.html?cat=Immobilier">Immobilier</a></li>
        <li class="dot">•</li>
        <li><a href="../index.html?cat=Véhicules">Véhicules</a></li>
        <li class="dot">•</li>
        <li><a href="../index.html?cat=Matériel pro">Matériel pro</a></li>
        <li class="dot">•</li>
        <li><a href="../index.html?cat=Emploi">Emploi</a></li>
        <li class="dot">•</li>
        <li><a href="../index.html?cat=Mode">Mode</a></li>
        <li class="dot">•</li>
        <li><a href="../index.html?cat=Maison & Jardin">Maison & Jardin</a></li>
        <li class="dot">•</li>
        <li><a href="../index.html?cat=Famille">Famille</a></li>
        <li class="dot">•</li>
        <li><a href="../index.html?cat=Électronique">Électronique</a></li>
        <li class="dot">•</li>
        <li><a href="../index.html?cat=Loisirs">Loisirs</a></li>
        <li class="dot">•</li>
        <li><a href="../index.html?cat=Autres">Autres</a></li>
        <li class="dot">•</li>
        <li><a href="../categories/bons-plans.html" class="bons-plans">Bons plans !</a></li>
      </ul>
    </nav>
  `;

  // Protection visiteur
  function goLogin(e) {
    if (e) e.preventDefault();
    window.location.href = '../page%20connexion/login.html';
  }

  document.getElementById('globalBtnDeposer').addEventListener('click', (e) => {
    if (!user) goLogin(e);
  });

  document.querySelectorAll('.global-protected').forEach(el => {
    el.addEventListener('click', (e) => {
      if (!user) goLogin(e);
    });
  });

  // Recherche depuis n'importe quelle page -> sauvegarde et renvoie vers l'accueil avec le mot-clé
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
        url: '../index.html?q=' + encodeURIComponent(q)
      });
      localStorage.setItem('gsd_recherches', JSON.stringify(recherches));
      window.location.href = '../index.html?q=' + encodeURIComponent(q);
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
      <div class="profile-dropdown-wrapper">
        <a href="#" class="action-item profile-trigger">
          <span class="online-dot"></span>
          <div class="nav-avatar-circle">${avatar}</div>
        </a>
        <div class="profile-dropdown-menu">
          <a href="../compte/compte.html?tab=profil" class="dd-user-card" style="text-decoration:none; color:inherit;">
            <div class="dd-user-left">
              <div class="dd-avatar">${avatar}</div>
              <div>
                <span class="dd-username">${pseudo}</span>
                <span class="dd-privacy">🔒 Numéro masqué • Voir profil</span>
              </div>
            </div>
            <span>›</span>
          </a>

          <a href="../compte/compte.html?tab=wallet" class="dd-wallet-card" style="text-decoration:none; color:inherit;">
            <div>
              <span>Porte-monnaie</span><br>
              <strong>${Number(user.balance || 0).toLocaleString('fr-FR')} GNF</strong><br>
              <small>Solde disponible</small>
            </div>
            <span>›</span>
          </a>

          <div class="dd-activities-grid">
            <a href="../compte/compte.html?tab=annonces" class="dd-activity-btn">
              <span>📋</span>
              <span>Annonces</span>
            </a>
            <a href="../compte/compte.html?tab=transactions" class="dd-activity-btn">
              <span>🪙</span>
              <span>Transactions</span>
            </a>
          </div>

          <div class="dd-section-title">Mes projets</div>
          <a href="../compte/compte.html?tab=projets" class="dd-link">
            <div>🚗 Véhicules & Pièces <small>Alertes auto/moto</small></div>
            <span>›</span>
          </a>
          <a href="../compte/compte.html?tab=projets" class="dd-link">
            <div>📱 Électronique & Tech <small>Recherches tech</small></div>
            <span>›</span>
          </a>
          <a href="../compte/compte.html?tab=projets" class="dd-link">
            <div>🏪 Boutique & Grossistes <small>Espace pro</small></div>
            <span>›</span>
          </a>

          <div class="dd-section-title">Mon compte</div>
          <a href="../compte/compte.html?tab=infos" class="dd-link">
            <span>🛡️ Mes informations personnelles</span>
            <span>›</span>
          </a>
          <a href="../compte/compte.html?tab=parametres" class="dd-link">
            <span>⚙️ Mes paramètres</span>
            <span>›</span>
          </a>

          <div class="dd-footer-btns">
            <button type="button" class="dd-btn-help" onclick="window.location.href='../compte/compte.html?tab=parametres'">💬 Besoin d'aide ?</button>
            <button type="button" class="dd-btn-logout" id="globalLogoutBtn">Me déconnecter</button>
          </div>
        </div>
      </div>
    `;

    slot.querySelector('.profile-trigger').addEventListener('click', e => e.preventDefault());
    document.getElementById('globalLogoutBtn').addEventListener('click', () => {
      localStorage.removeItem('gsd_user');
      window.location.href = '../index.html';
    });
      } else {
      slot.innerHTML = `
        <div style="display: flex; align-items: center; gap: 10px;">
          <div class="gsd-guest-theme" style="display:inline-flex; align-items:center; background:rgba(128,128,128,0.12); border-radius:999px; padding:3px; gap:2px;">
            <button type="button" data-gsd-theme="light" onclick="gsdSetSiteTheme('light')" title="Mode Clair" style="border:none; background:transparent; border-radius:999px; padding:4px 8px; cursor:pointer; font-size:0.85rem;">☀️</button>
            <button type="button" data-gsd-theme="dark" onclick="gsdSetSiteTheme('dark')" title="Mode Sombre" style="border:none; background:transparent; border-radius:999px; padding:4px 8px; cursor:pointer; font-size:0.85rem;">🌙</button>
            <button type="button" data-gsd-theme="system" onclick="gsdSetSiteTheme('system')" title="Mode Appareil" style="border:none; background:transparent; border-radius:999px; padding:4px 8px; cursor:pointer; font-size:0.85rem;">💻</button>
          </div>
          <a href="../page%20connexion/login.html" class="action-item">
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
  window.gsdSetSiteTheme = function (mode) {
  localStorage.setItem('gsd_theme', mode);
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = mode === 'dark' || (mode === 'system' && prefersDark);
  document.body.classList.toggle('dark-theme', isDark);

  document.querySelectorAll('[data-gsd-theme]').forEach(function (btn) {
    if (btn.dataset.gsdTheme === mode) {
      btn.style.background = '#009444';
      btn.style.color = '#ffffff';
    } else {
      btn.style.background = 'transparent';
      btn.style.color = 'inherit';
    }
  });
};

window.gsdSetSiteTheme(localStorage.getItem('gsd_theme') || 'system');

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

  // Injecter les correctifs CSS prioritaires pour le mode sombre sur tout le site
  const darkFixStyle = document.createElement('style');
  darkFixStyle.textContent = `
    /* 1. Textes généraux lisibles */
    body.dark-theme h1, body.dark-theme h2, body.dark-theme h3, body.dark-theme h4,
    body.dark-theme p, body.dark-theme label, body.dark-theme li, body.dark-theme span {
      color: #e2e8f0;
    }

    /* 2. Menu latéral de la page Compte (.dashboard-sidebar / .side-tab) */
    body.dark-theme .dashboard-sidebar .side-tab {
      color: #e2e8f0 !important;
      background-color: transparent !important;
    }
    body.dark-theme .dashboard-sidebar .side-tab:hover {
      background-color: #26332d !important;
    }
    body.dark-theme .dashboard-sidebar .side-tab.active {
      background-color: #16a34a !important;
      color: #ffffff !important;
    }

    /* 3. Bouton "Changer la photo" et badges Abonnés / Abonnements / Avis */
    body.dark-theme .btn-change-photo,
    body.dark-theme .followers-row > *,
    body.dark-theme .followers-row button,
    body.dark-theme .followers-row span {
      background-color: #26332d !important;
      color: #ffffff !important;
      border: 1px solid #3a4d44 !important;
    }

    /* 4. Liens "Voir plus d'annonces" sur l'accueil */
    body.dark-theme section a:not(.trend-card):not([href*="annonce"]),
    body.dark-theme .block-header a,
    body.dark-theme .section-header a {
      color: #4ade80 !important;
    }

    /* 5. Cartes blanches : Profil, Mes annonces (#myAdsList), Historique (#txHistoryList), Boîtes */
    body.dark-theme .profile-banner,
    body.dark-theme .card-box,
    body.dark-theme #myAdsList > *,
    body.dark-theme .ads-grid-list > *,
    body.dark-theme #txHistoryList > *,
    body.dark-theme .recent-search-card,
    body.dark-theme [style*="background:#fff"],
    body.dark-theme [style*="background: #fff"],
    body.dark-theme [style*="background:#ffffff"],
    body.dark-theme [style*="background: #ffffff"],
    body.dark-theme [style*="background: white"],
    body.dark-theme [style*="background-color: #fff"],
    body.dark-theme [style*="background-color: white"] {
      background-color: #1b2420 !important;
      background: #1b2420 !important;
      color: #e2e8f0 !important;
      border-color: #2d3b34 !important;
    }

    /* 6. Zone d'upload photo uniquement sur la page Déposer une annonce */
    body.dark-theme #dropZone,
    body.dark-theme #photoDropZone,
    body.dark-theme .upload-area,
    body.dark-theme .file-drop-zone {
      background-color: #141b18 !important;
      background: #141b18 !important;
      border: 2px dashed #16a34a !important;
      color: #e2e8f0 !important;
    }

    /* Carré blanc [+] sur le bouton Déposer une annonce */
    .gsd-plus-square {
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

    /* 7. Petits badges : Livraison disponible (camion) et devise GNF */
    body.dark-theme [class*="badge"],
    body.dark-theme [class*="pill"],
    body.dark-theme [class*="delivery"],
    body.dark-theme [class*="livraison"],
    body.dark-theme [class*="currency"],
    body.dark-theme [class*="devise"],
    body.dark-theme [class*="suffix"] {
      background-color: #26332d !important;
      color: #ffffff !important;
      border: 1px solid #3a4d44 !important;
    }

    body.dark-theme .plus-box,
    .navbar .plus-box {
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      width: 18px !important;
      height: 18px !important;
      background: transparent !important;
      color: #ffffff !important;
      border: 1.5px solid #ffffff !important;
      border-radius: 4px !important;
      font-size: 13px !important;
      line-height: 1 !important;
    }

    /* Supprimer uniquement la bordure autour de l'avatar déclencheur */
    header #globalAccountSlot > .profile-dropdown-wrapper > .profile-trigger,
    .navbar #globalAccountSlot > .profile-dropdown-wrapper > .profile-trigger {
      border: none !important;
      outline: none !important;
      box-shadow: none !important;
    }

    /* Remettre les beaux cadres entourés dans le menu déroulant sur toutes les pages */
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


    /* 9. Champs de saisie (inputs, textarea, select) */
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
      background-color: transparent !important;
      color: #ffffff !important;
      border: none !important;
      box-shadow: none !important;
    }

      body.dark-theme .navbar [class*="photo"],
    body.dark-theme .profile-banner [class*="upload"],
    body.dark-theme .profile-banner [class*="photo-box"],
    body.dark-theme .dashboard-content [class*="avatar"] {
      border: none !important;
      background: transparent !important;
    }

    /* Garder le cercle vert autour de l'avatar en haut à droite partout */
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

    body.dark-theme .lbc-delivery-tag {
      background-color: #26332d !important;
      color: #e2e8f0 !important;
      border: 1px solid #3a4d44 !important;
    }

    body.dark-theme .search-box input,
    body.dark-theme .search-bar input,
    body.dark-theme header input {
      border: none !important;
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

    html body.dark-theme header input,
    html body.dark-theme nav input,
    html body.dark-theme [class*="search"] input {
      border: none !important;
      outline: none !important;
      background: transparent !important;
      background-color: transparent !important;
      box-shadow: none !important;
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

    body.dark-theme form div[style*="background"] strong,
    body.dark-theme form div[style*="background"] b,
    body.dark-theme [class*="privacy"] strong,
    body.dark-theme [class*="info-box"] strong {
      color: #4ade80 !important;
    }

    header img[src*="logo"],
    .navbar img[src*="logo"],
    .logo img {
      transition: all 0.2s ease;
    }

    body.dark-theme header img[src*="logo"],
    body.dark-theme .navbar img[src*="logo"],
    body.dark-theme .logo img {
      background: transparent !important;
      padding: 0 !important;
      filter: invert(1) hue-rotate(180deg) brightness(1.15) !important;
      mix-blend-mode: lighten !important;
    }

      body.dark-theme .navbar [class*="photo"],
      body.dark-theme .profile-banner [class*="upload"],
      body.dark-theme .profile-banner [class*="photo-box"],
      body.dark-theme .dashboard-content [class*="avatar"] {
      border: none !important;
      background: transparent !important;
      }

    body.dark-theme .navbar [class*="drop"],
    body.dark-theme header [class*="drop"],
    body.dark-theme .user-dropdown,
    body.dark-theme .profile-dropdown {
      background-color: #1b2420 !important;
      background: #1b2420 !important;
      border: 1px solid #2d3b34 !important;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5) !important;
    }

    header .plus-box,
    .navbar .plus-box,
    .btn-deposer .plus-box {
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      width: 18px !important;
      height: 18px !important;
      border: 1.5px solid #ffffff !important;
      border-radius: 4px !important;
      font-size: 13px !important;
      line-height: 1 !important;
      margin-right: 4px !important;
    }

    body.dark-theme #globalAccountSlot,
    body.dark-theme #globalAccountSlot > button,
    body.dark-theme #globalAccountSlot > a,
    body.dark-theme .nav-account-btn,
    body.dark-theme .user-menu-btn {
      border: none !important;
      background: transparent !important;
      box-shadow: none !important;
    }
  `;
  document.head.appendChild(darkFixStyle);

  window.updateTopNavBadges();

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
        if (badge.parentElement) {
          badge.parentElement.style.setProperty('position', 'relative', 'important');
        }
      } else {
        badge.textContent = '0';
        badge.style.setProperty('display', 'none', 'important');
      }
    });
  };

  // Forcer en JS pur les 2 éléments qui résistent sur l'accueil
  if (document.body.classList.contains('dark-theme')) {
    const fixerAccueil = () => {
      document.querySelectorAll('#btnBannerDeposer .plus-box, .plus-box').forEach(el => {
        el.style.setProperty('background', 'transparent', 'important');
        el.style.setProperty('background-color', 'transparent', 'important');
        el.style.setProperty('border', 'none', 'important');
        el.style.setProperty('color', '#ffffff', 'important');
      });
      document.querySelectorAll('.lbc-delivery-tag').forEach(el => {
        el.style.setProperty('background', '#26332d', 'important');
        el.style.setProperty('background-color', '#26332d', 'important');
        el.style.setProperty('color', '#e2e8f0', 'important');
        el.style.setProperty('border', '1px solid #3a4d44', 'important');
      });
    };
    fixerAccueil();
    setTimeout(fixerAccueil, 400);
  }
  // Bloque l'accès aux catégories et liens des sous-pages si l'utilisateur est déconnecté
  document.addEventListener('click', function (e) {
    const currentUser = JSON.parse(localStorage.getItem('gsd_user'));
    if (currentUser) return;

    const link = e.target.closest('a, .cat-item, .nav-cat-link, .mega-menu a');
    if (!link) return;

    const href = link.getAttribute('href') || '';
    if (href.includes('login.html') || e.target.closest('.gsd-guest-theme')) return;

    e.preventDefault();
    e.stopImmediatePropagation();
    window.location.href = '../page%20connexion/login.html';
  }, true);
function applyGlobalTheme() {
  let u = null;
  try { u = JSON.parse(localStorage.getItem('gsd_user')); } catch (e) {}
  
  const sysDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  
  // Récupère le thème connecté OU le thème invité/global
  const t = (u && u.settings && u.settings.theme) 
            || localStorage.getItem('gsd_guest_theme') 
            || localStorage.getItem('gsd_theme') 
            || 'light';
            
  const isDark = t === 'dark' || (t === 'system' && sysDark);
  if (document.body) {
    document.body.classList.toggle('dark-theme', !!isDark);
  }
}

  applyGlobalTheme();
  window.addEventListener('pageshow', applyGlobalTheme);
  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyGlobalTheme);
  }

  window.addEventListener('storage', window.refreshFavBadge);
})();
