(function initMegaMenu() {
  const isSubfolder = window.location.pathname.includes('/compte/') ||
                      window.location.pathname.includes('/favoris/') ||
                      window.location.pathname.includes('/message/') ||
                      window.location.pathname.includes('/recherche/') ||
                      window.location.pathname.includes('/annonce/') ||
                      window.location.pathname.includes('/page%20connexion/');
  const base = isSubfolder ? '../' : '';

  const MEGA_DATA = {
    "Immobilier": {
      icon: "🏠",
      extras: [
        { icon: "🧮", text: "Simuler votre prêt immobilier" },
        { icon: "📰", text: "Découvrir l'actualité immobilière" }
      ],
      columns: [
        [
          { title: "Tout Immobilier", isMain: true },
          { title: "Ventes immobilières", items: ["Appartement", "Maison", "Terrain", "Voir tout"] },
          { title: "Immobilier Neuf", items: ["Appartement", "Maison", "Programmes logements neufs", "Promoteurs immobiliers"] }
        ],
        [
          { title: "Locations", items: ["Appartement", "Maison", "Parking", "Voir tout"] },
          { title: "Colocations" },
          { title: "Bureaux & Commerces" },
          { title: "Services de déménagement" }
        ]
      ]
    },
    "Véhicules": {
      icon: "🚗",
      extras: [
        { icon: "🚘", text: "Découvrir l'actualité automobile" }
      ],
      columns: [
        [
          { title: "Tout Véhicules", isMain: true },
          { title: "Voitures", items: ["Audi", "BMW", "Mercedes", "Peugeot", "Renault", "Toyota", "Volkswagen", "Voir toutes les marques"] },
          { title: "Motos", items: ["BMW", "Honda", "Kawasaki", "Suzuki", "Yamaha", "Voir toutes les marques"] }
        ],
        [
          { title: "Caravaning" },
          { title: "Utilitaires" },
          { title: "Camions" },
          { title: "Nautisme" },
          { title: "Vélos" }
        ],
        [
          { title: "Équipement auto" },
          { title: "Équipement moto" },
          { title: "Équipement caravaning" },
          { title: "Équipement nautisme" },
          { title: "Équipements vélos" },
          { title: "Services de réparations mécaniques" }
        ]
      ]
    },
    "Matériel pro": {
      icon: "🚜",
      columns: [
        [
          { title: "Tout Matériel professionnel", isMain: true },
          { title: "Tracteurs" },
          { title: "Matériel agricole" },
          { title: "BTP - Chantier gros-oeuvre" },
          { title: "Poids lourds" },
          { title: "Manutention - Levage" },
          { title: "Matériel médical" }
        ],
        [
          { title: "Équipements industriels" },
          { title: "Équipements pour restaurants & hôtels" },
          { title: "Équipements & Fournitures de bureau" },
          { title: "Équipements pour commerces & marchés" }
        ]
      ]
    },
    "Emploi": {
      icon: "💼",
      columns: [
        [
          { title: "Tout Emploi", isMain: true },
          { title: "Offres d'emploi", items: ["Intérim", "CDI", "CDD", "Bénévolat", "Autre (indépendant, apprentissage, stage...)"] },
          { title: "Formations professionnelles" },
          { title: "Profil Candidat" }
        ]
      ]
    },
    "Mode": {
      icon: "👕",
      columns: [
        [
          { title: "Tout Mode", isMain: true },
          { title: "Vêtements", items: ["Femme", "Maternité", "Homme", "Enfant"] },
          { title: "Chaussures", items: ["Femme", "Homme", "Enfant"] }
        ],
        [
          { title: "Montres & Bijoux", items: ["Femme", "Homme", "Enfant", "Mixte"] },
          { title: "Accessoires & Bagagerie", items: ["Femme", "Homme", "Enfant", "Mixte"] }
        ]
      ]
    },
    "Maison & Jardin": {
      icon: "🛋️",
      extras: [
        { icon: "🏡", text: "Les bons conseils maison" }
      ],
      columns: [
        [
          { title: "Tout Maison & Jardin", isMain: true },
          { title: "Ameublement", items: ["Armoire", "Buffet", "Canapé", "Chaise, tabouret et banc", "Fauteuil", "Lit", "Meuble de cuisine", "Table de salle à manger", "Voir tout"] },
          { title: "Papeterie & Fournitures scolaires" }
        ],
        [
          { title: "Électroménager", items: ["Aspirateur", "Congélateur", "Four", "Lave-linge", "Lave-vaisselle", "Micro-ondes", "Réfrigérateur", "Voir tout"] },
          { title: "Arts de la table", items: ["Assiette", "Service de vaisselle", "Verre", "Voir tout"] }
        ],
        [
          { title: "Décoration", items: ["Applique", "Horloge, pendule et réveil", "Lampadaire", "Lampe à poser", "Lustre", "Miroir", "Rideaux, voilage et store", "Sculpture et statue", "Suspension", "Tableau et toile", "Tapis", "Vase, cache pot et céramique", "Voir tout"] }
        ],
        [
          { title: "Linge de maison", items: ["Équipement du lit", "Déco textile", "Linge de bain", "Linge de lit", "Linge de table", "Autre"] },
          { title: "Bricolage" },
          { title: "Jardin & Plantes" },
          { title: "Services de jardinerie & bricolage" }
        ]
      ]
    },
    "Famille": {
      icon: "🍼",
      columns: [
        [
          { title: "Tout Famille", isMain: true },
          { title: "Équipement bébé", items: ["Poussette", "Siège auto", "Voir tout"] },
          { title: "Mobilier enfant", items: ["Baignoire", "Chaise haute", "Lit bébé", "Voir tout"] }
        ],
        [
          { title: "Vêtements bébé", items: ["0 mois à 3 mois", "3 mois à 6 mois", "6 mois à 9 mois", "9 mois à 12 mois", "12 mois à 18 mois", "18 mois à 24 mois", "Plus de 24 mois", "Voir tout"] },
          { title: "Vêtements enfants" },
          { title: "Vêtements maternité" }
        ],
        [
          { title: "Chaussures enfants" },
          { title: "Montres & bijoux enfants" },
          { title: "Accessoires & bagagerie enfants" },
          { title: "Jeux & Jouets" },
          { title: "Baby-Sitting" }
        ]
      ]
    },
    "Électronique": {
      icon: "📱",
      columns: [
        [
          { title: "Tout Électronique", isMain: true },
          { title: "Ordinateurs" },
          { title: "Accessoires informatique" },
          { title: "Tablettes & Liseuses" },
          { title: "Photo, audio & vidéo", items: ["Télévision", "Enceintes", "Appareil photo", "Casque", "Vidéoprojecteur", "Accessoires", "Écouteurs", "Voir tout"] }
        ],
        [
          { title: "Téléphones & Objets connectés", items: ["Apple", "Samsung", "Huawei", "Sony", "One plus", "Google", "Voir tout"] },
          { title: "Accessoires téléphone & Objets connectés" },
          { title: "Consoles" },
          { title: "Jeux vidéo" }
        ],
        [
          { title: "Électroménager" },
          { title: "Services de réparations électroniques" }
        ]
      ]
    },
    "Loisirs": {
      icon: "⚽",
      columns: [
        [
          { title: "Tout Loisirs", isMain: true },
          { title: "Antiquités" },
          { title: "Artistes & Musiciens" },
          { title: "Billetterie" },
          { title: "Collection" },
          { title: "CD - Musique" },
          { title: "DVD - Films" },
          { title: "Instruments de musique" },
          { title: "Livres" },
          { title: "Modélisme" },
          { title: "Vins & Gastronomie" }
        ],
        [
          { title: "Jeux & Jouets", items: ["Jeux de société", "Poupées et accessoires", "Porteurs, trotteurs et draisiennes", "Jouets d'éveil", "Cuisines et dînettes", "Jeux de construction", "Voitures et circuits", "Puzzle", "Voir tout"] },
          { title: "Loisirs créatifs" }
        ],
        [
          { title: "Sport & Plein air" },
          { title: "Vélos", items: ["Vélo de route", "VTT", "Vélo électrique", "Vélo enfant", "VTC", "Vélo de ville", "Voir tout"] },
          { title: "Équipements vélos" }
        ]
      ]
    },
    "Autres": {
      icon: "📦",
      columns: [
        [
          { title: "Tout Autres", isMain: true },
          { title: "Animaux & Accessoires" },
          { title: "Services à la personne" },
          { title: "Cours particuliers" },
          { title: "Événements & Location de matériel" },
          { title: "Dons & Troc" }
        ]
      ]
    }
  };

  // Injecter le CSS du méga-menu (Clair + Sombre)
  const style = document.createElement('style');
  style.textContent = `
    .gsd-mega-panel {
      position: absolute;
      top: 100%;
      left: 0;
      right: 0;
      width: 100%;
      background: #ffffff;
      border-top: 1px solid #e6e8ea;
      border-bottom: 1px solid #e6e8ea;
      box-shadow: 0 18px 40px rgba(0, 0, 0, 0.14);
      display: none;
      z-index: 9999;
      max-height: 78vh;
      overflow-y: auto;
    }
    .gsd-mega-panel.open {
      display: flex;
    }
    .gsd-mega-inner {
      max-width: 1240px;
      width: 100%;
      margin: 0 auto;
      display: flex;
      min-height: 360px;
    }
    .gsd-mega-left {
      width: 240px;
      flex-shrink: 0;
      background: #f4f6f5;
      padding: 24px 20px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      border-right: 1px solid #e6e8ea;
    }
    .gsd-mega-cat-title {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 1.05rem;
      font-weight: 800;
      color: #111827;
      padding-left: 12px;
      border-left: 3px solid #009444;
    }
    .gsd-mega-extras {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-top: 24px;
    }
    .gsd-mega-extra-card {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      background: #e9eceb;
      padding: 10px 12px;
      border-radius: 10px;
      text-decoration: none;
      color: #111827;
      font-size: 0.8rem;
      font-weight: 700;
      transition: background 0.2s;
    }
    .gsd-mega-extra-card:hover {
      background: #dcfce7;
      color: #009444;
    }

.gsd-mega-cols {
      flex: 1;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
      gap: 28px;
      padding: 24px 32px;
    }
    .gsd-mega-group {
      margin-bottom: 18px;
    }
    .gsd-mega-group-title {
      display: block;
      font-size: 0.94rem;
      font-weight: 800;
      color: #111827;
      text-decoration: none;
      margin-bottom: 8px;
      transition: color 0.15s;
    }
    .gsd-mega-group-title:hover {
      color: #009444;
    }
    .gsd-mega-sublist {
      list-style: none;
      padding: 0;
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .gsd-mega-sublist a {
      text-decoration: none;
      color: #4b5563;
      font-size: 0.86rem;
      font-weight: 500;
      transition: color 0.15s;
    }
    .gsd-mega-sublist a:hover {
      color: #009444;
      text-decoration: underline;
    }

    /* Mode Sombre */
    body.dark-theme .gsd-mega-panel {
      background: #18201c !important;
      border-color: #2d3b34 !important;
    }
    body.dark-theme .gsd-mega-left {
      background: #131916 !important;
      border-color: #2d3b34 !important;
    }
    body.dark-theme .gsd-mega-cat-title,
    body.dark-theme .gsd-mega-group-title {
      color: #ffffff !important;
    }
    body.dark-theme .gsd-mega-group-title:hover,
    body.dark-theme .gsd-mega-sublist a:hover {
      color: #4ade80 !important;
    }
    body.dark-theme .gsd-mega-sublist a {
      color: #cbd5e1 !important;
    }
    body.dark-theme .gsd-mega-extra-card {
      background: #222d28 !important;
      color: #ffffff !important;
    }
        .gsd-mega-panel {
      position: fixed;
      left: 0;
      right: 0;
      background: #ffffff;
      border-top: 1px solid #e6e8ea;
      border-bottom: 1px solid #e6e8ea;
      box-shadow: 0 18px 40px rgba(0, 0, 0, 0.14);
      display: none;
      z-index: 9999;
      max-height: 78vh;
      overflow-y: auto;
    }
    /* Pont invisible de 18px au-dessus du panneau pour ne jamais perdre le survol */
    .gsd-mega-panel::before {
      content: "";
      position: fixed;
      left: 0;
      right: 0;
      height: 18px;
      transform: translateY(-100%);
      background: transparent;
    }

  `;
  document.head.appendChild(style);

  // Créer le panneau DOM
  const panel = document.createElement('div');
  panel.className = 'gsd-mega-panel';
  panel.id = 'gsdMegaPanel';
  document.body.appendChild(panel);

  let closeTimer = null;

   function renderCategory(catName) {
    const data = MEGA_DATA[catName];
    if (!data) return;

    const header = document.querySelector('header.navbar, .navbar');
    if (header && panel.parentElement !== header) {
      header.appendChild(panel);
    }


    // Souligne la catégorie actuellement ouverte
    document.querySelectorAll('.categories-nav a, .navbar-categories a').forEach(a => {
      if (a.textContent.trim() === catName) {
        a.style.borderBottomColor = '#009444';
        a.style.color = '#009444';
      } else {
        a.style.borderBottomColor = '';
        a.style.color = '';
      }
    });

    const extrasHtml = (data.extras || []).map(ex => `
      <a href="${base}index.html?cat=${encodeURIComponent(catName)}" class="gsd-mega-extra-card">
        <span>${ex.icon} ${ex.text}</span>
        <span>›</span>
      </a>
    `).join('');

    const colsHtml = data.columns.map(col => `
      <div>
        ${col.map(group => `
          <div class="gsd-mega-group">
            <a href="${base}index.html?cat=${encodeURIComponent(catName)}&sub=${encodeURIComponent(group.title)}" class="gsd-mega-group-title">
              ${group.title}
            </a>
            ${group.items ? `
              <ul class="gsd-mega-sublist">
                ${group.items.map(item => `
                  <li>
                    <a href="${base}index.html?cat=${encodeURIComponent(catName)}&sub=${encodeURIComponent(item)}">${item}</a>
                  </li>
                `).join('')}
              </ul>
            ` : ''}
          </div>
        `).join('')}
      </div>
    `).join('');

    panel.innerHTML = `
      <div class="gsd-mega-inner">
        <div class="gsd-mega-left">
          <div class="gsd-mega-cat-title">
            <span>${data.icon}</span>
            <span>${catName}</span>
          </div>
          ${extrasHtml ? `<div class="gsd-mega-extras">${extrasHtml}</div>` : ''}
        </div>
        <div class="gsd-mega-cols">
          ${colsHtml}
        </div>
      </div>
    `;

    panel.classList.add('open');
  }

   function closePanel() {
    panel.classList.remove('open');
    document.querySelectorAll('.categories-nav a, .navbar-categories a').forEach(a => {
      a.style.borderBottomColor = '';
      a.style.color = '';
    });
  }

  function initBindings() {
    const header = document.querySelector('header.navbar, .navbar');
    if (!header) return;

    if (panel.parentElement !== header) {
      header.appendChild(panel);
    }

    const links = header.querySelectorAll('.categories-nav a, .navbar-categories a');
    links.forEach(link => {
      if (link.dataset.megaBound) return;
      link.dataset.megaBound = '1';

      const name = link.textContent.trim();
      link.addEventListener('mouseenter', () => {
        clearTimeout(closeTimer);
        if (MEGA_DATA[name]) {
          renderCategory(name);
        } else {
          closePanel();
        }
      });
    });

    if (!header.dataset.megaHeaderBound) {
      header.dataset.megaHeaderBound = '1';
      header.addEventListener('mouseenter', () => clearTimeout(closeTimer));
      header.addEventListener('mouseleave', () => {
        closeTimer = setTimeout(closePanel, 250);
      });
    }
  }

  // Initialise immédiatement et surveille l'injection dynamique par navbar.js
  initBindings();
  window.addEventListener('DOMContentLoaded', initBindings);
  setTimeout(initBindings, 200);
  setTimeout(initBindings, 600);
})();
