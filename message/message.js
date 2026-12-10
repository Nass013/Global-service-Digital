// Données de démonstration des conversations en Guinée
const conversations = [
    {
        id: 1,
        name: "Ibrahima Bah",
        initials: "IB",
        city: "Conakry (Kipé)",
        adTitle: "Toyota RAV4 2019",
        adPrice: "145 000 000 GNF",
        time: "12:30",
        messages: [
            { sender: "received", text: "Bonjour ! Votre Toyota RAV4 est toujours disponible ?", time: "12:25" },
            { sender: "sent", text: "Bonjour Ibrahima, oui elle est toujours disponible à Kipé.", time: "12:28" },
            { sender: "received", text: "Super, est-ce que je peux passer la voir cet après-midi ?", time: "12:30" }
        ]
    },
    {
        id: 2,
        name: "Aïssatou Camara",
        initials: "AC",
        city: "Kindia",
        adTitle: "Appartement 3 pièces",
        adPrice: "2 500 000 GNF / mois",
        time: "Hier",
        messages: [
            { sender: "received", text: "Bonsoir, l'appartement a-t-il l'eau et l'électricité EDG ?", time: "18:10" },
            { sender: "sent", text: "Bonsoir Aïssatou, oui il y a un forage et un compteur EDG.", time: "18:15" }
        ]
    },
    {
        id: 3,
        name: "Mamadou Saliou Diallo",
        initials: "MD",
        city: "Labé",
        adTitle: "iPhone 14 Pro Max 256Go",
        adPrice: "9 200 000 GNF",
        time: "Lundi",
        messages: [
            { sender: "received", text: "Bonjour frère, quel est ton dernier prix pour l'iPhone ?", time: "10:05" }
        ]
    }
];

let activeConvId = 1;

const conversationListEl = document.getElementById("conversationList");
const chatMessagesEl = document.getElementById("chatMessages");
const activeAvatarEl = document.getElementById("activeAvatar");
const activeUserNameEl = document.getElementById("activeUserName");
const activeUserCityEl = document.getElementById("activeUserCity");
const activeAdInfoEl = document.getElementById("activeAdInfo");
const chatForm = document.getElementById("chatForm");
const messageInput = document.getElementById("messageInput");
const searchChatInput = document.getElementById("searchChat");

// Afficher la liste des discussions à gauche
function renderConversations(filter = "") {
    conversationListEl.innerHTML = "";
    const filtered = conversations.filter(c =>
        c.name.toLowerCase().includes(filter.toLowerCase()) ||
        c.adTitle.toLowerCase().includes(filter.toLowerCase())
    );

    filtered.forEach(conv => {
        const lastMsg = conv.messages[conv.messages.length - 1];
        const div = document.createElement("div");
        div.className = `conv-item ${conv.id === activeConvId ? "active" : ""}`;
        div.innerHTML = `
            <div class="avatar-circle">${conv.initials}</div>
            <div class="conv-details">
                <div class="conv-top">
                    <span class="conv-name">${conv.name}</span>
                    <span class="conv-time">${conv.time}</span>
                </div>
                <div class="conv-ad">${conv.adTitle}</div>
                <div class="conv-preview">${lastMsg ? lastMsg.text : ""}</div>
            </div>
        `;
        div.addEventListener("click", () => selectConversation(conv.id));
        conversationListEl.appendChild(div);
    });
}

// Sélectionner une discussion
function selectConversation(id) {
    activeConvId = id;
    const conv = conversations.find(c => c.id === id);
    if (!conv) return;

    activeAvatarEl.textContent = conv.initials;
    activeUserNameEl.textContent = conv.name;
    activeUserCityEl.textContent = `${conv.city} · En ligne`;
    activeAdInfoEl.innerHTML = `
        <span class="ad-title">${conv.adTitle}</span>
        <span class="ad-price">${conv.adPrice}</span>
    `;

    renderMessages(conv);
    renderConversations(searchChatInput.value);

    // Gestion mobile
    document.getElementById("chatSidebar").classList.add("hidden-mobile");
    document.getElementById("chatMain").classList.remove("hidden-mobile");
}

// Afficher les bulles de messages à droite
function renderMessages(conv) {
    chatMessagesEl.innerHTML = "";
    conv.messages.forEach(msg => {
        const bubble = document.createElement("div");
        bubble.className = `msg-bubble ${msg.sender}`;
        bubble.innerHTML = `
            ${msg.text}
            <span class="msg-time">${msg.time}</span>
        `;
        chatMessagesEl.appendChild(bubble);
    });
    chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
}

// Envoyer un nouveau message
chatForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = messageInput.value.trim();
    if (!text) return;

    const conv = conversations.find(c => c.id === activeConvId);
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

    conv.messages.push({ sender: "sent", text, time: timeStr });
    conv.time = timeStr;

    messageInput.value = "";
    renderMessages(conv);
    renderConversations(searchChatInput.value);
});

// Recherche dans les conversations
searchChatInput.addEventListener("input", (e) => {
    renderConversations(e.target.value);
});

// Bouton retour sur mobile
document.getElementById("btnBackMobile").addEventListener("click", () => {
    document.getElementById("chatSidebar").classList.remove("hidden-mobile");
    document.getElementById("chatMain").classList.add("hidden-mobile");
});

// Initialisation
selectConversation(1);

// Vérification de sécurité
const loggedUser = JSON.parse(localStorage.getItem('gsd_user'));
if (!loggedUser) {
    window.location.replace('../page connexion/login.html');
}




