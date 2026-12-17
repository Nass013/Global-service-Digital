(function initPromoCheckout() {
  const OFFICIAL_PROMOS = {
    "GSD12LOU": 12,
    "ANIMAL30": 30,
    "VOYAGE2": 2,
    "MARKET28": 3,
    "FRESH4": 4,
    "SHOP26": 3
  };

  window.gsdAppliedDiscount = 0;
  window.gsdAppliedPromoCode = '';

  function findPromoPercent(codeInput) {
    const cleanCode = (codeInput || '').trim().toUpperCase();
    if (!cleanCode) return null;

    if (OFFICIAL_PROMOS[cleanCode]) {
      return { percent: OFFICIAL_PROMOS[cleanCode], brand: 'Partenaire GSD' };
    }

    const userPromos = JSON.parse(localStorage.getItem('gsd_promos_users')) || [];
    const found = userPromos.find(p => (p.code || '').toUpperCase() === cleanCode);
    if (!found) return null;

    // Vérifier la date d'expiration si au format "Jusqu'au JJ/MM/AAAA"
    const match = (found.date || '').match(/(\d{2})\/(\d{2})\/(\d{4})/);
    if (match) {
      const expDate = new Date(Number(match[3]), Number(match[2]) - 1, Number(match[1]), 23, 59, 59);
      if (new Date() > expDate) {
        return { expired: true };
      }
    }

    const pct = parseInt(String(found.percent).replace('%', ''), 10) || 0;
    return { percent: pct, brand: found.brand };
  }

  // Fonction globale utilisable par ton bouton "Acheter" pour récupérer le prix final
  window.calculerPrixAvecPromo = function (prixInitial) {
    const base = Number(prixInitial) || 0;
    if (!window.gsdAppliedDiscount) return base;
    return Math.max(0, Math.round(base * (1 - window.gsdAppliedDiscount / 100)));
  };

  function injectPromoBox() {
    if (document.getElementById('gsdPromoCheckoutBox')) return;

    // Cherche le bouton d'achat ou la zone de prix sur la page d'annonce
    const buyBtn = Array.from(document.querySelectorAll('button, a')).find(el => {
      const txt = (el.textContent || '').toLowerCase();
      return (txt.includes('acheter') || txt.includes('commander') || txt.includes('payer')) && !el.closest('header');
    });

    if (!buyBtn || !buyBtn.parentElement) return;

    const box = document.createElement('div');
    box.id = 'gsdPromoCheckoutBox';
    box.style.cssText = 'margin: 14px 0; padding: 14px; border: 1px dashed #009444; border-radius: 12px; background: rgba(0, 148, 68, 0.04);';

    box.innerHTML = `
      <div style="font-size: 0.85rem; font-weight: 800; margin-bottom: 8px; color: #009444;">
        🎟️ Vous avez un code promo ?
      </div>
      <div style="display: flex; gap: 8px;">
        <input type="text" id="gsdCheckoutCodeInput" placeholder="Ex: MONKEY15" style="flex: 1; padding: 9px 12px; border-radius: 8px; border: 1px solid #d1d5db; font-weight: 700; text-transform: uppercase;">
        <button type="button" id="gsdCheckoutApplyBtn" style="background: #009444; color: #fff; border: none; border-radius: 8px; padding: 0 16px; font-weight: 800; cursor: pointer;">
          Appliquer
        </button>
      </div>
      <div id="gsdCheckoutPromoMsg" style="font-size: 0.82rem; font-weight: 700; margin-top: 8px; display: none;"></div>
    `;

    buyBtn.parentElement.insertBefore(box, buyBtn);

    document.getElementById('gsdCheckoutApplyBtn').addEventListener('click', () => {
      const codeVal = document.getElementById('gsdCheckoutCodeInput').value;
      const msgEl = document.getElementById('gsdCheckoutPromoMsg');
      const result = findPromoPercent(codeVal);

      msgEl.style.display = 'block';

      if (!result) {
        window.gsdAppliedDiscount = 0;
        window.gsdAppliedPromoCode = '';
        msgEl.style.color = '#ef4444';
        msgEl.textContent = '❌ Code promo invalide ou introuvable.';
        return;
      }

      if (result.expired) {
        window.gsdAppliedDiscount = 0;
        window.gsdAppliedPromoCode = '';
        msgEl.style.color = '#ef4444';
        msgEl.textContent = '⏳ Ce code promo a expiré.';
        return;
      }

      window.gsdAppliedDiscount = result.percent;
      window.gsdAppliedPromoCode = codeVal.trim().toUpperCase();
      msgEl.style.color = '#009444';
      msgEl.textContent = `✅ Réduction de -${result.percent}% (${result.brand}) appliquée !`;
      if (typeof refreshPaymentTotals === 'function') refreshPaymentTotals();

      // Met à jour l'affichage du prix s'il est détecté à proximité
      const priceEl = document.querySelector('#adPrice, .ad-price, .detail-price, [class*="price"]');
      if (priceEl) {
        if (!priceEl.dataset.originalPrice) {
          const rawNum = Number(priceEl.textContent.replace(/[^\d]/g, ''));
          if (rawNum > 0) priceEl.dataset.originalPrice = rawNum;
        }
        const orig = Number(priceEl.dataset.originalPrice || 0);
        if (orig > 0) {
          const reduced = window.calculerPrixAvecPromo(orig);
          priceEl.innerHTML = `<span style="text-decoration:line-through; opacity:0.6; font-size:0.85em; margin-right:8px;">${orig.toLocaleString('fr-FR')} GNF</span> <span>${reduced.toLocaleString('fr-FR')} GNF</span>`;
        }
      }
    });
  }

  window.addEventListener('DOMContentLoaded', () => setTimeout(injectPromoBox, 300));
  setTimeout(injectPromoBox, 500);
})();
