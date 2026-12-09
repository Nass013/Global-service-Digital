const authForm = document.getElementById('authForm');
const identifierInput = document.getElementById('identifier');
const step2Fields = document.getElementById('step2Fields');
const nameBlock = document.getElementById('nameBlock');
const fullNameInput = document.getElementById('fullName');
const passwordInput = document.getElementById('password');
const continueBtn = document.getElementById('continueBtn');
const authTitle = document.getElementById('authTitle');
const authFeedback = document.getElementById('authFeedback');

let currentStep = 1;
let isNewUser = false;

authForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const identifier = identifierInput.value.trim();

    if (!identifier) return;

    // ÉTAPE 1 : Vérifier si l'utilisateur existe déjà
    if (currentStep === 1) {
        const savedUser = JSON.parse(localStorage.getItem('gsd_user'));
        step2Fields.classList.remove('hidden');
        passwordInput.required = true;
        currentStep = 2;

        if (savedUser && savedUser.identifier === identifier) {
            // Compte existant -> Mode Connexion
            isNewUser = false;
            authTitle.textContent = `Content de vous revoir, ${savedUser.fullName} !`;
            nameBlock.classList.add('hidden');
            fullNameInput.required = false;
            continueBtn.textContent = 'Se connecter';
        } else {
            // Nouveau compte -> Mode Inscription
            isNewUser = true;
            authTitle.textContent = 'Créez votre compte Global Service Digital';
            nameBlock.classList.remove('hidden');
            fullNameInput.required = true;
            continueBtn.textContent = 'Créer mon compte';
        }
        return;
    }

    // ÉTAPE 2 : Finaliser la connexion ou l'inscription
    const password = passwordInput.value.trim();

    if (password.length < 4) {
        authFeedback.className = 'auth-feedback error';
        authFeedback.textContent = 'Le mot de passe doit contenir au moins 4 caractères.';
        return;
    }

    if (isNewUser) {
        const fullName = fullNameInput.value.trim();
        const userData = { fullName, identifier, password };
        localStorage.setItem('gsd_user', JSON.stringify(userData));

        authFeedback.className = 'auth-feedback success';
        authFeedback.textContent = `Compte créé ! Bienvenue ${fullName}...`;
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    } else {
        const savedUser = JSON.parse(localStorage.getItem('gsd_user'));
        if (savedUser && savedUser.password === password) {
            authFeedback.className = 'auth-feedback success';
            authFeedback.textContent = 'Connexion réussie ! Redirection...';
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        } else {
            authFeedback.className = 'auth-feedback error';
            authFeedback.textContent = 'Mot de passe incorrect.';
        }
    }
});

// Boutons sociaux (simulation rapide)
document.getElementById('btnGoogle').addEventListener('click', () => {
    const userData = { fullName: 'Utilisateur Google', identifier: 'google@gsd.gn', password: '' };
    localStorage.setItem('gsd_user', JSON.stringify(userData));
    window.location.href = 'index.html';
});

document.getElementById('btnApple').addEventListener('click', () => {
    const userData = { fullName: 'Utilisateur Apple', identifier: 'apple@gsd.gn', password: '' };
    localStorage.setItem('gsd_user', JSON.stringify(userData));
    window.location.href = 'index.html';
});
