const authForm = document.getElementById('authForm');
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

        const userData = {
            publicName: `${firstName} ${lastName.charAt(0).toUpperCase()}.`,
            firstName,
            lastName,
            privatePhone: phone,
            city,
            email,
            password
        };

        localStorage.setItem('gsd_user', JSON.stringify(userData));
        window.signupOtpCode = null;

        authFeedback.className = 'auth-feedback success';
        authFeedback.textContent = `Numéro vérifié ! Bienvenue ${firstName}...`;
        setTimeout(() => {
            window.location.href = '../index.html';
        }, 1200);
    } else {
        const savedUser = JSON.parse(localStorage.getItem('gsd_user'));
        if (
            savedUser &&
            (savedUser.email === email || savedUser.privatePhone === email) &&
            savedUser.password === password
        ) {
            authFeedback.className = 'auth-feedback success';
            authFeedback.textContent = `Connexion réussie ! Bon retour ${savedUser.firstName || savedUser.publicName}...`;
            setTimeout(() => {
                window.location.href = '../index.html';
            }, 1000);
        } else {
            authFeedback.className = 'auth-feedback error';
            authFeedback.textContent = 'Identifiant ou mot de passe incorrect. Cliquez sur "S\'inscrire" !';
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
document.querySelectorAll('.toggle-eye-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const input = document.getElementById(btn.dataset.target);
        if (input) input.type = input.type === 'password' ? 'text' : 'password';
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
        const db = JSON.parse(localStorage.getItem('gsd_users_db')) || [];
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

        const db = JSON.parse(localStorage.getItem('gsd_users_db')) || [];
        const idx = db.findIndex(u => u.email && u.email.toLowerCase() === currentResetEmail);
        if (idx !== -1) {
            db[idx].password = newPwd;
            localStorage.setItem('gsd_users_db', JSON.stringify(db));
        }

        alert('✅ Nouveau mot de passe enregistré ! Vous pouvez vous connecter.');
        forgotOverlay.style.display = 'none';
    });
}
