const currentUser = JSON.parse(localStorage.getItem('gsd_user'));
if (!currentUser) {
    window.location.replace('../page%20connexion/login.html');
}

// Charger les vraies discussions de l'utilisateur (vide par défaut, zéro faux message !)
const storageKey = 'gsd_chats_' + (currentUser.email || currentUser.firstName);
let conversations = JSON.parse(localStorage.getItem(storageKey)) || [];
let activeChatId = null;

// Vérifier si l'utilisateur vient de cliquer sur "Message" depuis une annonce
const chatContext = JSON.parse(localStorage.getItem('gsd_chat_context'));
if (chatContext) {
    localStorage.removeItem('gsd_chat_context');
    let existing = conversations.find(c => String(c.adId) === String(chatContext.adId) && c.contactName === chatContext.sellerName);

    if (!existing) {
        existing = {
            id: 'chat_' + Date.now(),
            adId: chatContext.adId,
            adTitle: chatContext.adTitle,
            adPrice: Number(chatContext.adPrice).toLocaleString('fr-FR') + ' GNF',
            contactName: chatContext.sellerName,
            contactCity: chatContext.sellerCity || 'Guinée',
            unread: 0,
            messages: []
        };
        conversations.unshift(existing);
        saveChats();
    }
    activeChatId = existing.id;
}

function saveChats() {
    localStorage.setItem(storageKey, JSON.stringify(conversations));
    updateGlobalUnreadBadge();
}

function updateGlobalUnreadBadge() {
    const totalUnread = conversations.reduce((sum, c) => sum + (c.unread || 0), 0);
    localStorage.setItem('gsd_unread_count', totalUnread);
    document.querySelectorAll('.msg-unread-badge').forEach(badge => {
        if (totalUnread > 0) {
            badge.textContent = totalUnread;
            badge.style.display = 'flex';
        } else {
            badge.style.display = 'none';
        }
    });
}

// Afficher la liste des discussions à gauche
function renderConversationsList(filterText = '') {
    const listEl = document.getElementById('conversationsList');
    if (!listEl) return;
    listEl.innerHTML = '';

    const filtered = conversations.filter(c =>
        c.contactName.toLowerCase().includes(filterText.toLowerCase()) ||
        c.adTitle.toLowerCase().includes(filterText.toLowerCase())
    );

    if (filtered.length === 0) {
        listEl.innerHTML = `
            <div style="padding: 32px 18px; text-align: center; color: #666;">
                <p style="font-weight: 800; color: #1a1a1a; margin-bottom: 6px;">Aucune discussion</p>
                <small>Vos échanges avec les acheteurs et vendeurs apparaîtront ici dès qu'un message est envoyé ou reçu.</small>
            </div>
        `;
        return;
    }

    filtered.forEach(chat => {
        const lastMsg = chat.messages.length > 0
            ? chat.messages[chat.messages.length - 1].text
            : 'Nouvelle discussion démarrée...';
        const lastTime = chat.messages.length > 0
            ? chat.messages[chat.messages.length - 1].time
            : '';
        const initial = chat.contactName.charAt(0).toUpperCase();

        const item = document.createElement('div');
        item.className = 'conv-item' + (chat.id === activeChatId ? ' active' : '');
        item.innerHTML = `
            <div class="conv-avatar">${initial}</div>
            <div class="conv-info">
                <div class="conv-top">
                    <strong>${chat.contactName}</strong>
                    <span class="conv-time">${lastTime}</span>
                </div>
                <div class="conv-ad-title">${chat.adTitle}</div>
                <div class="conv-preview" style="display:flex; justify-content:space-between; align-items:center;">
                    <span>${lastMsg}</span>
                    ${chat.unread > 0 ? `<span style="background:#009444; color:#fff; border-radius:999px; padding:1px 7px; font-size:0.72rem; font-weight:800;">${chat.unread}</span>` : ''}
                </div>
            </div>
        `;

        item.addEventListener('click', () => openChat(chat.id));
        listEl.appendChild(item);
    });
}

// Ouvrir une discussion active à droite
function openChat(chatId) {
    activeChatId = chatId;
    const chat = conversations.find(c => c.id === chatId);
    if (!chat) return;

    // Marquer les messages comme lus
    if (chat.unread > 0) {
        chat.unread = 0;
        saveChats();
    }

    renderConversationsList();

    const headerEl = document.getElementById('chatHeader');
    const messagesBox = document.getElementById('chatMessages');
    const inputForm = document.getElementById('chatInputForm');

    if (headerEl) {
        headerEl.style.display = 'flex';
        headerEl.innerHTML = `
            <div class="chat-user-info">
                <div class="conv-avatar">${chat.contactName.charAt(0).toUpperCase()}</div>
                <div>
                    <strong>${chat.contactName}</strong>
                    <small style="color:#009444; display:block;">📍 ${chat.contactCity} · Contact sécurisé</small>
                </div>
            </div>
            <div class="chat-ad-badge">
                <strong>${chat.adTitle}</strong>
                <span>${chat.adPrice}</span>
            </div>
        `;
    }

    if (inputForm) inputForm.style.display = 'flex';

    if (messagesBox) {
        messagesBox.innerHTML = '';
        if (chat.messages.length === 0) {
            messagesBox.innerHTML = `<div style="text-align:center; color:#666; margin:auto; padding:20px;">Écrivez votre premier message à <strong>${chat.contactName}</strong> concernant <strong>${chat.adTitle}</strong>.</div>`;
        } else {
            chat.messages.forEach(m => {
                const bubble = document.createElement('div');
                bubble.className = 'msg-bubble ' + (m.sender === 'me' ? 'sent' : 'received');
                bubble.innerHTML = `
                    <p>${m.text}</p>
                    <span class="msg-time">${m.time}</span>
                `;
                messagesBox.appendChild(bubble);
            });
            messagesBox.scrollTop = messagesBox.scrollHeight;
        }
    }
}

// Envoi d'un message réel
const chatForm = document.getElementById('chatInputForm');
const chatInput = document.getElementById('chatMessageInput');

if (chatForm && chatInput) {
    chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = chatInput.value.trim();
        if (!text || !activeChatId) return;

        const chat = conversations.find(c => c.id === activeChatId);
        if (!chat) return;

        const now = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
        chat.messages.push({ sender: 'me', text, time: now });
        saveChats();

        chatInput.value = '';
        openChat(activeChatId);
    });
}

// Barre de recherche dans les discussions
const searchConvInput = document.getElementById('searchConvInput');
if (searchConvInput) {
    searchConvInput.addEventListener('input', (e) => {
        renderConversationsList(e.target.value);
    });
}

// État initial : si une discussion est sélectionnée on l'ouvre, sinon écran vide propre
renderConversationsList();
if (activeChatId) {
    openChat(activeChatId);
} else {
    const headerEl = document.getElementById('chatHeader');
    const messagesBox = document.getElementById('chatMessages');
    const inputForm = document.getElementById('chatInputForm');
    if (headerEl) headerEl.style.display = 'none';
    if (inputForm) inputForm.style.display = 'none';
    if (messagesBox) {
        messagesBox.innerHTML = `
            <div style="margin:auto; text-align:center; color:#666; padding:30px;">
                <span style="font-size:2.5rem;">💬</span>
                <h3 style="color:#1a1a1a; margin:10px 0 6px 0;">Votre messagerie sécurisée</h3>
                <p style="font-size:0.9rem;">Sélectionnez une discussion ou cliquez sur <strong>Message</strong> sur une annonce pour contacter un vendeur.</p>
            </div>
        `;
    }
}
updateGlobalUnreadBadge();
