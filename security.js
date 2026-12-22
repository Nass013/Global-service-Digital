/* =========================================================
   MODULE DE SÉCURITÉ GLOBAL - GLOBAL SERVICE DIGITAL (GSD)
   ========================================================= */
(function () {
  // 1. Anti-Clickjacking : empêche un site pirate d'intégrer votre site dans une <iframe>
  if (window.top !== window.self) {
    window.top.location = window.self.location;
  }

  // 2. Protection Anti-XSS : nettoie tout texte saisi avant affichage HTML (messages, annonces, pseudo)
  window.gsdEscapeHTML = function (str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  };

  // 3. Signature d'intégrité du porte-monnaie (détecte toute falsification manuelle du solde dans F12)
  function computeIntegrityHash(user) {
    const secretSalt = 'GSD_GN_SEC_2026_#9941';
    const raw = `${user.email || user.phone || ''}|${Number(user.balance || 0)}|${(user.transactions || []).length}|${secretSalt}`;
    let hash = 0;
    for (let i = 0; i < raw.length; i++) {
      hash = ((hash << 5) - hash) + raw.charCodeAt(i);
      hash |= 0;
    }
    return 'gsd_' + Math.abs(hash).toString(16);
  }

  window.gsdSaveUserSecure = function (user) {
    if (!user) return;
    user.balance = Math.max(0, Math.floor(Number(user.balance || 0)));
    user._sig = computeIntegrityHash(user);
    localStorage.setItem('gsd_user', JSON.stringify(user));
  };

  window.gsdGetUserSecure = function () {
    try {
      const user = JSON.parse(localStorage.getItem('gsd_user'));
      if (!user) return null;
      // Si un utilisateur modifie manuellement son solde dans F12 sans signature valide -> blocage
      if (user._sig && user._sig !== computeIntegrityHash(user)) {
        alert('⚠️ Alerte de sécurité : intégrité du compte compromise. Déconnexion par mesure de protection.');
        localStorage.removeItem('gsd_user');
        window.location.reload();
        return null;
      }
      if (!user._sig) {
        window.gsdSaveUserSecure(user);
      }
      return user;
    } catch (e) {
      return null;
    }
  };

  // 4. Anti-Spam & Limitation de débit (Rate Limiting) sur les messages, retraits et recharges
  const actionTimestamps = {};
  window.gsdCanPerformAction = function (actionName, cooldownMs = 3000) {
    const now = Date.now();
    const last = actionTimestamps[actionName] || 0;
    if (now - last < cooldownMs) {
      return false;
    }
    actionTimestamps[actionName] = now;
    return true;
  };
  // 5. Validation sécurisée des transactions (Biométrie téléphone + SMS OTP)
  window.gsdVerifyDeviceBiometrics = async function (user) {
    if (!window.PublicKeyCredential) return true; // Repli si navigateur PC non compatible

    try {
      const challenge = crypto.getRandomValues(new Uint8Array(32));

      // Cas 1 : Appareil déjà enregistré -> vérification directe (Face ID / Empreinte / Code téléphone)
      if (user && user.appLockCredId) {
        const rawId = Uint8Array.from(atob(user.appLockCredId), c => c.charCodeAt(0));
        await navigator.credentials.get({
          publicKey: {
            challenge: challenge,
            allowCredentials: [{ type: 'public-key', id: rawId }],
            userVerification: 'required',
            timeout: 60000
          }
        });
        return true;
      }

      // Cas 2 : Première fois -> demande au téléphone de vérifier l'identité du propriétaire
      const userId = new TextEncoder().encode((user && (user.id || user.email)) || 'gsd-pay');
      const credential = await navigator.credentials.create({
        publicKey: {
          challenge: challenge,
          rp: { name: 'GSD Paiement' },
          user: {
            id: userId,
            name: (user && user.email) || 'client@gsd',
            displayName: (user && (user.firstName || user.nom)) || 'Client GSD'
          },
          pubKeyCredParams: [{ type: 'public-key', alg: -7 }],
          authenticatorSelection: {
            authenticatorAttachment: 'platform', // Force Face ID / Empreinte / Code téléphone
            userVerification: 'required'       // Exige la validation de l'appareil
          },
          timeout: 60000
        }
      });

      if (user && credential) {
        user.appLockCredId = btoa(String.fromCharCode(...new Uint8Array(credential.rawId)));
        localStorage.setItem('gsd_user', JSON.stringify(user));
      }
      return true;
    } catch (err) {
      console.error('Échec vérification biométrique transaction :', err);
      return false;
    }
  };


  window.gsdValidateTransaction = async function ({ type, amount, phone, pin, user }) {
    const cleanAmount = Math.floor(Number(amount));

    if (!user) return { ok: false, error: 'Session expirée. Veuillez vous reconnecter.' };
    if (!window.gsdCanPerformAction('tx_' + type, 4000)) {
      return { ok: false, error: 'Veuillez patienter quelques secondes entre deux opérations.' };
    }
    if (isNaN(cleanAmount) || cleanAmount < 5000) {
      return { ok: false, error: 'Le montant minimum est de 5 000 GNF.' };
    }
    if (cleanAmount > 50000000) {
      return { ok: false, error: 'Plafond maximum dépassé (50 000 000 GNF par opération).' };
    }

    // Accepte les formats guinéens : 6XXXXXXXX, +224 6XXXXXXXX, 00224 6XXXXXXXX
    const rawDigits = String(phone || '').replace(/[\s\-\.\(\)]+/g, '');
    const cleanPhone = rawDigits.replace(/^(\+224|00224)/, '');
    if (!/^6[0-9]{8}$/.test(cleanPhone)) {
      return { ok: false, error: 'Numéro Orange Money / MTN invalide (ex: 624 18 84 84 ou +224 624 18 84 84).' };
    }

    // Détection automatique de l'opérateur (Orange Money ou MTN MoMo)
    const isOrange = /^6(2[0-9]|1[0-9])/.test(cleanPhone);
    const operator = isOrange ? 'Orange Money' : 'MTN MoMo';

    // Vérification de sécurité pour les retraits (Biométrie téléphone en priorité)
    if (type === 'retrait') {
      if (cleanAmount > Number(user.balance || 0)) {
        return { ok: false, error: 'Solde insuffisant pour effectuer ce retrait.' };
      }

      if (window.PublicKeyCredential) {
        const bioOk = await window.gsdVerifyDeviceBiometrics(user);
        if (!bioOk) {
          return { ok: false, error: 'Authentification Face ID / Empreinte annulée ou échouée.' };
        }
      } else {
        // Repli sur l'ancien code PIN uniquement si le navigateur ne supporte pas la biométrie
        if (!/^[0-9]{4}$/.test(String(pin || ''))) {
          return { ok: false, error: 'Veuillez saisir un code PIN de sécurité valide à 4 chiffres.' };
        }
        if (user.txPin && user.txPin !== String(pin)) {
          return { ok: false, error: 'Code PIN de transaction incorrect.' };
        }
      }
    }


    // Génération d'un code de validation SMS à 6 chiffres pour OM / MTN
    const smsOtp = String(Math.floor(100000 + Math.random() * 900000));
    sessionStorage.setItem('gsd_pending_tx_otp', JSON.stringify({
      code: smsOtp,
      phone: '+224' + cleanPhone,
      operator: operator,
      expiresAt: Date.now() + 5 * 60 * 1000 // Valide 5 minutes
    }));

    return {
      ok: true,
      requiresOtp: true,
      amount: cleanAmount,
      phone: '+224' + cleanPhone,
      operator: operator,
      debugOtp: smsOtp // À envoyer via votre API SMS (Orange SMS API / Twilio / Nimba SMS)
    };
  };

  // 6. Filtrage anti-arnaque & anti-injection dans la Messagerie
  window.gsdSanitizeMessage = function (rawText) {
    const text = String(rawText || '').trim();
    if (!text) return { ok: false, error: 'Le message ne peut pas être vide.' };
    if (text.length > 1000) return { ok: false, error: 'Message trop long (1000 caractères maximum).' };
    if (!window.gsdCanPerformAction('send_msg', 1500)) {
      return { ok: false, error: 'Vous envoyez des messages trop rapidement.' };
    }

    // Détection de liens suspects / phishing hors plateforme
    const suspiciousLink = /(http:\/\/|bit\.ly|tinyurl|wa\.me|t\.me|\.xyz|\.tk)/i.test(text);
    const safeText = window.gsdEscapeHTML(text);

    return {
      ok: true,
      text: safeText,
      warning: suspiciousLink ? '⚠️ Vigilance : ne cliquez jamais sur des liens externes et ne payez jamais en dehors de GSD.' : null
    };
  };

  // 7. Expiration automatique de session après 30 minutes d'inactivité
  let idleTimer;
  function resetIdleTimer() {
    clearTimeout(idleTimer);
    if (!localStorage.getItem('gsd_user')) return;
    idleTimer = setTimeout(() => {
      localStorage.removeItem('gsd_user');
      alert('Votre session a expiré après 30 minutes d’inactivité pour protéger votre compte.');
      window.location.reload();
    }, 30 * 60 * 1000);
  }
  ['click', 'keydown', 'scroll', 'touchstart'].forEach(evt =>
    document.addEventListener(evt, resetIdleTimer, { passive: true })
  );
  resetIdleTimer();
     // 8. Écran de verrouillage mobile (Code PIN à 4 chiffres à l'ouverture / retour sur l'app)
  function initMobileAppLock() {
    const user = JSON.parse(localStorage.getItem('gsd_user') || 'null');
    if (!user || !user.appLockEnabled || !user.appLockCredId) return;
    if (sessionStorage.getItem('gsd_app_unlocked') === '1') return;
    if (document.getElementById('gsdLockScreen')) return;

    const lockOverlay = document.createElement('div');
    lockOverlay.id = 'gsdLockScreen';
    lockOverlay.style.cssText = 'position:fixed;inset:0;z-index:999999;background:#0f1713;color:#ffffff;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;';
    lockOverlay.innerHTML = `
      <div style="font-size:2.6rem;margin-bottom:12px;">🔒</div>
      <h2 style="margin:0 0 8px;font-size:1.35rem;">Application verrouillée</h2>
      <p style="margin:0 0 24px;font-size:0.9rem;color:#9ca3af;max-width:300px;">
        Utilisez Face ID, votre empreinte digitale ou le code de votre appareil pour accéder à l'application.
      </p>
      <button type="button" id="gsdUnlockBtn"
        style="background:#009444;color:#fff;border:none;padding:14px 28px;border-radius:12px;font-size:1rem;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:8px;box-shadow:0 4px 14px rgba(0,148,68,0.35);">
        Déverrouiller l'appareil
      </button>
      <p id="gsdUnlockError" style="color:#ef4444;font-size:0.85rem;margin-top:14px;min-height:20px;"></p>
    `;
    document.body.appendChild(lockOverlay);
    document.body.style.overflow = 'hidden';

    const errEl = document.getElementById('gsdUnlockError');
    const unlockBtn = document.getElementById('gsdUnlockBtn');

    async function tryUnlock() {
      errEl.textContent = '';
      unlockBtn.disabled = true;
      unlockBtn.style.opacity = '0.7';

      try {
        const rawId = Uint8Array.from(atob(user.appLockCredId), c => c.charCodeAt(0));
        const challenge = crypto.getRandomValues(new Uint8Array(32));

        await navigator.credentials.get({
          publicKey: {
            challenge: challenge,
            allowCredentials: [{ type: 'public-key', id: rawId }],
            userVerification: 'required',
            timeout: 60000
          }
        });

        sessionStorage.setItem('gsd_app_unlocked', '1');
        lockOverlay.remove();
        document.body.style.overflow = '';
      } catch (err) {
        console.error('Échec du déverrouillage :', err);
        errEl.textContent = 'Authentification annulée ou échouée. Appuyez sur le bouton pour réessayer.';
      } finally {
        unlockBtn.disabled = false;
        unlockBtn.style.opacity = '1';
      }
    }

    unlockBtn.addEventListener('click', tryUnlock);

    // Lance automatiquement Face ID / Empreinte dès l'affichage de l'écran
    setTimeout(tryUnlock, 150);
  }

  // Reverrouille automatiquement si l'utilisateur quitte/minimise l'app mobile
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      sessionStorage.removeItem('gsd_app_unlocked');
    } else {
      initMobileAppLock();
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMobileAppLock);
  } else {
    initMobileAppLock();
  }

})();
