(function syncSubParamPages() {
  let u = JSON.parse(localStorage.getItem('gsd_user'));
  if (!u) { window.location.replace('../page%20connexion/login.html'); return; }
  if (!u.settings) u.settings = {};

   const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDarkActive = u.settings.theme === 'dark' || (u.settings.theme === 'system' && prefersDark);
  if (isDarkActive) document.body.classList.add('dark-theme');

  ['set2FA', 'setHidePhone', 'setMaturity', 'setChatAnalysis', 'setNotifySeller',
   'notifMsgMobile', 'notifMsgEmail', 'notifSystemMobile', 'notifFavMobile',
   'notifFavEmail', 'notifLiveMobile', 'notifExpireMobile', 'notifNewsMobile',
   'notifNewsEmail', 'notifCustomMobile', 'notifCustomEmail', 'notifPartnersEmail',
   'notifFollowEmail', 'setOnlineVisible'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    if (typeof u.settings[id] === 'boolean') el.checked = u.settings[id];
    el.addEventListener('change', () => {
      u.settings[id] = el.checked;
      localStorage.setItem('gsd_user', JSON.stringify(u));
    });
  });

  const bundleToggle = document.getElementById('bundleToggle');
  const bundleTiers = document.getElementById('bundleTiersBox');
  const bundleBanner = document.getElementById('bundleSavedBanner');
  if (bundleToggle && bundleTiers) {
    bundleToggle.checked = !!u.settings.bundleEnabled;
    bundleTiers.style.display = bundleToggle.checked ? 'block' : 'none';
    bundleToggle.addEventListener('change', () => {
      u.settings.bundleEnabled = bundleToggle.checked;
      bundleTiers.style.display = bundleToggle.checked ? 'block' : 'none';
      localStorage.setItem('gsd_user', JSON.stringify(u));
      if (bundleBanner && bundleToggle.checked) bundleBanner.style.display = 'block';
    });
  }

  ['bundle2Pct', 'bundle3Pct', 'bundle5Pct'].forEach(id => {
    const sel = document.getElementById(id);
    if (!sel) return;
    if (u.settings[id]) sel.value = u.settings[id];
    sel.addEventListener('change', () => {
      u.settings[id] = sel.value;
      localStorage.setItem('gsd_user', JSON.stringify(u));
      if (bundleBanner) bundleBanner.style.display = 'block';
    });
  });

  document.querySelectorAll('input[name="gsdTheme"]').forEach(radio => {
    if ((u.settings.theme || 'light') === radio.value) radio.checked = true;
    radio.addEventListener('change', () => {
      u.settings.theme = radio.value;
      localStorage.setItem('gsd_user', JSON.stringify(u));
      const sysDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      const shouldBeDark = radio.value === 'dark' || (radio.value === 'system' && sysDark);
      document.body.classList.toggle('dark-theme', shouldBeDark);
    });
  });

  // === SÉCURITÉ AVANCÉE : ŒIL SVG, BOUCLIER, ROBUSTESSE & CONFIRMATION ===
  const eyeOpenSVG = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
  const eyeClosedSVG = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';

  document.querySelectorAll('.pwd-eye-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.target);
      if (!input) return;
      const isHidden = input.type === 'password';
      input.type = isHidden ? 'text' : 'password';
      btn.innerHTML = isHidden ? eyeClosedSVG : eyeOpenSVG;
    });
  });

  const set2FA = document.getElementById('set2FA');
  const shieldCircle = document.getElementById('securityShieldCircle');
  const levelTitle = document.getElementById('securityLevelTitle');
  const levelDesc = document.getElementById('securityLevelDesc');

  function refreshSecurityBanner() {
    if (!set2FA || !shieldCircle) return;
    if (set2FA.checked) {
      shieldCircle.innerHTML = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>';
      shieldCircle.style.background = 'rgba(0, 148, 68, 0.14)';
      shieldCircle.style.color = '#009444';
      shieldCircle.style.borderColor = '#009444';
      if (levelTitle) levelTitle.textContent = 'Sécurité de compte élevée';
      if (levelDesc) levelDesc.textContent = 'Votre compte est protégé par la double vérification par SMS.';
    } else {
      shieldCircle.innerHTML = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';
      shieldCircle.style.background = 'rgba(245, 158, 11, 0.15)';
      shieldCircle.style.color = '#f59e0b';
      shieldCircle.style.borderColor = '#f59e0b';
      if (levelTitle) levelTitle.textContent = 'Sécurité de compte moyenne';
      if (levelDesc) levelDesc.textContent = 'Activez la connexion en 2 étapes pour sécuriser vos fonds et annonces.';
    }
  }

  if (set2FA) {
    refreshSecurityBanner();
    set2FA.addEventListener('change', refreshSecurityBanner);
  }

  const newPwdInput = document.getElementById('newPwdInput');
  const confirmPwdInput = document.getElementById('confirmPwdInput');
  const strengthFill = document.getElementById('pwdStrengthFill');
  const strengthText = document.getElementById('pwdStrengthText');
  const feedbackMsg = document.getElementById('pwdFeedbackMsg');
  const lastChangedLabel = document.getElementById('pwdLastChangedLabel');

  const ruleLength = document.getElementById('ruleLength');
  const ruleUpper = document.getElementById('ruleUpper');
  const ruleNumber = document.getElementById('ruleNumber');
  const ruleSpecial = document.getElementById('ruleSpecial');

  if (u.lastPasswordChange && lastChangedLabel) {
    lastChangedLabel.textContent = 'Mis à jour le ' + u.lastPasswordChange;
  }

  function checkPasswordRules(val) {
    return {
      length: val.length >= 8,
      upper: /[A-Z]/.test(val),
      number: /[0-9]/.test(val),
      special: /[^A-Za-z0-9]/.test(val)
    };
  }

  if (newPwdInput && strengthFill) {
    newPwdInput.addEventListener('input', () => {
      const val = newPwdInput.value;
      const rules = checkPasswordRules(val);
      const passedCount = Object.values(rules).filter(Boolean).length;

      if (ruleLength) ruleLength.classList.toggle('valid', rules.length);
      if (ruleUpper) ruleUpper.classList.toggle('valid', rules.upper);
      if (ruleNumber) ruleNumber.classList.toggle('valid', rules.number);
      if (ruleSpecial) ruleSpecial.classList.toggle('valid', rules.special);

      strengthFill.style.width = val.length === 0 ? '0%' : (passedCount * 25) + '%';
      if (passedCount === 4) {
        strengthFill.style.backgroundColor = '#22c55e';
        if (strengthText) { strengthText.textContent = 'Très fort'; strengthText.style.color = '#22c55e'; }
      } else if (passedCount >= 2) {
        strengthFill.style.backgroundColor = '#f59e0b';
        if (strengthText) { strengthText.textContent = 'Moyen'; strengthText.style.color = '#f59e0b'; }
      } else {
        strengthFill.style.backgroundColor = '#ef4444';
        if (strengthText) { strengthText.textContent = 'Faible'; strengthText.style.color = '#ef4444'; }
      }
    });
  }

  const btnPwd = document.getElementById('btnUpdatePassword');
  if (btnPwd) {
    btnPwd.addEventListener('click', () => {
      const oldPwd = document.getElementById('oldPwdInput')?.value.trim();
      const newPwd = newPwdInput?.value.trim();
      const confirmPwd = confirmPwdInput?.value.trim();

      const showError = (msg) => {
        if (feedbackMsg) {
          feedbackMsg.style.color = '#ef4444';
          feedbackMsg.textContent = msg;
        }
      };

      if (!oldPwd || !newPwd || !confirmPwd) return showError('❌ Veuillez remplir tous les champs.');
      if (u.password && oldPwd !== u.password) return showError('❌ Le mot de passe actuel est incorrect.');

      const rules = checkPasswordRules(newPwd);
      if (!rules.length || !rules.upper || !rules.number || !rules.special) {
        return showError('⚠️ Le mot de passe doit respecter les 4 critères ci-dessus.');
      }
      if (newPwd !== confirmPwd) return showError('❌ Les deux nouveaux mots de passe ne correspondent pas.');
      if (newPwd === oldPwd) return showError('⚠️ Choisissez un mot de passe différent de l’ancien.');

      const today = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
      u.password = newPwd;
      u.lastPasswordChange = today;
      localStorage.setItem('gsd_user', JSON.stringify(u));

      const db = JSON.parse(localStorage.getItem('gsd_users_db')) || [];
      const idx = db.findIndex(item => item.email === u.email);
      if (idx !== -1) {
        db[idx].password = newPwd;
        localStorage.setItem('gsd_users_db', JSON.stringify(db));
      }

      document.getElementById('oldPwdInput').value = '';
      newPwdInput.value = '';
      confirmPwdInput.value = '';
      document.querySelectorAll('.pwd-checklist-grid li').forEach(li => li.classList.remove('valid'));
      if (lastChangedLabel) lastChangedLabel.textContent = 'Mis à jour le ' + today;
      if (strengthFill) strengthFill.style.width = '0%';
      if (strengthText) { strengthText.textContent = 'Faible'; strengthText.style.color = ''; }
      if (feedbackMsg) {
        feedbackMsg.style.color = '#22c55e';
        feedbackMsg.textContent = '✅ Votre mot de passe a été modifié avec succès !';
      }
    });
  }
  // Appareils connectés
  const devicesContainer = document.getElementById('connectedDevicesContainer');
  if (devicesContainer) {
    const ua = navigator.userAgent;
    let osName = 'Ordinateur';
    if (/Android/i.test(ua)) osName = 'Téléphone Android';
    else if (/iPhone|iPad/i.test(ua)) osName = 'iPhone / iPad';
    else if (/Windows/i.test(ua)) osName = 'PC Windows';
    else if (/Mac/i.test(ua)) osName = 'Mac';

    const browser = /Chrome/i.test(ua) && !/Edg/i.test(ua) ? 'Chrome'
                  : /Safari/i.test(ua) && !/Chrome/i.test(ua) ? 'Safari'
                  : /Firefox/i.test(ua) ? 'Firefox'
                  : /Edg/i.test(ua) ? 'Edge' : 'Navigateur Web';

    devicesContainer.innerHTML = `
      <div class="device-item-row">
        <div>
          <strong style="display:block; font-size:0.92rem;">🟢 ${osName} • ${browser}</strong>
          <small style="color:#666;">Session active sur cet appareil • Guinée 🇬🇳</small>
        </div>
        <span style="font-size:0.75rem; font-weight:800; color:#009444; background:rgba(0,148,68,0.15); padding:4px 10px; border-radius:999px;">Actuel</span>
      </div>
    `;
  }

  const btnLogout = document.getElementById('btnLogoutAllSessions');
  if (btnLogout) {
    btnLogout.addEventListener('click', () => {
      if (confirm('Voulez-vous vraiment déconnecter cette session ?')) {
        localStorage.removeItem('gsd_user');
        window.location.replace('../index.html');
      }
    });
  }

  const btnExport = document.getElementById('btnExportMyData');
  if (btnExport) {
    btnExport.addEventListener('click', () => {
      const a = document.createElement('a');
      a.href = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(u, null, 2));
      a.download = 'mes-donnees-gsd.json';
      a.click();
    });
  }

  const btnDeleteAcc = document.getElementById('btnDeleteAccount');
  if (btnDeleteAcc) {
    btnDeleteAcc.addEventListener('click', () => {
      if (!confirm('⚠️ Supprimer définitivement votre compte ?')) return;
      const db = JSON.parse(localStorage.getItem('gsd_users_db')) || [];
      localStorage.setItem('gsd_users_db', JSON.stringify(db.filter(item => item.email !== u.email)));
      localStorage.removeItem('gsd_user');
      window.location.replace('../index.html');
    });
  }
    // Accordéons pliables sur la page Notifications
  document.querySelectorAll('.notif-accordion-header').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.notif-accordion-card');
      if (!card) return;
      const isCollapsed = card.classList.toggle('collapsed');
      btn.setAttribute('aria-expanded', String(!isCollapsed));
    });
  });
  // === INFORMATIONS LÉGALES (MODALE DE LECTURE) ===
  const legalBackdrop = document.getElementById('legalModalBackdrop');
  const legalTitle = document.getElementById('legalModalTitle');
  const legalBody = document.getElementById('legalModalBody');
  const legalClose = document.getElementById('legalModalClose');

  if (legalBackdrop && legalTitle && legalBody) {
    const LEGAL_DOCS = {
      cgu: {
        title: "Conditions générales d'utilisation (CGU)",
        html: "<p>Bienvenue sur <strong>Global Service Digital (GSD)</strong>, la plateforme de petites annonces et de services en Guinée.</p><h4>1. Objet du service</h4><p>GSD permet aux particuliers et professionnels de publier, consulter et conclure des transactions en toute sécurité sur l'ensemble du territoire guinéen.</p><h4>2. Compte utilisateur</h4><p>Chaque membre s'engage à fournir des informations exactes et à préserver la confidentialité de ses identifiants de connexion.</p>"
      },
      classement: {
        title: "Référencement et classement des annonces",
        html: "<p>Les annonces publiées sur Global Service Digital sont classées par défaut selon leur <strong>date de mise en ligne</strong> (des plus récentes aux plus anciennes) et leur pertinence par rapport à votre recherche.</p><h4>Annonces à la une</h4><p>Les annonces mises en avant bénéficient d'une visibilité prioritaire en tête de catégorie sans altérer la transparence des critères de recherche.</p>"
      },
      cgv: {
        title: "Conditions générales de vente (CGV)",
        html: "<p>Les présentes conditions encadrent les transactions conclues entre acheteurs et vendeurs via le porte-monnaie sécurisé GSD et les options de visibilité.</p><h4>Engagements du vendeur</h4><p>Le vendeur garantit être propriétaire du bien proposé ou habilité à fournir le service décrit dans l'annonce.</p>"
      },
      confidentialite: {
        title: "Politique de confidentialité",
        html: "<p>Global Service Digital protège strictement vos données personnelles (nom, numéro de téléphone, messagerie et historique de transactions).</p><h4>Protection du numéro</h4><p>Lorsque l'option est activée dans vos paramètres de confidentialité, votre numéro privé n'est jamais affiché publiquement.</p>"
      },
      cookies: {
        title: "Gestion des cookies et stockage local",
        html: "<p>GSD utilise uniquement des traceurs techniques essentiels (<code>localStorage</code>) pour maintenir votre session active, sauvegarder vos favoris, vos recherches et votre préférence d'affichage (thème clair, sombre ou appareil).</p>"
      },
      droits: {
        title: "Vos droits et obligations",
        html: "<h4>Vos droits</h4><p>Vous disposez à tout moment d'un droit d'accès, de rectification, d'exportation (format JSON) et de suppression définitive de votre compte depuis l'onglet <em>Confidentialité</em>.</p><h4>Vos obligations</h4><p>Il est strictement interdit de publier des annonces frauduleuses, contrefaites ou contraires à la réglementation en vigueur en République de Guinée.</p>"
      },
      avis: {
        title: "Avis utilisateurs",
        html: "<p>Les avis et notes publiés sur le profil d'un membre proviennent exclusivement d'utilisateurs ayant échangé ou conclu une transaction sur Global Service Digital.</p><p>Tout avis injurieux ou non conforme fait l'objet d'une modération.</p>"
      },
      confiance: {
        title: "Confiance et Sécurité (Guinée 🇬🇳)",
        html: "<p>Pour acheter et vendre sereinement sur GSD :</p><h4>Nos conseils de sécurité</h4><p>• Privilégiez toujours la messagerie intégrée GSD pour garder une trace de vos échanges.<br>• Vérifiez l'article en main propre dans un lieu public avant de libérer les fonds.<br>• Activez la double vérification par SMS (2FA) dans vos paramètres.</p>"
      },
      paiement: {
        title: "Paiement sécurisé Mobile Money & Porte-monnaie",
        html: "<p>Le porte-monnaie GSD vous permet de régler et d'encaisser vos ventes en Francs Guinéens (<strong>GNF</strong>) via <strong>Orange Money Guinée</strong> et <strong>MTN Mobile Money</strong>.</p><h4>Sécurisation par code SMS</h4><p>Chaque transfert ou retrait est validé par un code de confirmation unique envoyé sur votre numéro vérifié.</p>"
      },
      permissions: {
        title: "Permissions de l'application",
        html: "<p>Global Service Digital demande uniquement les autorisations nécessaires au bon fonctionnement du service :</p><p>• <strong>Appareil photo / Galerie :</strong> pour ajouter des photos à vos annonces et à votre profil.<br>• <strong>Notifications :</strong> pour vous alerter dès qu'un acheteur vous écrit.<br>• <strong>Localisation (ville/quartier) :</strong> pour afficher les annonces proches de chez vous.</p>"
      },
      accessibilite: {
        title: "Accessibilité",
        html: "<p>Global Service Digital s'engage à rendre sa plateforme accessible au plus grand nombre grâce à des contrastes adaptés (mode clair et mode sombre), une navigation claire et une interface compatible mobile et ordinateur.</p>"
      },
      licences: {
        title: "Licences et propriété intellectuelle",
        html: "<p>© 2026 <strong>Global Service Digital (GSD)</strong>. Tous droits réservés.</p><p>L'ensemble des éléments graphiques, logos, textes et composants logiciels de la plateforme sont protégés par les lois relatives à la propriété intellectuelle.</p>"
      }
    };

    document.querySelectorAll('.legal-list-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const doc = LEGAL_DOCS[btn.dataset.doc];
        if (!doc) return;
        legalTitle.textContent = doc.title;
        legalBody.innerHTML = doc.html;
        legalBackdrop.classList.add('open');
      });
    });

    if (legalClose) legalClose.addEventListener('click', () => legalBackdrop.classList.remove('open'));
    legalBackdrop.addEventListener('click', (e) => {
      if (e.target === legalBackdrop) legalBackdrop.classList.remove('open');
    });
  }
  const savedSettings = JSON.parse(localStorage.getItem('gsd_settings')) || {};
  const currentTheme = savedSettings.theme || localStorage.getItem('gsd_theme') || 'system';
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const shouldBeDark = currentTheme === 'dark' || (currentTheme === 'system' && prefersDark);

  document.body.classList.toggle('dark-theme', shouldBeDark);


})();
