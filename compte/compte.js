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

// 1. Remplir Profil, Photo & Bio
function renderProfileData() {
    const first = user.firstName || 'Membre';
    const last = user.lastName || '';
    const pseudo = last ? `${first}_${last.charAt(0).toUpperCase()}` : first;
    const bigAvatar = document.getElementById('bigAvatar');

    if (user.avatarUrl) {
        bigAvatar.innerHTML = `<img src="${user.avatarUrl}" alt="Photo de profil">`;
    } else {
        bigAvatar.textContent = first.charAt(0).toUpperCase();
    }

    document.getElementById('profilePublicName').textContent = pseudo;
    document.getElementById('profileCityText').textContent = `📍 ${user.city || 'Guinée'} · 🔒 Numéro masqué au public`;
    document.getElementById('profileBioPreview').textContent = user.bio ? `"${user.bio}"` : '';
    document.getElementById('profBio').value = user.bio || '';
}
renderProfileData();

// Upload de la photo de profil
const btnChangePhoto = document.getElementById('btnChangePhoto');
const avatarFileInput = document.getElementById('avatarFileInput');

btnChangePhoto.addEventListener('click', () => avatarFileInput.click());

avatarFileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
        user.avatarUrl = event.target.result;
        localStorage.setItem('gsd_user', JSON.stringify(user));
        renderProfileData();
    };
    reader.readAsDataURL(file);
});

// Enregistrer uniquement la Bio dans Profil
document.getElementById('editProfilForm').addEventListener('submit', (e) => {
    e.preventDefault();
    user.bio = document.getElementById('profBio').value.trim();
    localStorage.setItem('gsd_user', JSON.stringify(user));
    renderProfileData();
    document.getElementById('profilFeedback').textContent = 'Bio mise à jour avec succès !';
});


// 2. Porte-monnaie GNF (Rechargement, Retrait avec SMS, et lien vers Transactions)
function renderWallet() {
    document.getElementById('walletBalanceDisplay').textContent = `${Number(user.balance).toLocaleString('fr-FR')} GNF`;
}
renderWallet();

const depositBox = document.getElementById('depositBox');
const withdrawBox = document.getElementById('withdrawBox');

// Bouton + Recharger
document.getElementById('btnDeposit').addEventListener('click', () => {
    withdrawBox.classList.add('hidden');
    depositBox.classList.toggle('hidden');
});

// Bouton Retirer vers Mobile Money
document.getElementById('btnWithdraw').addEventListener('click', () => {
    depositBox.classList.add('hidden');
    withdrawBox.classList.toggle('hidden');
    if (user.privatePhone) {
        document.getElementById('withdrawPhone').value = user.privatePhone;
    }
});

// Bouton rapide "Faire une transaction" -> ouvre l'onglet Transactions
document.getElementById('btnGoToTx').addEventListener('click', () => {
    activateTab('transactions');
});

// Traitement du rechargement
document.getElementById('depositForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const amount = Number(document.getElementById('depositAmount').value);
    const op = document.getElementById('operatorSelect').value;
    user.balance += amount;
    user.transactions.unshift({
        ref: 'GSD-' + Math.floor(10000 + Math.random() * 90000),
        type: 'Rechargement',
        detail: op,
        amount: `+${amount.toLocaleString('fr-FR')} GNF`,
        date: new Date().toLocaleDateString('fr-FR')
    });
    localStorage.setItem('gsd_user', JSON.stringify(user));
    renderWallet();
    renderTransactions();
    depositBox.classList.add('hidden');
    document.getElementById('depositAmount').value = '';
});

// Traitement du retrait avec vérification SMS OTP
let pendingWithdraw = null;
let withdrawOtpCode = null;

document.getElementById('withdrawForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const operator = document.getElementById('withdrawOperator').value;
    const phone = document.getElementById('withdrawPhone').value.trim();
    const amount = Number(document.getElementById('withdrawAmount').value);
    const fb = document.getElementById('withdrawFeedback');
    fb.textContent = '';

    if (amount > user.balance) {
        alert(`Solde insuffisant (${user.balance.toLocaleString('fr-FR')} GNF disponibles).`);
        return;
    }

    pendingWithdraw = { operator, phone, amount };
    withdrawOtpCode = Math.floor(100000 + Math.random() * 900000).toString();

    document.getElementById('withdrawOtpInfo').innerHTML =
        `Retrait de <strong>${amount.toLocaleString('fr-FR')} GNF</strong> vers <strong>${operator} (${phone})</strong>.<br>` +
        `Entrez le code SMS envoyé au <strong>${user.privatePhone || phone}</strong> <span style="color:#009444;">(Code test : <strong>${withdrawOtpCode}</strong>)</span>`;

    document.getElementById('withdrawOtpError').textContent = '';
    document.getElementById('withdrawOtpInput').value = '';
    document.getElementById('withdrawOtpBox').style.display = 'block';
});

document.getElementById('btnConfirmWithdrawOtp').addEventListener('click', () => {
    const code = document.getElementById('withdrawOtpInput').value.trim();
    if (code !== withdrawOtpCode) {
        document.getElementById('withdrawOtpError').textContent = 'Code SMS incorrect.';
        return;
    }

    user.balance -= pendingWithdraw.amount;
    const refNum = 'RET-' + Math.floor(10000 + Math.random() * 90000);

    user.transactions.unshift({
        ref: refNum,
        type: `Retrait ${pendingWithdraw.operator}`,
        detail: `Vers ${pendingWithdraw.phone}`,
        amount: `-${pendingWithdraw.amount.toLocaleString('fr-FR')} GNF`,
        date: new Date().toLocaleDateString('fr-FR')
    });

    localStorage.setItem('gsd_user', JSON.stringify(user));
    renderWallet();
    renderTransactions();

    document.getElementById('withdrawOtpBox').style.display = 'none';
    document.getElementById('withdrawFeedback').textContent = `✔️ Retrait de ${pendingWithdraw.amount.toLocaleString('fr-FR')} GNF effectué vers ${pendingWithdraw.operator} !`;
    document.getElementById('withdrawForm').reset();
});

// 3. Mes Annonces (avec simulation d'achat par un client qui crédite le porte-monnaie)
function renderMyAds() {
    const list = document.getElementById('myAdsList');
    list.innerHTML = '';
    user.myAds.forEach((ad, index) => {
        const div = document.createElement('div');
        div.className = 'ad-row-item';
        div.innerHTML = `
            <div>
                <strong>${ad.title}</strong>
                <div style="font-size:0.84rem; color:#4a4a4a;">${ad.category} · ${ad.city}</div>
            </div>
            <div style="text-align:right; display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
                <strong style="color:#009444;">${Number(ad.price).toLocaleString('fr-FR')} GNF</strong>
                <button type="button" class="btn-change-photo" onclick="simulateSale(${index})">💰 Simuler vente</button>
            </div>
        `;
        list.appendChild(div);
    });
}
renderMyAds();

// Quand un acheteur achète l'article -> l'argent arrive dans le porte-monnaie !
window.simulateSale = function(index) {
    const soldAd = user.myAds[index];
    if (!soldAd) return;

    user.balance += Number(soldAd.price);
    user.transactions.unshift({
        ref: 'VNT-' + Math.floor(10000 + Math.random() * 90000),
        type: `Vente : ${soldAd.title}`,
        detail: 'Acheté par un membre vérifié',
        amount: `+${Number(soldAd.price).toLocaleString('fr-FR')} GNF`,
        date: new Date().toLocaleDateString('fr-FR')
    });

    user.myAds.splice(index, 1);
    localStorage.setItem('gsd_user', JSON.stringify(user));
    renderWallet();
    renderTransactions();
    renderMyAds();
    alert(`🎉 Félicitations ! Votre article "${soldAd.title}" a été acheté. ${Number(soldAd.price).toLocaleString('fr-FR')} GNF ont été ajoutés à votre porte-monnaie !`);
};


// 4. Transactions sécurisées (GNF) avec confirmation SMS
let pendingTx = null;
let txOtpCode = null;

function renderTransactions() {
    const list = document.getElementById('txHistoryList');
    if (!user.transactions || user.transactions.length === 0) {
        list.innerHTML = '<p style="color:#666; font-size:0.9rem;">Aucune transaction effectuée pour le moment.</p>';
        return;
    }
    list.innerHTML = user.transactions.map(tx => `
        <div class="tx-row-item">
            <div>
                <strong>${tx.type}</strong> · ${tx.detail}
                <br><small style="color:#666;">Réf: ${tx.ref || 'GSD-TX'} · ${tx.date}</small>
            </div>
            <div style="text-align:right;">
                <strong style="color:${tx.amount.startsWith('+') ? '#009444' : '#d93025'};">${tx.amount}</strong>
                <br><span style="font-size:0.75rem; color:#009444; font-weight:700;">✔ Confirmé</span>
            </div>
        </div>
    `).join('');
}
renderTransactions();

// Étape 1 : Vérifier le solde et envoyer le code SMS
document.getElementById('transactionForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const recipient = document.getElementById('txRecipient').value.trim();
    const amount = Number(document.getElementById('txAmount').value);
    const reason = document.getElementById('txReason').value.trim();
    const fb = document.getElementById('txFeedback');

    fb.textContent = '';

    if (amount > (user.balance || 0)) {
        fb.className = 'auth-feedback error';
        fb.style.color = '#d93025';
        fb.style.fontWeight = '700';
        fb.textContent = `Solde insuffisant (${Number(user.balance || 0).toLocaleString('fr-FR')} GNF disponibles). Rechargez votre porte-monnaie d'abord !`;
        return;
    }

    pendingTx = { recipient, amount, reason };
    txOtpCode = Math.floor(100000 + Math.random() * 900000).toString();

    const phoneTarget = user.privatePhone || 'votre numéro enregistré';
    document.getElementById('txOtpInfo').innerHTML =
        `Vous allez envoyer <strong>${amount.toLocaleString('fr-FR')} GNF</strong> à <strong>${recipient}</strong>.<br>` +
        `Entrez le code SMS envoyé au <strong>${phoneTarget}</strong> <span style="color:#009444;">(Code test : <strong>${txOtpCode}</strong>)</span>`;

    document.getElementById('txOtpError').textContent = '';
    document.getElementById('txOtpInput').value = '';
    document.getElementById('txOtpBox').style.display = 'block';
});

// Étape 2 : Confirmer le code SMS et exécuter le transfert
document.getElementById('btnConfirmTxOtp').addEventListener('click', () => {
    const code = document.getElementById('txOtpInput').value.trim();
    const errEl = document.getElementById('txOtpError');

    if (code !== txOtpCode) {
        errEl.textContent = 'Code SMS incorrect. Vérifiez votre message.';
        return;
    }

    user.balance -= pendingTx.amount;
    const refNumber = 'GSD-' + Math.floor(10000 + Math.random() * 90000);

    user.transactions.unshift({
        ref: refNumber,
        type: `Paiement envoyé à ${pendingTx.recipient}`,
        detail: pendingTx.reason,
        amount: `-${pendingTx.amount.toLocaleString('fr-FR')} GNF`,
        date: new Date().toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })
    });

    localStorage.setItem('gsd_user', JSON.stringify(user));
    renderWallet();
    renderTransactions();

    document.getElementById('txOtpBox').style.display = 'none';
    const fb = document.getElementById('txFeedback');
    fb.className = 'auth-feedback success';
    fb.style.color = '#009444';
    fb.style.fontWeight = '700';
    fb.textContent = `✔️ Transaction (${refNumber}) de ${pendingTx.amount.toLocaleString('fr-FR')} GNF envoyée à ${pendingTx.recipient} !`;

    document.getElementById('transactionForm').reset();
    pendingTx = null;
    txOtpCode = null;
});


// 6. Mes informations personnelles (voir et modifier Nom, Prénom, Email, Ville)
function renderPersonalInfos() {
    document.getElementById('infoFirstName').value = user.firstName || '';
    document.getElementById('infoLastName').value = user.lastName || '';
    document.getElementById('infoEmail').value = user.email || user.identifier || '';
    if (user.city) {
        document.getElementById('infoCity').value = user.city;
    }
    const maskedPhone = user.privatePhone
        ? user.privatePhone.slice(0, 6) + ' •• •• •• (Masqué aux autres)'
        : 'Non renseigné';
    document.getElementById('privatePhoneDisplay').textContent = maskedPhone;
}
renderPersonalInfos();

let generatedOtp = null;
let pendingUserUpdate = null;

document.getElementById('personalInfosForm').addEventListener('submit', (e) => {
    e.preventDefault();

    // Sauvegarde temporaire des nouvelles infos en attendant le code OTP
    pendingUserUpdate = {
        firstName: document.getElementById('infoFirstName').value.trim(),
        lastName: document.getElementById('infoLastName').value.trim(),
        email: document.getElementById('infoEmail').value.trim(),
        city: document.getElementById('infoCity').value
    };

    // Vérifie qu'un numéro de téléphone est bien associé au compte
    if (!user.privatePhone) {
        alert("Aucun numéro de téléphone n'est enregistré sur ce compte pour recevoir le SMS.");
        return;
    }

    // Génération d'un code à 6 chiffres envoyé uniquement par SMS
    generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();

    document.getElementById('otpSentInfo').innerHTML =
        `Un code SMS de confirmation a été envoyé au numéro <strong>${user.privatePhone}</strong>.<br>` +
        `<span style="color:#009444; font-size:0.8rem;">(Mode test : votre code SMS est <strong>${generatedOtp}</strong>)</span>`;



    document.getElementById('otpErrorMsg').textContent = '';
    document.getElementById('otpCodeInput').value = '';
    document.getElementById('otpVerifyBox').style.display = 'block';
});

// Vérification du code OTP saisi
document.getElementById('btnConfirmOtp').addEventListener('click', () => {
    const enteredCode = document.getElementById('otpCodeInput').value.trim();
    const errorEl = document.getElementById('otpErrorMsg');

    if (enteredCode !== generatedOtp) {
        errorEl.textContent = 'Code incorrect. Vérifiez le message reçu et réessayez.';
        return;
    }

    // Code valide -> On applique définitivement la mise à jour
    user.firstName = pendingUserUpdate.firstName;
    user.lastName = pendingUserUpdate.lastName;
    user.email = pendingUserUpdate.email;
    user.city = pendingUserUpdate.city;

    localStorage.setItem('gsd_user', JSON.stringify(user));
    renderProfileData();
    renderPersonalInfos();

    document.getElementById('otpVerifyBox').style.display = 'none';
    document.getElementById('infosFeedback').textContent = '✔️ Identité confirmée ! Vos informations ont été mises à jour.';
});


// Déconnexion
document.getElementById('btnLogoutTab').addEventListener('click', () => {
    localStorage.removeItem('gsd_user');
    window.location.href = '../index.html';
});


