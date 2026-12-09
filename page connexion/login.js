const authForm = document.getElementById('authForm');
const authTitle = document.getElementById('authTitle');
const nameBlock = document.getElementById('nameBlock');
const fullNameInput = document.getElementById('fullName');
const identifierInput = document.getElementById('identifier');
const passwordInput = document.getElementById('password');
const confirmPasswordBlock = document.getElementById('confirmPasswordBlock');
const confirmPasswordInput = document.getElementById('confirmPassword');
const submitBtn = document.getElementById('submitBtn');
const authFeedback = document.getElementById('authFeedback');
const switchText = document.getElementById('switchText');

let isRegisterMode = false;

// Basculer entre Connexion et Inscription
function toggleAuthMode(e) {
    if (e) e.preventDefault();
    isRegisterMode = !isRegisterMode;
    authFeedback.textContent = '';

    if (isRegisterMode) {
        // Mode Inscription : affiche Nom complet + Confirmation mot de passe
        authTitle.textContent = 'Créez votre compte Global Service Digital';
        nameBlock.classList.remove('hidden');
        fullNameInput.required = true;
        confirmPasswordBlock.classList.remove('hidden');
        confirmPasswordInput.required = true;
        submitBtn.textContent = "S'inscrire";
        switchText.innerHTML = 'Déjà un compte ? <a href="#" id="switchAuthLink">Se connecter</a>';
    } else {
        // Mode Connexion : cache Nom complet + Confirmation mot de passe
        authTitle.textContent = 'Connectez-vous à votre compte Global Service Digital';
        nameBlock.classList.add('hidden');
        fullNameInput.required = false;
        confirmPasswordBlock.classList.add('hidden');
        confirmPasswordInput.required = false;
        confirmPasswordInput.value = '';
        submitBtn.textContent = 'Se connecter';
        switchText.innerHTML = 'Pas encore de compte ? <a href="#" id="switchAuthLink">S\'inscrire</a>';
    }

    document.getElementById('switchAuthLink').addEventListener('click', toggleAuthMode);
}

document.getElementById('switchAuthLink').addEventListener('click', toggleAuthMode);

// Validation du formulaire
authForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const identifier = identifierInput.value.trim();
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

        const fullName = fullNameInput.value.trim();
        const userData = { fullName, identifier, password };
        localStorage.setItem('gsd_user', JSON.stringify(userData));

        authFeedback.className = 'auth-feedback success';
        authFeedback.textContent = `Inscription réussie ! Bienvenue ${fullName}...`;
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    } else {
        const savedUser = JSON.parse(localStorage.getItem('gsd_user'));
        if (savedUser && savedUser.identifier === identifier && savedUser.password === password) {
            authFeedback.className = 'auth-feedback success';
            authFeedback.textContent = `Connexion réussie ! Bon retour ${savedUser.fullName}...`;
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        } else {
            authFeedback.className = 'auth-feedback error';
            authFeedback.textContent = 'Identifiant ou mot de passe incorrect. Cliquez sur "S\'inscrire" en bas !';
        }
    }
});

// Boutons sociaux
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
