(function syncSubParamPages() {
  let u = JSON.parse(localStorage.getItem('gsd_user'));
  if (!u) { window.location.replace('../page%20connexion/login.html'); return; }
  if (!u.settings) u.settings = {};

  if (u.settings.theme === 'dark') document.body.classList.add('dark-theme');

  ['set2FA', 'setHidePhone', 'setMaturity', 'notifMsgMobile', 'notifMsgEmail',
   'notifFavMobile', 'notifLiveMobile', 'notifFollowEmail', 'setOnlineVisible'].forEach(id => {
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
    if (u.settings.theme === radio.value) radio.checked = true;
    radio.addEventListener('change', () => {
      u.settings.theme = radio.value;
      localStorage.setItem('gsd_user', JSON.stringify(u));
      document.body.classList.toggle('dark-theme', radio.value === 'dark');
    });
  });

  // === SÉCURITÉ AVANCÉE : ŒIL, BOUCLIER, ROBUSTESSE (8 CAR. + MAJ + CHIFFRE + SPÉCIAL) & APPAREILS ===
  document.querySelectorAll('.pwd-eye-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.target);
      if (!input) return;
      const isHidden = input.type === 'password';
      input.type = isHidden ? 'text' : 'password';
      btn.textContent = isHidden ? '🙈' : '👁️';
    });
  });

  const set2FA = document.getElementById('set2FA');
  const shieldCircle = document.getElementById('securityShieldCircle');
  const levelTitle = document.getElementById('securityLevelTitle');
  const levelDesc = document.getElementById('securityLevelDesc');

  function refreshSecurityBanner() {
    if (!set2FA || !shieldCircle) return;
    if (set2FA.checked) {
      shieldCircle.textContent = '🛡️';
      shieldCircle.style.background = 'rgba(0, 148, 68, 0.14)';
      shieldCircle.style.color = '#009444';
      shieldCircle.style.borderColor = '#009444';
      if (levelTitle) levelTitle.textContent = 'Sécurité de compte élevée';
      if (levelDesc) levelDesc.textContent = 'Votre compte est protégé par la double vérification par SMS.';
    } else {
      shieldCircle.textContent = '⚠️';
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
  const strengthFill = document.getElementById('pwdStrengthFill');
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

      if (ruleLength) {
        ruleLength.textContent = (rules.length ? '✅ ' : '⚪ ') + '8 caractères minimum';
        ruleLength.style.color = rules.length ? '#009444' : '';
      }
      if (ruleUpper) {
        ruleUpper.textContent = (rules.upper ? '✅ ' : '⚪ ') + '1 lettre majuscule (A-Z)';
        ruleUpper.style.color = rules.upper ? '#009444' : '';
      }
      if (ruleNumber) {
        ruleNumber.textContent = (rules.number ? '✅ ' : '⚪ ') + '1 chiffre (0-9)';
        ruleNumber.style.color = rules.number ? '#009444' : '';
      }
      if (ruleSpecial) {
        ruleSpecial.textContent = (rules.special ? '✅ ' : '⚪ ') + '1 caractère spécial (!@#$...)';
        ruleSpecial.style.color = rules.special ? '#009444' : '';
      }

      strengthFill.style.width = val.length === 0 ? '0%' : (passedCount * 25) + '%';
      strengthFill.style.backgroundColor =
        passedCount === 4 ? '#009444' :
        passedCount >= 2 ? '#f59e0b' : '#d93025';
    });
  }

  const btnPwd = document.getElementById('btnUpdatePassword');
  if (btnPwd) {
    btnPwd.addEventListener('click', () => {
      const oldPwd = document.getElementById('oldPwdInput')?.value.trim();
      const newPwd = newPwdInput?.value.trim();

      const showError = (msg) => {
        if (feedbackMsg) {
          feedbackMsg.style.color = '#d93025';
          feedbackMsg.textContent = msg;
        } else {
          alert(msg);
        }
      };

      if (!oldPwd || !newPwd) return showError('❌ Veuillez remplir les deux champs.');
      if (u.password && oldPwd !== u.password) return showError('❌ Mot de passe actuel incorrect.');

      const rules = checkPasswordRules(newPwd);
      if (!rules.length || !rules.upper || !rules.number || !rules.special) {
        return showError('⚠️ Requis : 8 caractères min., 1 majuscule, 1 chiffre et 1 caractère spécial.');
      }
      if (newPwd === oldPwd) return showError('⚠️ Le nouveau mot de passe doit être différent de l’ancien.');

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
      if (lastChangedLabel) lastChangedLabel.textContent = 'Mis à jour le ' + today;
      if (strengthFill) strengthFill.style.width = '0%';
      if (feedbackMsg) {
        feedbackMsg.style.color = '#009444';
        feedbackMsg.textContent = '✅ Mot de passe fort mis à jour !';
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
})();
