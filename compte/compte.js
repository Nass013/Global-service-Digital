const user = JSON.parse(localStorage.getItem('gsd_user'));
if (!user) {
    window.location.replace('../page%20connexion/login.html');
}

// Initialisation des valeurs par défaut si absentes
if (typeof user.balance === 'undefined') user.balance = 0;
if (!user.transactions) user.transactions = [];
if (!user.myAds) {
    user.myAds = [
        { id: 1, title: 'Toyota RAV4 2019', price: 145000000, city: 'Conakry', category: 'Véhicules' },
        { id: 2, title: 'iPhone 14 Pro Max 256Go', price: 9200000, city: 'Conakry', category: 'Électronique' }
    ];
}

// Navigation par onglets (et détection de ?tab= dans l'URL)
const tabs = document.querySelectorAll('.side-tab');
const panels = document.querySelectorAll('.tab-panel');

function activateTab(tabName) {
    tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === tabName));
    panels.forEach(p => p.classList.toggle('hidden', p.id !== `tab-${tabName}`));
}

tabs.forEach(tab => {
    tab.addEventListener('click', () => activateTab(tab.dataset.tab));
});

const urlParams = new URLSearchParams(window.location.search);
const initialTab = urlParams.get('tab') || 'profil';
activateTab(initialTab);

// 1. Remplir Profil & Abonnés
function renderProfileData() {
    const first = user.firstName || 'Membre';
    const last = user.lastName || '';
    const pseudo = last ? `${first}_${last.charAt(0).toUpperCase()}` : first;

    document.getElementById('bigAvatar').textContent = first.charAt(0).toUpperCase();
    document.getElementById('profilePublicName').textContent = pseudo;
    document.getElementById('profileCityText').textContent = `📍 ${user.city || 'Guinée'} · 🔒 Numéro masqué au public`;
    document.getElementById('profFirstName').value = first;
    document.getElementById('profLastName').value = last;
    document.getElementById('profBio').value = user.bio || '';
}
renderProfileData();

document.getElementById('editProfilForm').addEventListener('submit', (e) => {
    e.preventDefault();
    user.firstName = document.getElementById('profFirstName').value.trim();
    user.lastName = document.getElementById('profLastName').value.trim();
    user.bio = document.getElementById('profBio').value.trim();
    localStorage.setItem('gsd_user', JSON.stringify(user));
    renderProfileData();
    document.getElementById('profilFeedback').textContent = 'Profil mis à jour avec succès !';
});

// 2. Porte-monnaie GNF
function renderWallet() {
    document.getElementById('walletBalanceDisplay').textContent = `${Number(user.balance).toLocaleString('fr-FR')} GNF`;
}
renderWallet();

document.getElementById('btnDeposit').addEventListener('click', () => {
    document.getElementById('depositBox').classList.toggle('hidden');
});

document.getElementById('depositForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const amount = Number(document.getElementById('depositAmount').value);
    const op = document.getElementById('operatorSelect').value;
    user.balance += amount;
    user.transactions.unshift({
        type: 'Rechargement',
        detail: op,
        amount: `+${amount.toLocaleString('fr-FR')} GNF`,
        date: new Date().toLocaleDateString('fr-FR')
    });
    localStorage.setItem('gsd_user', JSON.stringify(user));
    renderWallet();
    renderTransactions();
    document.getElementById('depositBox').classList.add('hidden');
    document.getElementById('depositAmount').value = '';
});

document.getElementById('btnWithdraw').addEventListener('click', () => {
    if (user.balance <= 0) {
        alert('Votre solde est à 0 GNF.');
    } else {
        alert(`Demande de retrait de ${user.balance.toLocaleString('fr-FR')} GNF envoyée vers votre Mobile Money !`);
    }
});

// 3. Mes Annonces
function renderMyAds() {
    const list = document.getElementById('myAdsList');
    list.innerHTML = '';
    user.myAds.forEach(ad => {
        const div = document.createElement('div');
        div.className = 'ad-row-item';
        div.innerHTML = `
            <div>
                <strong>${ad.title}</strong>
                <div style="font-size:0.84rem; color:#4a4a4a;">${ad.category} · ${ad.city}</div>
            </div>
            <div style="text-align:right;">
                <strong style="color:#009444;">${Number(ad.price).toLocaleString('fr-FR')} GNF</strong>
            </div>
        `;
        list.appendChild(div);
    });
}
renderMyAds();

document.getElementById('btnNewAdQuick').addEventListener('click', () => {
    const title = prompt("Titre de l'annonce :");
    const price = Number(prompt("Prix en GNF :"));
    if (title && price > 0) {
        user.myAds.unshift({ id: Date.now(), title, price, city: user.city || 'Conakry', category: 'Général' });
        localStorage.setItem('gsd_user', JSON.stringify(user));
        renderMyAds();
    }
});

// 4. Transactions
function renderTransactions() {
    const list = document.getElementById('txHistoryList');
    if (user.transactions.length === 0) {
        list.innerHTML = '<p style="color:#666; font-size:0.9rem;">Aucune transaction effectuée pour le moment.</p>';
        return;
    }
    list.innerHTML = user.transactions.map(tx => `
        <div class="tx-row-item">
            <div><strong>${tx.type}</strong> · ${tx.detail}<br><small style="color:#666;">${tx.date}</small></div>
            <strong style="color:#009444;">${tx.amount}</strong>
        </div>
    `).join('');
}
renderTransactions();

document.getElementById('transactionForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const recipient = document.getElementById('txRecipient').value.trim();
    const amount = Number(document.getElementById('txAmount').value);
    const reason = document.getElementById('txReason').value.trim();
    const fb = document.getElementById('txFeedback');

    if (amount > user.balance) {
        fb.className = 'auth-feedback error';
        fb.textContent = 'Solde insuffisant ! Rechargez votre porte-monnaie d\'abord.';
        return;
    }

    user.balance -= amount;
    user.transactions.unshift({
        type: `Envoi à ${recipient}`,
        detail: reason,
        amount: `-${amount.toLocaleString('fr-FR')} GNF`,
        date: new Date().toLocaleDateString('fr-FR')
    });
    localStorage.setItem('gsd_user', JSON.stringify(user));
    renderWallet();
    renderTransactions();
    fb.className = 'auth-feedback success';
    fb.textContent = `Transaction de ${amount.toLocaleString('fr-FR')} GNF envoyée à ${recipient} !`;
    e.target.reset();
});

// 6. Mes informations personnelles (tout ce qui a été mis à l'inscription)
const infosTable = document.getElementById('personalInfosTable');
const maskedPhone = user.privatePhone
    ? user.privatePhone.slice(0, 6) + ' •• •• •• (Masqué aux autres)'
    : 'Non renseigné';

infosTable.innerHTML = `
    <div class="info-line"><span>Nom</span><strong>${user.lastName || '-'}</strong></div>
    <div class="info-line"><span>Prénom</span><strong>${user.firstName || '-'}</strong></div>
    <div class="info-line"><span>Adresse e-mail</span><strong>${user.email || user.identifier || '-'}</strong></div>
    <div class="info-line"><span>Ville / Préfecture</span><strong>${user.city || '-'}</strong></div>
    <div class="info-line"><span>Téléphone (validation)</span><strong style="color:#009444;">${maskedPhone}</strong></div>
`;

// Déconnexion
document.getElementById('btnLogoutTab').addEventListener('click', () => {
    localStorage.removeItem('gsd_user');
    window.location.href = '../index.html';
});


