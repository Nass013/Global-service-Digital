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

// Clic sur le bouton "S'inscrire" (juste sous Continuer)
toggleRegisterBtn.addEventListener('click', () => {
    isRegisterMode = !isRegisterMode;
    authFeedback.textContent = '';

    if (isRegisterMode) {
        // Affichage de tous les champs d'inscription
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
        // Retour au formulaire de connexion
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

// Envoi du formulaire (Connexion ou Inscription)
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

        const lastName = lastNameInput.value.trim();
        const firstName = firstNameInput.value.trim();
        const phone = phoneInput.value.trim();
        const city = cityInput.value;

        // Nom public affiché aux autres (ex: "Mamadou D.") — sans numéro
        const publicName = `${firstName} ${lastName.charAt(0).toUpperCase()}.`;

        const userData = {
            publicName,
            firstName,
            lastName,
            privatePhone: phone, // Strictement privé : validation uniquement
            city,
            email,
            password
        };

        localStorage.setItem('gsd_user', JSON.stringify(userData));

        authFeedback.className = 'auth-feedback success';
        authFeedback.textContent = `Compte créé avec succès ! Bienvenue ${firstName}...`;
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1200);
    } else {
        const savedUser = JSON.parse(localStorage.getItem('gsd_user'));
        if (
            savedUser &&
            (savedUser.email === email || savedUser.phone === email) &&
            savedUser.password === password
        ) {
            authFeedback.className = 'auth-feedback success';
            authFeedback.textContent = `Connexion réussie ! Bon retour ${savedUser.firstName || savedUser.fullName}...`;
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        } else {
            authFeedback.className = 'auth-feedback error';
            authFeedback.textContent = 'Identifiant ou mot de passe incorrect. Cliquez sur "S\'inscrire" !';
        }
    }
});

// Boutons sociaux
document.getElementById('btnGoogle').addEventListener('click', () => {
    const userData = { fullName: 'Utilisateur Google', firstName: 'Utilisateur', email: 'google@gsd.gn', password: '' };
    localStorage.setItem('gsd_user', JSON.stringify(userData));
    window.location.href = 'index.html';
});

document.getElementById('btnApple').addEventListener('click', () => {
    const userData = { fullName: 'Utilisateur Apple', firstName: 'Utilisateur', email: 'apple@gsd.gn', password: '' };
    localStorage.setItem('gsd_user', JSON.stringify(userData));
    window.location.href = 'index.html';
});
