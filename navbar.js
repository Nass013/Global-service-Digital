(function injectGlobalNavbar() {
    const headerEl = document.querySelector('header.navbar');
    if (!headerEl) return;

    const userRaw = localStorage.getItem('gsd_user');
    let user = null;
    try { user = userRaw ? JSON.parse(userRaw) : null; } catch (e) { user = null; }
    const savedUserTheme = JSON.parse(localStorage.getItem('gsd_user'));
    if (savedUserTheme && savedUserTheme.settings && savedUserTheme.settings.theme === 'dark') {
    document.body.classList.add('dark-theme');
    }


    // Injecter le HTML complet de la barre (adapté aux sous-dossiers ../ )
    headerEl.innerHTML = `
        <div class="navbar-top">
            <a href="../index.html" class="logo" title="Accueil Global Service Digital">
                <img src="../images/logo.png" alt="Logo Global Service Digital">
            </a>

            <a href="../annonce/deposer.html" class="btn-deposer" id="globalBtnDeposer">
                <span class="plus-box">+</span>
                <span>Déposer une annonce</span>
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
                <a href="../index.html" class="action-item global-protected">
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
                <li class="dot">·</li>
                <li><a href="../index.html?cat=Véhicules">Véhicules</a></li>
                <li class="dot">·</li>
                <li><a href="../index.html?cat=Matériel pro">Matériel pro</a></li>
                <li class="dot">·</li>
                <li><a href="../index.html?cat=Emploi">Emploi</a></li>
                <li class="dot">·</li>
                <li><a href="../index.html?cat=Mode">Mode</a></li>
                <li class="dot">·</li>
                <li><a href="../index.html?cat=Maison & Jardin">Maison & Jardin</a></li>
                <li class="dot">·</li>
                <li><a href="../index.html?cat=Famille">Famille</a></li>
                <li class="dot">·</li>
                <li><a href="../index.html?cat=Électronique">Électronique</a></li>
                <li class="dot">·</li>
                <li><a href="../index.html?cat=Loisirs">Loisirs</a></li>
                <li class="dot">·</li>
                <li><a href="../index.html?cat=Autres">Autres</a></li>
                <li class="dot">·</li>
                <li><a href="../index.html" class="bons-plans">Bons plans !</a></li>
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

    // Recherche depuis n'importe quelle page -> renvoie vers l'accueil avec le mot-clé
    document.getElementById('globalSearchForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const q = document.getElementById('globalSearchInput').value.trim();
        if (q) window.location.href = '../index.html?q=' + encodeURIComponent(q);
    });

    // Avatar connecté ou bouton Se connecter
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
                    <a href="../compte/compte.html?tab=profil" class="dd-user-card" style="text-decoration:none;">
                        <div class="dd-user-left">
                            <div class="dd-avatar">${avatar}</div>
                            <div>
                                <span class="dd-username">${pseudo}</span>
                                <span class="dd-privacy">🔒 Numéro masqué</span>
                            </div>
                        </div>
                        <span>›</span>
                    </a>
                    <a href="../compte/compte.html?tab=wallet" class="dd-wallet-card" style="text-decoration:none;">
                        <div>
                            <span>Porte-monnaie</span>
                            <strong>${Number(user.balance || 0).toLocaleString('fr-FR')} GNF</strong>
                            <span>Solde disponible</span>
                        </div>
                        <span>›</span>
                    </a>
                    <div class="dd-activities-grid">
                        <a href="../compte/compte.html?tab=annonces" class="dd-activity-btn">📋 <span>Annonces</span></a>
                        <a href="../compte/compte.html?tab=transactions" class="dd-activity-btn">🪙 <span>Transactions</span></a>
                    </div>
                    <div class="dd-section-title">Mon compte</div>
                    <a href="../compte/compte.html?tab=infos" class="dd-link">🛡️ Mes informations <span>›</span></a>
                    <a href="../compte/compte.html?tab=parametres" class="dd-link">⚙️ Paramètres <span>›</span></a>
                    <div class="dd-footer-btns">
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
            <a href="../page%20connexion/login.html" class="action-item">
                <span>Se connecter</span>
            </a>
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
    // Mise à jour globale des compteurs Favoris et Messages dans la barre du haut
    window.updateTopNavBadges = function () {
        const favs = JSON.parse(localStorage.getItem('gsd_favorites')) || [];
        document.querySelectorAll('.fav-count-badge').forEach(b => {
            b.textContent = favs.length;
            b.style.display = favs.length > 0 ? 'flex' : 'none';
        });

        if (user) {
            const chatKey = 'gsd_chats_' + (user.email || user.firstName);
            const chats = JSON.parse(localStorage.getItem(chatKey)) || [];
            const unreadTotal = chats.reduce((sum, c) => sum + (c.unread || 0), 0);
            document.querySelectorAll('.msg-unread-badge').forEach(b => {
                b.textContent = unreadTotal;
                b.style.display = unreadTotal > 0 ? 'flex' : 'none';
            });
        }
    };
  // Appliquer le thème sombre globalement sur toutes les pages
  if (user && user.settings && user.settings.theme === 'dark') {
    document.body.classList.add('dark-theme');
  }

  // 2. Injecter les correctifs CSS prioritaires pour écraser les CSS et styles JS des sous-pages
  const darkFixStyle = document.createElement('style');
  darkFixStyle.textContent = `
    /* 1. Textes généraux lisibles */
    body.dark-theme h1, body.dark-theme h2, body.dark-theme h3, body.dark-theme h4,
    body.dark-theme p, body.dark-theme label, body.dark-theme li, body.dark-theme span {
      color: #e2e8f0;
    }

    /* 2. Menu latéral de la page Compte */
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

    /* 4. Lien "Voir plus d'annonces" */
    body.dark-theme section a,
    body.dark-theme section button:not(.fav-btn):not([class*="heart"]),
    body.dark-theme [class*="section"] a,
    body.dark-theme [class*="section"] button:not(.fav-btn) {
      color: #4ade80 !important;
    }

    /* 5. Cartes blanches, Historique des transactions, Mes annonces, Zone d'ajout photo */
    body.dark-theme .profile-banner,
    body.dark-theme [style*="#ffffff"],
    body.dark-theme [style*="#FFFFFF"],
    body.dark-theme [style*="rgb(255, 255, 255)"],
    body.dark-theme [style*="background:#fff"],
    body.dark-theme [style*="background: #fff"],
    body.dark-theme [style*="background: white"],
    body.dark-theme [style*="background-color: #fff"],
    body.dark-theme [style*="background-color: white"],
    body.dark-theme [class*="card"],
    body.dark-theme [class*="transaction"] > div,
    body.dark-theme [id*="transaction"] > div,
    body.dark-theme [id*="history"] > div,
    body.dark-theme [class*="history"] > div,
    body.dark-theme [class*="upload"],
    body.dark-theme [class*="drop"],
    body.dark-theme [class*="photo-box"],
    body.dark-theme [class*="box"] {
      background-color: #1b2420 !important;
      background: #1b2420 !important;
      color: #e2e8f0 !important;
      border-color: #2d3b34 !important;
    }

    /* Garder la bordure pointillée verte sur la zone d'upload photo */
    body.dark-theme [class*="upload"],
    body.dark-theme [class*="drop"],
    body.dark-theme [class*="photo-box"] {
      border: 2px dashed #16a34a !important;
    }

    /* 6. Badges : "Livraison disponible" (camion) et "GNF" dans le champ prix */
    body.dark-theme [class*="badge"],
    body.dark-theme [class*="pill"],
    body.dark-theme [class*="delivery"],
    body.dark-theme [class*="livraison"],
    body.dark-theme [class*="currency"],
    body.dark-theme [class*="devise"],
    body.dark-theme [class*="suffix"],
    body.dark-theme [class*="unit"],
    body.dark-theme [style*="#f"],
    body.dark-theme [style*="#e"] {
      background-color: #26332d !important;
      background: #26332d !important;
      color: #ffffff !important;
      border: 1px solid #3a4d44 !important;
    }

    /* 7. Boutons verts ("+ Déposer une annonce" partout, y compris dans la bannière) */
    body.dark-theme a[href*="annonce"],
    body.dark-theme .btn-deposer,
    body.dark-theme .btn-post,
    body.dark-theme button[style*="#16a34a"],
    body.dark-theme button[style*="#10b981"],
    body.dark-theme button[style*="#22c55e"] {
      background-color: #16a34a !important;
      background: #16a34a !important;
      color: #ffffff !important;
      border: none !important;
    }
    /* Supprimer le fond noir ou blanc autour du "+" dans tous les boutons "+ Déposer une annonce" */
    body.dark-theme a[href*="annonce"] *,
    body.dark-theme .btn-deposer *,
    body.dark-theme .btn-post *,
    body.dark-theme [class*="banner"] a *,
    body.dark-theme [class*="hero"] a * {
      background: transparent !important;
      background-color: transparent !important;
      color: #ffffff !important;
      border: none !important;
      box-shadow: none !important;
    }
    body.dark-theme [class*="banner"] button *,
    body.dark-theme [class*="hero"] button *,
    body.dark-theme [class*="sell"] button *,
    body.dark-theme [class*="vendre"] button *,
    body.dark-theme a[href*="annonce"]::before,
    body.dark-theme .plus,
    body.dark-theme .icon-plus,
    body.dark-theme .btn-icon {
      background: transparent !important;
      background-color: transparent !important;
      color: #ffffff !important;
      border: none !important;
      box-shadow: none !important;
    }

    /* 8. Champs de saisie (inputs, textarea, select) */
    body.dark-theme input, 
    body.dark-theme textarea, 
    body.dark-theme select {
      background-color: #141b18 !important;
      color: #ffffff !important;
      border: 1px solid #3a4d44 !important;
    }
  `;
    /* Enlever le carré noir autour du "+" même si c'est un <button> ou un ::before */
    body.dark-theme button *,
    body.dark-theme a[href*="annonce"]::before,
    body.dark-theme button::before,
    body.dark-theme .plus,
    body.dark-theme .icon-plus,
    body.dark-theme .btn-icon {
      background: transparent !important;
      background-color: transparent !important;
      box-shadow: none !important;
      border: none !important;
    }

  document.head.appendChild(darkFixStyle);

})();

