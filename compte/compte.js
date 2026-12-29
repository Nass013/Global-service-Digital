const user = JSON.parse(localStorage.getItem('gsd_user'));
if (!user) {
    window.location.replace('../page%20connexion/login.html');
}

// Initialisation des valeurs par défaut si absentes
if (typeof user.balance === 'undefined') user.balance = 0;
if (!user.transactions) user.transactions = [];
if (!user.myAds) user.myAds = [];

// Navigation par onglets (et détection de ?tab= dans l'URL)
const tabs = document.querySelectorAll('.side-tab');
const panels = document.querySelectorAll('.tab-panel');

function activateTab(tabName) {
    tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === tabName));
    panels.forEach(p => p.classList.toggle('hidden', p.id !== `tab-${tabName}`));
}

tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const targetName = tab.dataset.tab;
        activateTab(targetName);
        const targetPanel = document.getElementById(`tab-${targetName}`);
        if (targetPanel) {
            targetPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});


const urlParams = new URLSearchParams(window.location.search);
const initialTab = urlParams.get('tab') || 'profil';
activateTab(initialTab);

// 1. Remplir Profil, Photo & Bio
function renderProfileData() {
      const first = user.firstName || user.pseudo || user.name || 'Membre';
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
        // Statistiques réelles (0 par défaut pour un nouveau membre)
    const followers = Array.isArray(user.followers) ? user.followers.length : (user.followersCount || 0);
    const following = Array.isArray(user.following) ? user.following.length : (user.followingCount || 0);
    const reviews = Array.isArray(user.reviews) ? user.reviews : [];

    const elFollowers = document.getElementById('followersCount');
    const elFollowing = document.getElementById('followingCount');
    const elReviews = document.getElementById('reviewsCount');

    if (elFollowers) elFollowers.textContent = followers;
    if (elFollowing) elFollowing.textContent = following;
    if (elReviews) {
      elReviews.textContent = reviews.length > 0
        ? `${(reviews.reduce((acc, r) => acc + (Number(r.rating) || 0), 0) / reviews.length).toFixed(1)}/5 (${reviews.length})`
        : '0';
    }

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

// 2. Porte-monnaie GNF (Navigation directe Recharger / Retirer / Transaction)
function renderWallet() {
    document.getElementById('walletBalanceDisplay').textContent = `${Number(user.balance).toLocaleString('fr-FR')} GNF`;
}
renderWallet();

const depositBox = document.getElementById('depositBox');
const withdrawBox = document.getElementById('withdrawBox');
const walletMsg = document.getElementById('walletFeedback');
document.getElementById('btnDeposit')?.addEventListener('click', () => {
  if (withdrawBox) withdrawBox.style.setProperty('display', 'none', 'important');
  if (depositBox) {
    depositBox.style.setProperty('display', 'block', 'important');
    const depPhone = document.getElementById('depositPhone');
    if (depPhone && (user.phone || user.privatePhone)) {
      depPhone.value = user.phone || user.privatePhone;
    }
    depositBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
});

// Clic sur "Retirer vers Orange Money/Mobile Money" -> ouvre uniquement le formulaire Retirer et scrolle dessus
document.getElementById('btnWithdraw').addEventListener('click', () => {
    depositBox.style.display = 'none';
    withdrawBox.style.display = 'block';
    if (user.privatePhone) {
        document.getElementById('withdrawPhone').value = user.privatePhone;
    }
    withdrawBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

// Clic sur "Faire une transaction" -> ouvre l'onglet Transactions et scrolle directement dessus
document.getElementById('btnGoToTx').addEventListener('click', () => {
    activateTab('transactions');
    const txSection = document.getElementById('tab-transactions');
    if (txSection) {
        txSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
});


    // Validation sécurisée du rechargement avec code SMS à 6 chiffres (OM / MTN)
    let pendingDepositOtp = null;
    let pendingDepositData = null;
    let depositOtpExpiresAt = 0;
    let depositResendTimer = null;

    function lancerCompteAReboursRenvoi(secondes = 30) {
      const resendBtn = document.getElementById('btnResendDepositOtp');
      if (!resendBtn) return;
      if (depositResendTimer) clearInterval(depositResendTimer);

      let restant = secondes;
      resendBtn.disabled = true;
      resendBtn.style.opacity = '0.5';
      resendBtn.style.cursor = 'not-allowed';
      resendBtn.style.textDecoration = 'none';
      resendBtn.textContent = `Renvoyer un code dans ${restant}s`;

      depositResendTimer = setInterval(() => {
        restant--;
        if (restant > 0) {
          resendBtn.textContent = `Renvoyer un code dans ${restant}s`;
        } else {
          clearInterval(depositResendTimer);
          depositResendTimer = null;
          resendBtn.disabled = false;
          resendBtn.style.opacity = '1';
          resendBtn.style.cursor = 'pointer';
          resendBtn.style.textDecoration = 'underline';
          resendBtn.textContent = 'Renvoyer un nouveau code';
        }
      }, 1000);
    }

    function genererEtEnvoyerOtpDeposit(phone, op, amount, estRenvoi = false) {
      const code = String(Math.floor(100000 + Math.random() * 900000));
      pendingDepositOtp = code;
      pendingDepositData = { phone, op, amount };
      depositOtpExpiresAt = Date.now() + 5 * 60 * 1000;

      const otpBox = document.getElementById('depositOtpBox');
      const otpInfo = document.getElementById('depositOtpInfo');
      const otpInput = document.getElementById('depositOtpInput');
      const submitBtn = document.getElementById('btnDepositSubmit');

      if (otpBox) otpBox.style.display = 'block';
      if (otpInfo) {
        const badgeRenvoi = estRenvoi
          ? `<span style="display:inline-block; background:#009444; color:#fff; padding:2px 8px; border-radius:6px; font-size:0.75rem; margin-bottom:6px;">✓ Nouveau code envoyé</span><br>`
          : '';
        otpInfo.innerHTML = `${badgeRenvoi}📲 Code de confirmation envoyé par SMS via <strong>${op}</strong> au <strong>${phone}</strong>.<br><span style="font-size:0.82rem; opacity:0.85;">(Code SMS de test : <strong>${code}</strong> · Valide 5 min)</span>`;
      }
      if (otpInput) {
        otpInput.value = '';
        otpInput.required = true;
        otpInput.focus();
      }
      if (submitBtn) submitBtn.textContent = 'Valider le code et créditer';

      lancerCompteAReboursRenvoi(30);
    }

    document.getElementById('btnResendDepositOtp')?.addEventListener('click', () => {
      if (!pendingDepositData) return;
      const currentPhone = (document.getElementById('depositPhone')?.value || pendingDepositData.phone).trim();
      const currentOp = document.getElementById('operatorSelect')?.value || pendingDepositData.op;
      const currentAmount = Number(document.getElementById('depositAmount')?.value) || pendingDepositData.amount;
      genererEtEnvoyerOtpDeposit(currentPhone, currentOp, currentAmount, true);
    });


    document.getElementById('depositForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const amount = Number(document.getElementById('depositAmount').value);
      const op = document.getElementById('operatorSelect').value;
      const phone = (document.getElementById('depositPhone')?.value || '').trim();

      // ÉTAPE 1 : Contrôle opérateur, sécurité, biométrie et envoi du code à 6 chiffres
      if (!pendingDepositOtp) {
        const digits = phone.replace(/[\s\-.\(\)]+/g, '').replace(/^(\+224|00224)/, '');
        if (op.toLowerCase().includes('orange') && !/^6[12]/.test(digits)) {
          alert('⚠️ Ce numéro ne correspond pas à Orange Money Guinée (préfixes 61 ou 62 attendus).');
          return;
        }
        if (op.toLowerCase().includes('mtn') && !/^66/.test(digits)) {
          alert('⚠️ Ce numéro ne correspond pas à MTN Mobile Money Guinée (préfixe 66 attendu).');
          return;
        }

        if (window.gsdValidateTransaction) {
          const check = await window.gsdValidateTransaction({
            type: 'recharge',
            amount,
            phone,
            user
          });
          if (!check.ok) {
            alert('⚠️ ' + check.error);
            return;
          }
        } else if (isNaN(amount) || amount < 5000) {
          alert('⚠️ Le montant minimum de rechargement est de 5 000 GNF.');
          return;
        }

        // Vérification Face ID / Empreinte / Code téléphone avant d'envoyer le SMS
        if (window.gsdVerifyDeviceBiometrics) {
          const phoneOk = await window.gsdVerifyDeviceBiometrics(user);
          if (!phoneOk) {
            alert('❌ Rechargement annulé : validation Face ID / Empreinte requise.');
            return;
          }
        }

        genererEtEnvoyerOtpDeposit(phone, op, amount);
        return;
      }

      // ÉTAPE 2 : Vérification du code SMS à 6 chiffres saisi par l'utilisateur
      if (Date.now() > depositOtpExpiresAt) {
        alert('⌛ Ce code SMS a expiré (5 min dépassées). Cliquez sur « Renvoyer un nouveau code ».');
        return;
      }
      const enteredOtp = (document.getElementById('depositOtpInput')?.value || '').trim();
      if (enteredOtp !== pendingDepositOtp) {
        alert('❌ Code SMS incorrect. Veuillez saisir les 6 chiffres reçus sur ' + pendingDepositData.phone + '.');
        return;
      }


      user.balance += pendingDepositData.amount;
      user.transactions.unshift({
        ref: 'REC-' + Math.floor(10000 + Math.random() * 90000),
        type: 'Rechargement',
        detail: `${pendingDepositData.op} (${pendingDepositData.phone})`,
        amount: `+${pendingDepositData.amount.toLocaleString('fr-FR')} GNF`,
        date: new Date().toLocaleDateString('fr-FR')
      });

      if (window.gsdSaveUserSecure) window.gsdSaveUserSecure(user);
      else localStorage.setItem('gsd_user', JSON.stringify(user));

      renderWallet();
      renderTransactions();

      const montantCredite = pendingDepositData.amount;
      pendingDepositOtp = null;
      pendingDepositData = null;
      if (depositResendTimer) { clearInterval(depositResendTimer); depositResendTimer = null; }
      depositBox.style.display = 'none';
      document.getElementById('depositOtpBox').style.display = 'none';
      document.getElementById('depositOtpInput').required = false;
      document.getElementById('btnDepositSubmit').textContent = 'Recevoir le code SMS (6 chiffres)';
      document.getElementById('depositForm').reset();

      alert(`✅ Rechargement de ${montantCredite.toLocaleString('fr-FR')} GNF effectué avec succès !`);
    });


    // Validation sécurisée du retrait avec code SMS à 6 chiffres (OM / MTN)
    let pendingWithdrawOtp = null;
    let pendingWithdrawData = null;
    let withdrawOtpExpiresAt = 0;
    let withdrawResendTimer = null;

    function lancerCompteAReboursRetrait(secondes = 30) {
      const resendBtn = document.getElementById('btnResendWithdrawOtp');
      if (!resendBtn) return;
      if (withdrawResendTimer) clearInterval(withdrawResendTimer);

      let restant = secondes;
      resendBtn.disabled = true;
      resendBtn.style.opacity = '0.5';
      resendBtn.style.cursor = 'not-allowed';
      resendBtn.style.textDecoration = 'none';
      resendBtn.textContent = `Renvoyer un code dans ${restant}s`;

      withdrawResendTimer = setInterval(() => {
        restant--;
        if (restant > 0) {
          resendBtn.textContent = `Renvoyer un code dans ${restant}s`;
        } else {
          clearInterval(withdrawResendTimer);
          withdrawResendTimer = null;
          resendBtn.disabled = false;
          resendBtn.style.opacity = '1';
          resendBtn.style.cursor = 'pointer';
          resendBtn.style.textDecoration = 'underline';
          resendBtn.textContent = 'Renvoyer un nouveau code';
        }
      }, 1000);
    }

    function genererEtEnvoyerOtpWithdraw(phone, operator, amount, estRenvoi = false, customOtp = null) {
      const code = customOtp || String(Math.floor(100000 + Math.random() * 900000));
      pendingWithdrawOtp = code;
      pendingWithdrawData = { phone, operator, amount };
      withdrawOtpExpiresAt = Date.now() + 5 * 60 * 1000;

      const otpBox = document.getElementById('withdrawOtpBox');
      const otpInfo = document.getElementById('withdrawOtpInfo');
      const otpInput = document.getElementById('withdrawOtpInput');
      const submitBtn = document.getElementById('btnWithdrawSubmit');

      if (otpBox) otpBox.style.display = 'block';
      if (otpInfo) {
        const badgeRenvoi = estRenvoi
          ? `<span style="display:inline-block; background:#009444; color:#fff; padding:2px 8px; border-radius:6px; font-size:0.75rem; margin-bottom:6px;">✓ Nouveau code envoyé</span><br>`
          : '';
        otpInfo.innerHTML = `${badgeRenvoi}📲 Code de retrait envoyé par SMS via <strong>${operator}</strong> au <strong>${phone}</strong>.<br><span style="font-size:0.82rem; opacity:0.85;">(Code SMS de test : <strong>${code}</strong> · Valide 5 min)</span>`;
      }
      if (otpInput) {
        otpInput.value = '';
        otpInput.required = true;
        otpInput.focus();
      }
      if (submitBtn) submitBtn.textContent = 'Valider le code et retirer';

      lancerCompteAReboursRetrait(30);
    }

    document.getElementById('btnResendWithdrawOtp')?.addEventListener('click', () => {
      if (!pendingWithdrawData) return;
      const currentPhone = (document.getElementById('withdrawPhone')?.value || pendingWithdrawData.phone).trim();
      const currentOp = document.getElementById('withdrawOperator')?.value || pendingWithdrawData.operator;
      const currentAmount = Number(document.getElementById('withdrawAmount')?.value) || pendingWithdrawData.amount;
      genererEtEnvoyerOtpWithdraw(currentPhone, currentOp, currentAmount, true);
    });

    document.getElementById('withdrawForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const operator = document.getElementById('withdrawOperator').value;
      const phone = document.getElementById('withdrawPhone').value.trim();
      const amount = Number(document.getElementById('withdrawAmount').value);

      // ÉTAPE 1 : Contrôle opérateur, solde, sécurité, biométrie et envoi du code SMS
      if (!pendingWithdrawOtp) {
        const digits = phone.replace(/[\s\-.\(\)]+/g, '').replace(/^(\+224|00224)/, '');
        if (operator.toLowerCase().includes('orange') && !/^6[12]/.test(digits)) {
          alert('⚠️ Ce numéro ne correspond pas à Orange Money Guinée (préfixes 61 ou 62 attendus).');
          return;
        }
        if (operator.toLowerCase().includes('mtn') && !/^66/.test(digits)) {
          alert('⚠️ Ce numéro ne correspond pas à MTN Mobile Money Guinée (préfixe 66 attendu).');
          return;
        }

        let debugCode = null;
        if (window.gsdValidateTransaction) {
          const check = await window.gsdValidateTransaction({
            type: 'retrait',
            amount,
            phone,
            user
          });
          if (!check.ok) {
            alert('⚠️ ' + check.error);
            return;
          }
          if (check.debugOtp) debugCode = check.debugOtp;
        } else if (amount > user.balance) {
          alert(`Solde insuffisant ! Vous disposez de ${user.balance.toLocaleString('fr-FR')} GNF.`);
          return;
        }

        if (amount > user.balance) {
          alert(`Solde insuffisant ! Vous disposez de ${user.balance.toLocaleString('fr-FR')} GNF.`);
          return;
        }

        if (window.gsdVerifyDeviceBiometrics) {
          const phoneOk = await window.gsdVerifyDeviceBiometrics(user);
          if (!phoneOk) {
            alert('❌ Retrait annulé : validation Face ID / Empreinte requise.');
            return;
          }
        }

        genererEtEnvoyerOtpWithdraw(phone, operator, amount, false, debugCode);
        return;
      }

      // ÉTAPE 2 : Vérification du code SMS à 6 chiffres saisi par l'utilisateur
      if (Date.now() > withdrawOtpExpiresAt) {
        alert('⌛ Ce code SMS a expiré (5 min dépassées). Cliquez sur « Renvoyer un nouveau code ».');
        return;
      }
      const enteredOtp = (document.getElementById('withdrawOtpInput')?.value || '').trim();
      if (enteredOtp !== pendingWithdrawOtp) {
        alert('❌ Code SMS incorrect. Veuillez saisir les 6 chiffres reçus sur ' + pendingWithdrawData.phone + '.');
        return;
      }

      if (pendingWithdrawData.amount > user.balance) {
        alert('⚠️ Solde insuffisant pour finaliser ce retrait.');
        return;
      }

      const refCode = 'RET-' + Math.floor(10000 + Math.random() * 90000);
      const montantRetire = pendingWithdrawData.amount;
      const opRetrait = pendingWithdrawData.operator;
      const numDestination = pendingWithdrawData.phone;

      user.balance -= montantRetire;
      user.transactions.unshift({
        ref: refCode,
        type: `Retrait ${opRetrait}`,
        detail: `Vers ${numDestination} (Validé par biométrie + SMS)`,
        amount: `-${montantRetire.toLocaleString('fr-FR')} GNF`,
        date: new Date().toLocaleDateString('fr-FR')
      });

      // Enregistrement de l'alerte SMS dans les notifications
      const smsBody = `GSD Sécurité : Retrait de ${montantRetire.toLocaleString('fr-FR')} GNF validé par appareil + SMS vers ${opRetrait} (${numDestination}). Réf: ${refCode}.`;
      user.notifications = user.notifications || [];
      user.notifications.unshift({
        title: 'Confirmation de retrait (SMS)',
        message: smsBody,
        date: new Date().toLocaleDateString('fr-FR'),
        read: false
      });

      if (window.gsdSaveUserSecure) window.gsdSaveUserSecure(user);
      else localStorage.setItem('gsd_user', JSON.stringify(user));

      renderWallet();
      renderTransactions();

      pendingWithdrawOtp = null;
      pendingWithdrawData = null;
      if (withdrawResendTimer) { clearInterval(withdrawResendTimer); withdrawResendTimer = null; }
      withdrawBox.style.display = 'none';
      document.getElementById('withdrawOtpBox').style.display = 'none';
      document.getElementById('withdrawOtpInput').required = false;
      document.getElementById('btnWithdrawSubmit').textContent = 'Recevoir le code SMS (6 chiffres)';
      document.getElementById('withdrawForm').reset();

      alert(`✅ Identité & SMS validés !\nRetrait de ${montantRetire.toLocaleString('fr-FR')} GNF envoyé vers ${opRetrait} (${numDestination}).`);
    });





// 3. Mes Annonces (Voir, Supprimer ou badge Vendu)
function renderMyAds() {
  const list = document.getElementById('myAdsList');
  list.innerHTML = '';

  if (!user.myAds || user.myAds.length === 0) {
    list.innerHTML = '<p style="opacity:0.75;">Vous n\'avez pas encore publié d\'annonce.</p>';
    return;
  }

  user.myAds.forEach((ad, index) => {
    const div = document.createElement('div');
    div.className = 'ad-row-item';

    const actionsHtml = ad.sold
      ? `<span style="background: rgba(0, 148, 68, 0.15); color: #009444; padding: 6px 14px; border-radius: 999px; font-size: 0.84rem; font-weight: 800;">✅ Vendu</span>`
      : `<a href="../annonce/detail.html?id=${ad.id}" class="btn-change-photo" style="text-decoration:none; border-color:#009444; color:#009444;">👁️ Voir</a>
         <button type="button" class="btn-change-photo" style="border-color:#ef4444; color:#ef4444;" onclick="deleteMyAd(${index})">🗑️ Supprimer</button>`;

    div.innerHTML = `
      <div>
        <strong>${ad.title}</strong>
        <div style="font-size:0.84rem; color:#4a4a4a;">${ad.category} • ${ad.city}</div>
      </div>
      <div style="text-align:right; display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
        <strong style="color:#009444;">${Number(ad.price).toLocaleString('fr-FR')} GNF</strong>
        ${actionsHtml}
      </div>
    `;
    list.appendChild(div);
  });
}

window.deleteMyAd = function(index) {
  if (!confirm('Voulez-vous vraiment supprimer cette annonce ?')) return;
  const removedAd = user.myAds[index];

  // 1. Supprime de user.myAds et met à jour le compte connecté
  user.myAds.splice(index, 1);
  localStorage.setItem('gsd_user', JSON.stringify(user));

  // Met aussi à jour la liste globale des utilisateurs gsd_users
  let allUsers = JSON.parse(localStorage.getItem('gsd_users')) || [];
  allUsers = allUsers.map(u => u.email === user.email ? user : u);
  localStorage.setItem('gsd_users', JSON.stringify(allUsers));

  // 2. Supprime de la liste globale des annonces gsd_ads
  if (removedAd) {
    let globalAds = JSON.parse(localStorage.getItem('gsd_ads')) || [];
    globalAds = globalAds.filter(a => String(a.id) !== String(removedAd.id) && a.title !== removedAd.title);
    localStorage.setItem('gsd_ads', JSON.stringify(globalAds));
  }

  renderMyAds();
};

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
document.getElementById('btnNewAdQuick').addEventListener('click', () => {
    window.location.href = '../annonce/deposer.html';
});
// 4. Transactions sécurisées (GNF) avec confirmation SMS
let pendingTx = null;
let txOtpCode = null;

    function renderTransactions() {
      const list = document.getElementById('txHistoryList');
      if (!list) return;
      if (!user.transactions || user.transactions.length === 0) {
        list.innerHTML = '<p style="color:#666; font-size:0.9rem;">Aucune transaction effectuée pour le moment.</p>';
        return;
      }
      list.innerHTML = user.transactions.map((tx, index) => {
        const isPositive = String(tx.amount || '').trim().startsWith('+');
        const amountColor = isPositive ? '#009444' : '#d93025';
        return `
          <div class="tx-row-item" style="display:flex; justify-content:space-between; align-items:center; gap:12px;">
            <div>
              <strong>${tx.type}</strong> · ${tx.detail || ''}
              <br><small style="color:#666;">Réf: ${tx.ref || 'GSD-TX'} · ${tx.date || ''}</small>
            </div>
            <div style="display:flex; align-items:center; gap:12px; text-align:right;">
              <div>
                <strong style="color:${amountColor};">${tx.amount}</strong>
                <br><span style="font-size:0.75rem; color:#009444; font-weight:700;">✓ Confirmé</span>
              </div>
              <button type="button" onclick="deleteTransaction(${index})" title="Supprimer cette ligne" style="background:rgba(239,68,68,0.12); color:#ef4444; border:1px solid rgba(239,68,68,0.28); border-radius:8px; padding:6px 9px; cursor:pointer; font-size:0.85rem;">🗑️</button>
            </div>
          </div>
        `;
      }).join('');
    }

    window.deleteTransaction = function(index) {
      if (!confirm('Voulez-vous supprimer cette transaction de votre historique ?')) return;
      user.transactions.splice(index, 1);
      if (window.gsdSaveUserSecure) window.gsdSaveUserSecure(user);
      else localStorage.setItem('gsd_user', JSON.stringify(user));
      renderTransactions();
    };

    document.getElementById('btnClearTransactions')?.addEventListener('click', () => {
      if (!user.transactions || user.transactions.length === 0) return;
      if (!confirm('Voulez-vous vraiment vider tout votre historique de transactions ? (Votre solde reste intact)')) return;
      user.transactions = [];
      if (window.gsdSaveUserSecure) window.gsdSaveUserSecure(user);
      else localStorage.setItem('gsd_user', JSON.stringify(user));
      renderTransactions();
    });

renderTransactions();

    let txOtpExpiresAt = 0;
    let txResendTimer = null;

    function lancerCompteAReboursTx(secondes = 30) {
      const resendBtn = document.getElementById('btnResendTxOtp');
      if (!resendBtn) return;
      if (txResendTimer) clearInterval(txResendTimer);

      let restant = secondes;
      resendBtn.disabled = true;
      resendBtn.style.opacity = '0.5';
      resendBtn.style.cursor = 'not-allowed';
      resendBtn.style.textDecoration = 'none';
      resendBtn.textContent = `Renvoyer un code dans ${restant}s`;

      txResendTimer = setInterval(() => {
        restant--;
        if (restant > 0) {
          resendBtn.textContent = `Renvoyer un code dans ${restant}s`;
        } else {
          clearInterval(txResendTimer);
          txResendTimer = null;
          resendBtn.disabled = false;
          resendBtn.style.opacity = '1';
          resendBtn.style.cursor = 'pointer';
          resendBtn.style.textDecoration = 'underline';
          resendBtn.textContent = 'Renvoyer un nouveau code';
        }
      }, 1000);
    }

    function genererEtEnvoyerOtpTx(recipient, amount, reason, estRenvoi = false, customOtp = null) {
      const code = customOtp || String(Math.floor(100000 + Math.random() * 900000));
      pendingTx = { recipient, amount, reason };
      txOtpCode = code;
      txOtpExpiresAt = Date.now() + 5 * 60 * 1000;

      const phoneTarget = user.phone || user.privatePhone || 'votre numéro enregistré';
      const otpBox = document.getElementById('txOtpBox');
      const otpInfo = document.getElementById('txOtpInfo');
      const otpInput = document.getElementById('txOtpInput');
      const errEl = document.getElementById('txOtpError');

      if (errEl) errEl.textContent = '';
      if (otpBox) otpBox.style.display = 'block';
      if (otpInfo) {
        const badgeRenvoi = estRenvoi
          ? `<span style="display:inline-block; background:#009444; color:#fff; padding:2px 8px; border-radius:6px; font-size:0.75rem; margin-bottom:6px;">✓ Nouveau code envoyé</span><br>`
          : '';
        otpInfo.innerHTML = `${badgeRenvoi}📲 Vous allez envoyer <strong>${amount.toLocaleString('fr-FR')} GNF</strong> à <strong>${recipient}</strong>.<br>Code SMS envoyé au <strong>${phoneTarget}</strong> <span style="font-size:0.82rem; opacity:0.85;">(Code SMS de test : <strong>${code}</strong> · Valide 5 min)</span>`;
      }
      if (otpInput) {
        otpInput.value = '';
        otpInput.focus();
      }

      lancerCompteAReboursTx(30);
      const confirmBtn = document.getElementById('btnConfirmTxOtp');
      if (confirmBtn) confirmBtn.type = 'button';
    }


    document.getElementById('btnResendTxOtp')?.addEventListener('click', () => {
      if (!pendingTx) return;
      genererEtEnvoyerOtpTx(pendingTx.recipient, pendingTx.amount, pendingTx.reason, true);
    });

    // Étape 1 : Contrôle sécurité, biométrie et envoi du code SMS
    document.getElementById('transactionForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const recipient = document.getElementById('txRecipient').value.trim();
      const amount = Number(document.getElementById('txAmount').value);
      const reason = document.getElementById('txReason').value.trim();
      const fb = document.getElementById('txFeedback');
      if (fb) fb.textContent = '';

      if (!recipient || !reason) {
        alert('⚠️ Veuillez renseigner le bénéficiaire et le motif de la transaction.');
        return;
      }

      let debugCode = null;
      if (window.gsdValidateTransaction) {
        const check = await window.gsdValidateTransaction({
          type: 'transfert',
          amount,
          phone: user.phone || user.privatePhone || '',
          user
        });
        if (!check.ok) {
          if (fb) {
            fb.className = 'auth-feedback error';
            fb.style.color = '#d93025';
            fb.style.fontWeight = '700';
            fb.textContent = check.error;
          } else {
            alert('⚠️ ' + check.error);
          }
          return;
        }
        if (check.debugOtp) debugCode = check.debugOtp;
      } else if (isNaN(amount) || amount < 1000) {
        alert('⚠️ Le montant minimum de transfert est de 1 000 GNF.');
        return;
      }

      if (amount > (user.balance || 0)) {
        if (fb) {
          fb.className = 'auth-feedback error';
          fb.style.color = '#d93025';
          fb.style.fontWeight = '700';
          fb.textContent = `Solde insuffisant (${Number(user.balance || 0).toLocaleString('fr-FR')} GNF disponibles). Rechargez votre porte-monnaie.`;
        }
        return;
      }

      if (window.gsdVerifyDeviceBiometrics) {
        const phoneOk = await window.gsdVerifyDeviceBiometrics(user);
        if (!phoneOk) {
          alert('❌ Transaction annulée : validation Face ID / Empreinte requise.');
          return;
        }
      }

      genererEtEnvoyerOtpTx(recipient, amount, reason, false, debugCode);
    });

    // Étape 2 : Vérifier le code SMS et exécuter le transfert
    document.addEventListener('click', (e) => {
      if (!e.target || e.target.id !== 'btnConfirmTxOtp') return;
      if (!pendingTx || !txOtpCode) return;
      const code = document.getElementById('txOtpInput').value.trim();
      const errEl = document.getElementById('txOtpError');

      if (Date.now() > txOtpExpiresAt) {
        if (errEl) errEl.textContent = '⌛ Ce code SMS a expiré (5 min dépassées). Cliquez sur « Renvoyer un nouveau code ».';
        return;
      }
      if (code !== txOtpCode) {
        if (errEl) errEl.textContent = '❌ Code SMS incorrect. Vérifiez votre message.';
        return;
      }
      if (pendingTx.amount > (user.balance || 0)) {
        if (errEl) errEl.textContent = '⚠️ Solde insuffisant pour finaliser ce transfert.';
        return;
      }

      const refNumber = 'GSD-' + Math.floor(10000 + Math.random() * 90000);
      const montantEnvoye = pendingTx.amount;
      const destinataire = pendingTx.recipient;
      const motifTx = pendingTx.reason;

      user.balance = Number(user.balance || 0) - montantEnvoye;
      user.transactions = Array.isArray(user.transactions) ? user.transactions : [];
      user.transactions.unshift({
        ref: refNumber,
        type: `Paiement envoyé à ${destinataire}`,
        detail: `${motifTx} (Validé par biométrie + SMS)`,
        amount: `-${montantEnvoye.toLocaleString('fr-FR')} GNF`,
        date: new Date().toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })
      });


      user.notifications = user.notifications || [];
      user.notifications.unshift({
        title: 'Confirmation de transfert (SMS)',
        message: `GSD Sécurité : Transfert de ${montantEnvoye.toLocaleString('fr-FR')} GNF envoyé à ${destinataire} (${motifTx}). Réf: ${refNumber}.`,
        date: new Date().toLocaleDateString('fr-FR'),
        read: false
      });

      if (window.gsdSaveUserSecure) window.gsdSaveUserSecure(user);
      else localStorage.setItem('gsd_user', JSON.stringify(user));

      renderWallet();
      renderTransactions();

      if (txResendTimer) { clearInterval(txResendTimer); txResendTimer = null; }
      document.getElementById('txOtpBox').style.display = 'none';
      const fb = document.getElementById('txFeedback');
      if (fb) {
        fb.className = 'auth-feedback success';
        fb.style.color = '#009444';
        fb.style.fontWeight = '700';
        fb.textContent = `✓ Transaction (${refNumber}) de ${montantEnvoye.toLocaleString('fr-FR')} GNF envoyée à ${destinataire} !`;
      }

      document.getElementById('transactionForm').reset();
      pendingTx = null;
      txOtpCode = null;
    });


window.toggleProFields = function () {
  const isPro = document.getElementById('typePro').checked;
  const box = document.getElementById('proFieldsContainer');
  if (box) box.style.display = isPro ? 'block' : 'none';
};

// Pré-remplissage au chargement de la page compte
(function initProForm() {
  if (user.isPro) {
    const radioPro = document.getElementById('typePro');
    if (radioPro) radioPro.checked = true;
    toggleProFields();
  }
  if (document.getElementById('proCompanyName')) document.getElementById('proCompanyName').value = user.companyName || '';
  if (document.getElementById('proRccm')) document.getElementById('proRccm').value = user.rccm || '';
  if (document.getElementById('proSector') && user.sector) document.getElementById('proSector').value = user.sector;
  if (document.getElementById('proAddress')) document.getElementById('proAddress').value = user.proAddress || '';
  if (document.getElementById('proBio')) document.getElementById('proBio').value = user.proBio || '';
})();

window.saveProAndPersonalInfos = function () {
  const isPro = document.getElementById('typePro').checked;
  const companyName = document.getElementById('proCompanyName').value.trim();

  if (isPro && !companyName) {
    alert('Veuillez renseigner le nom de votre entreprise ou boutique.');
    return;
  }

  user.isPro = isPro;
  user.companyName = isPro ? companyName : '';
  user.rccm = isPro ? document.getElementById('proRccm').value.trim() : '';
  user.sector = isPro ? document.getElementById('proSector').value : '';
  user.proAddress = isPro ? document.getElementById('proAddress').value.trim() : '';
  user.proBio = isPro ? document.getElementById('proBio').value.trim() : '';

  user.firstName = document.getElementById('editFirstName').value.trim() || user.firstName;
  user.lastName = document.getElementById('editLastName').value.trim() || user.lastName;
  user.email = document.getElementById('editEmail').value.trim() || user.email;
  user.city = document.getElementById('editCity').value || user.city;

  localStorage.setItem('gsd_user', JSON.stringify(user));

  let allUsers = JSON.parse(localStorage.getItem('gsd_users')) || [];
  allUsers = allUsers.map(u => u.email === user.email ? user : u);
  localStorage.setItem('gsd_users', JSON.stringify(allUsers));

  alert(isPro ? '✅ Votre compte Professionnel (' + companyName + ') est activé !' : '✅ Vos informations personnelles ont été mises à jour.');
  window.location.reload();
};


// Déconnexion
document.getElementById('logoutBtn')?.addEventListener('click', () => {
    localStorage.removeItem('gsd_user');
    window.location.href = '../index.html';
});
// =========================================================
// THÈME SOMBRE & BOUTON ASSISTANCE GSD
// =========================================================
(function initAccountSettingsHelpers() {
  function syncAccountTheme() {
    const u = JSON.parse(localStorage.getItem('gsd_user'));
    const sysDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const t = u && u.settings && u.settings.theme;
    const isDark = t === 'dark' || (t === 'system' && sysDark);
    document.body.classList.toggle('dark-theme', !!isDark);
  }
  syncAccountTheme();
  window.addEventListener('pageshow', syncAccountTheme);

    const btnSupport = document.getElementById('btnContactSupport');
    const supportModal = document.getElementById('gsdSupportModal');
    const closeSupportBtn = document.getElementById('closeSupportModal');
    const startChatBtn = document.getElementById('btnStartSupportChat');

      if (btnSupport && supportModal) {
        btnSupport.addEventListener('click', () => supportModal.classList.add('open'));
        if (closeSupportBtn) closeSupportBtn.addEventListener('click', () => supportModal.classList.remove('open'));
        supportModal.addEventListener('click', (e) => {
          if (e.target === supportModal) supportModal.classList.remove('open');
        });
      }
    
      if (startChatBtn) {
        startChatBtn.addEventListener('click', () => {
          localStorage.setItem('gsd_chat_context', JSON.stringify({
            adId: 'support_gsd',
            adTitle: 'Assistance Global Service Digital',
            adPrice: 0,
            sellerName: 'Support_GSD',
            sellerAvatar: '',
            sellerCity: 'Conakry'
          }));
          window.location.href = '../message/message.html';
        });
      }

})();
