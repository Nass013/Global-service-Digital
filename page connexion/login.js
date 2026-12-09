const tabLogin = document.getElementById('tabLogin');
const tabRegister = document.getElementById('tabRegister');
const authTitle = document.getElementById('authTitle');
const authSubtitle = document.getElementById('authSubtitle');
const nameGroup = document.getElementById('nameGroup');
const fullNameInput = document.getElementById('fullName');
const submitBtn = document.getElementById('submitBtn');
const forgotLink = document.getElementById('forgotLink');
const authForm = document.getElementById('authForm');
const authMessage = document.getElementById('authMessage');
const togglePassword = document.getElementById('togglePassword');
const passwordInput = document.getElementById('password');

let isRegisterMode = false;

// Basculer vers "Se connecter"
tabLogin.addEventListener('click', () => {
    isRegisterMode = false;
    tabLogin.classList.add('active');
    tabRegister.classList.remove('active');
    authTitle.textContent = 'Bonjour !';
    authSubtitle.textContent = 'Connectez-vous pour gérer vos annonces en Guinée.';
    nameGroup.classList.add('hidden');
    fullNameInput.required = false;
    forgotLink.style.display = 'inline';
    submitBtn.textContent = 'Se connecter';
    authMessage.textContent = '';
});

// Basculer vers "Créer un compte"
tabRegister.addEventListener('click', () => {
    isRegisterMode = true;
    tabRegister.classList.add('active');
    tabLogin.classList.remove('active');
    authTitle.textContent = 'Bienvenue !';
    authSubtitle.textContent = 'Créez votre compte gratuit sur Global Service Digital.';
    nameGroup.classList.remove('hidden');
    fullNameInput.required = true;
    forgotLink.style.display = 'none';
    submitBtn.textContent = 'Créer mon compte';
    authMessage.textContent = '';
});

// Afficher / Masquer le mot de passe
togglePassword.addEventListener('click', () => {
    const type = passwordInput.type === 'password' ? 'text' : 'password';
    passwordInput.type = type;
});

// Validation du formulaire
authForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const identifier = document.getElementById('identifier').value.trim();
    const password = passwordInput.value.trim();

    if (password.length < 4) {
        authMessage.className = 'auth-message error';
        authMessage.textContent = 'Le mot de passe doit contenir au moins 4 caractères.';
        return;
    }

    if (isRegisterMode) {
        const fullName = fullNameInput.value.trim();
        const userData = { fullName, identifier, password };
        localStorage.setItem('gsd_user', JSON.stringify(userData));

        authMessage.className = 'auth-message success';
        authMessage.textContent = `Compte créé avec succès ! Bienvenue ${fullName}...`;

        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1200);
    } else {
        const savedUser = JSON.parse(localStorage.getItem('gsd_user'));

        if (savedUser && savedUser.identifier === identifier && savedUser.password === password) {
            authMessage.className = 'auth-message success';
            authMessage.textContent = `Connexion réussie ! Bon retour ${savedUser.fullName}...`;
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        } else {
            authMessage.className = 'auth-message error';
            authMessage.textContent = 'Identifiant ou mot de passe incorrect. Créez un compte si vous êtes nouveau !';
        }
    }
});

