(function syncSubParamPages() {
    let u = JSON.parse(localStorage.getItem('gsd_user'));
    if (!u) { window.location.replace('../page%20connexion/login.html'); return; }
    if (!u.settings) u.settings = {};

    if (u.settings.theme === 'dark') document.body.classList.add('dark-theme');

    ['set2FA', 'setHidePhone', 'setMaturity', 'notifMsgMobile', 'notifMsgEmail',
     'notifFavMobile', 'notifLiveMobile', 'notifFollowEmail', 'setOnlineVisible'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        if (typeof u.settings[id] === 'boolean') el.checked = u.settings[id];
        el.addEventListener('change', () => {
            u.settings[id] = el.checked;
            localStorage.setItem('gsd_user', JSON.stringify(u));
        });
    });

    const bundleToggle = document.getElementById('bundleToggle');
    const bundleTiers = document.getElementById('bundleTiersBox');
    const bundleBanner = document.getElementById('bundleSavedBanner');
    if (bundleToggle && bundleTiers) {
        bundleToggle.checked = !!u.settings.bundleEnabled;
        bundleTiers.style.display = bundleToggle.checked ? 'block' : 'none';
        bundleToggle.addEventListener('change', () => {
            u.settings.bundleEnabled = bundleToggle.checked;
            bundleTiers.style.display = bundleToggle.checked ? 'block' : 'none';
            localStorage.setItem('gsd_user', JSON.stringify(u));
            if (bundleBanner && bundleToggle.checked) bundleBanner.style.display = 'block';
        });
        ['bundle2Pct', 'bundle3Pct', 'bundle5Pct'].forEach(id => {
            const sel = document.getElementById(id);
            if (!sel) return;
            if (u.settings[id]) sel.value = u.settings[id];
            sel.addEventListener('change', () => {
                u.settings[id] = sel.value;
                localStorage.setItem('gsd_user', JSON.stringify(u));
                if (bundleBanner) bundleBanner.style.display = 'block';
            });
        });
    }

    document.querySelectorAll('input[name="gsdTheme"]').forEach(radio => {
        if (u.settings.theme === radio.value) radio.checked = true;
        radio.addEventListener('change', () => {
            u.settings.theme = radio.value;
            localStorage.setItem('gsd_user', JSON.stringify(u));
            document.body.classList.toggle('dark-theme', radio.value === 'dark');
        });
    });

    const btnPwd = document.getElementById('btnUpdatePassword');
    if (btnPwd) {
        btnPwd.addEventListener('click', () => {
            const oldPwd = document.getElementById('oldPwdInput').value;
            const newPwd = document.getElementById('newPwdInput').value;
            if (u.password && oldPwd !== u.password) return alert('❌ Mot de passe actuel incorrect.');
            if (newPwd.length < 4) return alert('⚠️ Minimum 4 caractères requis.');
            u.password = newPwd;
            localStorage.setItem('gsd_user', JSON.stringify(u));
            alert('✅ Mot de passe mis à jour !');
        });
    }

    const btnExport = document.getElementById('btnExportMyData');
    if (btnExport) {
        btnExport.addEventListener('click', () => {
            const a = document.createElement('a');
            a.href = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(u, null, 2));
            a.download = 'mes-donnees-gsd.json';
            a.click();
        });
    }

    const btnDeleteAcc = document.getElementById('btnDeleteAccount');
    if (btnDeleteAcc) {
        btnDeleteAcc.addEventListener('click', () => {
            if (!confirm('⚠️ Supprimer définitivement votre compte ?')) return;
            const db = JSON.parse(localStorage.getItem('gsd_users_db')) || [];
            localStorage.setItem('gsd_users_db', JSON.stringify(db.filter(item => item.email !== u.email)));
            localStorage.removeItem('gsd_user');
            window.location.replace('../index.html');
        });
    }
})();
