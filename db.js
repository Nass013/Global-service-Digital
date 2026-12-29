window.GSD_DB = (function () {
  const DB_NAME = 'gsd_storage_db';
  const STORE_NAME = 'ads_store';

  function openDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE_NAME)) {
          req.result.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  return {
    async saveAd(ad) {
      const db = await openDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(ad);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error);
      });
    },
    async deleteAd(id) {
      const db = await openDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).delete(id);
        tx.objectStore(STORE_NAME).delete(Number(id));
        tx.objectStore(STORE_NAME).delete(String(id));
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error);
      });
    },
    async getAllAds() {
      const db = await openDB();
      return new Promise((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).getAll();
        req.onsuccess = () => {
          let soldTitles = [];
          try {
            const u = JSON.parse(localStorage.getItem('gsd_user') || 'null');
            if (u && Array.isArray(u.transactions)) {
              soldTitles = u.transactions
                .filter(t => String(t.type || t.label || t.title || '').toLowerCase().includes('achat validé'))
                .map(t => {
                  const raw = String(t.label || t.title || '');
                  const m = raw.match(/:\s*(.+?)(?:\s*·|$)/);
                  return m ? m[1].trim().toLowerCase() : '';
                })
                .filter(Boolean);
            }
          } catch (e) {}

          const list = (req.result || [])
            .filter(ad => {
              if (!ad || ad.sold === true || ad.vendu === true || ad.status === 'sold' || ad.statut === 'vendu') return false;
              const t = String(ad.title || '').trim().toLowerCase();
              return !soldTitles.includes(t);
            })
            .sort((a, b) => b.id - a.id);

          resolve(list);
        };
        req.onerror = () => resolve([]);
      });
    }
  };
})();
