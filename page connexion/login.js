const authForm = document.getElementById('authForm');
if (authForm) {
  authForm.noValidate = true;
}
const authTitle = document.getElementById('authTitle');
const registerExtraFields = document.getElementById('registerExtraFields');
const registerConfirmFields = document.getElementById('registerConfirmFields');

const lastNameInput = document.getElementById('lastName');
const firstNameInput = document.getElementById('firstName');
const phoneInput = document.getElementById('phone');
const cityInput = document.getElementById('city');
const emailLabel = document.getElementById('emailLabel');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const confirmPasswordInput = document.getElementById('confirmPassword');
const acceptTermsInput = document.getElementById('acceptTerms');

const continueBtn = document.getElementById('continueBtn');
const toggleRegisterBtn = document.getElementById('toggleRegisterBtn');
const authFeedback = document.getElementById('authFeedback');

let isRegisterMode = false;
window.signupOtpCode = null;

// Clic sur le bouton "S'inscrire"
toggleRegisterBtn.addEventListener('click', () => {
    isRegisterMode = !isRegisterMode;
    authFeedback.textContent = '';
    window.signupOtpCode = null;
    document.getElementById('registerOtpBox').classList.add('hidden');

    if (isRegisterMode) {
        authTitle.textContent = 'Créer un compte sur Global Service Digital';
        registerExtraFields.classList.remove('hidden');
        registerConfirmFields.classList.remove('hidden');

        lastNameInput.required = true;
        firstNameInput.required = true;
        phoneInput.required = true;
        cityInput.required = true;
        confirmPasswordInput.required = true;
        acceptTermsInput.required = true;

        emailLabel.innerHTML = 'Adresse e-mail <span class="required-star">*</span>';
        emailInput.type = 'email';
        emailInput.placeholder = 'Ex: mamadou@email.com';

        continueBtn.textContent = 'Valider mon inscription';
        toggleRegisterBtn.textContent = 'Déjà inscrit ? Se connecter';
    } else {
        authTitle.textContent = 'Connectez-vous à votre compte Global Service Digital';
        registerExtraFields.classList.add('hidden');
        registerConfirmFields.classList.add('hidden');

        lastNameInput.required = false;
        firstNameInput.required = false;
        phoneInput.required = false;
        cityInput.required = false;
        confirmPasswordInput.required = false;
        acceptTermsInput.required = false;
        const otpEl = document.getElementById('registerOtpInput');
        if (otpEl) otpEl.required = false;

        emailLabel.innerHTML = 'E-mail ou téléphone <span class="required-star">*</span>';
        emailInput.type = 'text';
        emailInput.placeholder = 'Ex: nom@email.com ou 622 00 00 00';

        continueBtn.textContent = 'Continuer';
        toggleRegisterBtn.textContent = "S'inscrire";
    }
});

// Envoi du formulaire (Connexion ou Inscription avec confirmation SMS)
authForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();

    if (password.length < 4) {
        authFeedback.className = 'auth-feedback error';
        authFeedback.textContent = 'Le mot de passe doit contenir au moins 4 caractères.';
        return;
    }

    if (isRegisterMode) {
        const confirmPassword = confirmPasswordInput.value.trim();
        if (password !== confirmPassword) {
            authFeedback.className = 'auth-feedback error';
            authFeedback.textContent = 'Les deux mots de passe ne correspondent pas !';
            return;
        }
      const isPro = document.getElementById('regPro') ? document.getElementById('regPro').checked : false;
      const companyName = document.getElementById('regCompanyName') ? document.getElementById('regCompanyName').value.trim() : '';
      const sector = document.getElementById('regSector') ? document.getElementById('regSector').value : '';

      if (isPro && !companyName) {
        authFeedback.className = 'auth-feedback error';
        authFeedback.textContent = "Veuillez indiquer le nom de votre entreprise ou boutique.";
        return;
      }
      const termsBox = document.getElementById('acceptTerms');
      if (termsBox && !termsBox.checked) {
        authFeedback.className = 'auth-feedback error';
        authFeedback.textContent = "Veuillez accepter les conditions d'utilisation de Global Service Digital.";
        return;
      }

        const phone = phoneInput.value.trim();
        const otpBox = document.getElementById('registerOtpBox');
        const otpInput = document.getElementById('registerOtpInput');

        // Étape 1 : Envoi du code SMS sur le numéro de téléphone
        if (!window.signupOtpCode) {
            window.signupOtpCode = Math.floor(100000 + Math.random() * 900000).toString();
            otpBox.classList.remove('hidden');
            otpInput.required = true;
            document.getElementById('registerOtpText').innerHTML =
                `Code envoyé par SMS au <strong>${phone}</strong>.<br>` +
                `<span style="color:#009444;">(Mode test : code <strong>${window.signupOtpCode}</strong>)</span>`;
            continueBtn.textContent = 'Confirmer le code SMS';
            authFeedback.textContent = '';
            return;
        }

        // Étape 2 : Vérification du code SMS saisi
        if (otpInput.value.trim() !== window.signupOtpCode) {
            authFeedback.className = 'auth-feedback error';
            authFeedback.textContent = 'Code SMS incorrect ! Vérifiez le numéro saisi.';
            return;
        }

        // Étape 3 : Création définitive du compte (numéro gardé privé)
        const lastName = lastNameInput.value.trim();
        const firstName = firstNameInput.value.trim();
        const city = cityInput.value;
        const rccmVal = document.getElementById('regRccm') ? document.getElementById('regRccm').value.trim() : '';
        const proAddressVal = document.getElementById('regProAddress') ? document.getElementById('regProAddress').value.trim() : '';

        const userData = {
          publicName: isPro ? companyName : `${firstName} ${lastName.charAt(0).toUpperCase()}.`,
          firstName,
          lastName,
          privatePhone: phone,
          city,
          email,
          password,
          isPro: isPro,
          companyName: isPro ? companyName : '',
          rccm: isPro ? rccmVal : '',
          sector: isPro ? sector : '',
          proAddress: isPro ? proAddressVal : ''
        };

        const normalizePhone = (val) => String(val || '').replace(/[\s\-\(\)]/g, '').replace(/^(\+224|00224)/, '');

        // Sauvegarde dans la liste globale de tous les comptes créés (gsd_users)
        let allUsers = JSON.parse(localStorage.getItem('gsd_users')) || [];
        const existingIndex = allUsers.findIndex(u =>
          (email && u.email && u.email.toLowerCase() === email.toLowerCase()) ||
          (phone && u.privatePhone && normalizePhone(u.privatePhone) === normalizePhone(phone))
        );

        if (existingIndex !== -1) {
          allUsers[existingIndex] = userData;
        } else {
          allUsers.push(userData);
        }
        localStorage.setItem('gsd_users', JSON.stringify(allUsers));

        localStorage.setItem('gsd_user', JSON.stringify(userData));
        window.signupOtpCode = null;

        authFeedback.className = 'auth-feedback success';
        authFeedback.textContent = `Numéro vérifié ! Bienvenue ${firstName}...`;
        setTimeout(() => {
          window.location.href = '../index.html';
        }, 1200);
          } else {
            const normalizePhone = (val) => String(val || '').replace(/[\s\-\(\)]/g, '').replace(/^(\+224|00224)/, '');
        
            const list1 = JSON.parse(localStorage.getItem('gsd_users')) || [];
            const list2 = JSON.parse(localStorage.getItem('gsd_users_db')) || [];
            const fallbackUser = JSON.parse(localStorage.getItem('gsd_user') || 'null');
            const allUsers = [...list1];
        
            [...list2, ...(fallbackUser ? [fallbackUser] : [])].forEach(u2 => {
              if (u2 && u2.email && !allUsers.some(u1 => u1.email && u1.email.toLowerCase() === u2.email.toLowerCase())) {
                allUsers.push(u2);
              }
            });
        
            const cleanEmail = email.trim().toLowerCase();
            const cleanPhone = normalizePhone(email);
        
            const matchedUser = allUsers.find(u => {
              const emailMatch = u.email && u.email.trim().toLowerCase() === cleanEmail;
              const phoneMatch = cleanPhone.length >= 6 && u.privatePhone && normalizePhone(u.privatePhone) === cleanPhone;
              const passMatch = (u.password && u.password === password) || (u.rawPassword && u.rawPassword === password);
              return (emailMatch || phoneMatch) && passMatch;
            });

        if (matchedUser) {
          localStorage.setItem('gsd_user', JSON.stringify(matchedUser));
          authFeedback.className = 'auth-feedback success';
          authFeedback.textContent = `Connexion réussie ! Bon retour ${matchedUser.firstName || matchedUser.publicName}...`;
          setTimeout(() => {
            window.location.href = '../index.html';
          }, 1000);
        } else {
          authFeedback.className = 'auth-feedback error';
          authFeedback.textContent = 'E-mail, téléphone ou mot de passe incorrect. Cliquez sur "S\'inscrire" !';
        }
      }

});

// Boutons sociaux
document.getElementById('btnGoogle').addEventListener('click', () => {
    const userData = { publicName: 'Utilisateur G.', firstName: 'Utilisateur', email: 'google@gsd.gn', password: '' };
    localStorage.setItem('gsd_user', JSON.stringify(userData));
    window.location.href = '../index.html';
});

document.getElementById('btnApple').addEventListener('click', () => {
    const userData = { publicName: 'Utilisateur A.', firstName: 'Utilisateur', email: 'apple@gsd.gn', password: '' };
    localStorage.setItem('gsd_user', JSON.stringify(userData));
    window.location.href = '../index.html';
});
// 1. Boutons œil visuel sur les mots de passe
const eyeClosedSvg = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>';
const eyeOpenSvg = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>';

document.querySelectorAll('.toggle-eye-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const input = document.getElementById(btn.dataset.target);
        if (!input) return;
        const isHidden = input.type === 'password';
        input.type = isHidden ? 'text' : 'password';
        btn.innerHTML = isHidden ? eyeOpenSvg : eyeClosedSvg;
    });
});

// 2. Modale Mot de passe oublié + Envoi code e-mail
const forgotOverlay = document.getElementById('forgotPwdOverlay');
let currentResetCode = '';
let currentResetEmail = '';

const openForgotLink = document.getElementById('openForgotModalLink');
if (openForgotLink && forgotOverlay) {
    openForgotLink.addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('forgotStep1').style.display = 'block';
        document.getElementById('forgotStep2').style.display = 'none';
        forgotOverlay.style.display = 'flex';
    });

    document.getElementById('btnCloseForgotModal').addEventListener('click', () => {
        forgotOverlay.style.display = 'none';
    });

    document.getElementById('btnSendForgotCode').addEventListener('click', () => {
        const email = document.getElementById('forgotEmailInput').value.trim().toLowerCase();
        const db = JSON.parse(localStorage.getItem('gsd_users')) || [];
        const userFound = db.find(u => u.email && u.email.toLowerCase() === email);

        if (!email) {
            alert('Veuillez saisir votre adresse e-mail.');
            return;
        }
        currentResetEmail = email;
        currentResetCode = String(Math.floor(100000 + Math.random() * 900000));
        document.getElementById('forgotStep1').style.display = 'none';
        document.getElementById('forgotStep2').style.display = 'block';
        document.getElementById('forgotCodeBanner').textContent =
            userFound
                ? `📩 E-mail envoyé à ${email} ! Code de vérification : ${currentResetCode}`
                : `📩 E-mail envoyé à ${email} ! Code de vérification : ${currentResetCode}`;
    });

    document.getElementById('btnSaveForgotPwd').addEventListener('click', () => {
        const code = document.getElementById('forgotCodeInput').value.trim();
        const newPwd = document.getElementById('forgotNewPwdInput').value;

        if (code !== currentResetCode) {
            alert('Code incorrect. Vérifiez le code affiché.');
            return;
        }
        if (newPwd.length < 4) {
            alert('Entrez un nouveau mot de passe d\'au moins 4 caractères.');
            return;
        }

        const db = JSON.parse(localStorage.getItem('gsd_users')) || [];
        const idx = db.findIndex(u => u.email && u.email.trim().toLowerCase() === currentResetEmail);
        if (idx !== -1) {
          db[idx].password = newPwd;
          localStorage.setItem('gsd_users', JSON.stringify(db));
        }

        alert('✅ Nouveau mot de passe enregistré ! Vous pouvez vous connecter.');
        forgotOverlay.style.display = 'none';
    });
}
// Masquer automatiquement "Mot de passe oublié ?" quand on est sur le formulaire d'inscription
const regBlock = document.getElementById('registerConfirmFields');
const forgotLink = document.getElementById('openForgotModalLink');
if (regBlock && forgotLink) {
    const syncForgotVisibility = () => {
        const isRegisterMode = !regBlock.classList.contains('hidden');
        forgotLink.parentElement.style.display = isRegisterMode ? 'none' : 'block';
    };
    syncForgotVisibility();
    new MutationObserver(syncForgotVisibility).observe(regBlock, { attributes: true, attributeFilter: ['class'] });
}
// Affichage dynamique des champs Professionnel sur la page d'inscription
function updateProRegistrationFields() {
  const radioPro = document.getElementById('regPro');
  const box = document.getElementById('regProFields');
  if (!box || !radioPro) return;
  box.style.display = radioPro.checked ? 'block' : 'none';
}

window.toggleRegProFields = updateProRegistrationFields;

document.addEventListener('change', function (e) {
  if (e.target && e.target.name === 'regAccountType') {
    updateProRegistrationFields();
  }
});

// Vérifie aussi l'état initial au chargement de la page
updateProRegistrationFields();
window.ouvrirModaleCGU = function (e) {
  if (e) e.preventDefault();
  const modal = document.getElementById('cguModal');
  if (modal) modal.style.display = 'flex';
};

window.fermerModaleCGU = function () {
  const modal = document.getElementById('cguModal');
  if (modal) modal.style.display = 'none';
};

window.accepterEtFermerCGU = function () {
  const checkbox = document.getElementById('acceptTerms');
  if (checkbox) checkbox.checked = true;
  fermerModaleCGU();
};


