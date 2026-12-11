const currentUser = JSON.parse(localStorage.getItem('gsd_user'));
if (!currentUser) {
    window.location.replace('../page%20connexion/login.html');
}

const storageKey = 'gsd_chats_' + (currentUser.email || currentUser.firstName);
let conversations = JSON.parse(localStorage.getItem(storageKey)) || [];
let activeChatId = null;

// Vérifier si on arrive depuis le bouton "Message" d'une annonce
const chatContext = JSON.parse(localStorage.getItem('gsd_chat_context'));
if (chatContext) {
    localStorage.removeItem('gsd_chat_context');
    let existing = conversations.find(c => String(c.adId) === String(chatContext.adId) && c.contactName === chatContext.sellerName);

    if (!existing) {
        existing = {
            id: 'chat_' + Date.now(),
            adId: chatContext.adId,
            adTitle: chatContext.adTitle,
            rawPrice: Number(chatContext.adPrice) || 0,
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
    document.querySelectorAll('.msg-unread-badge').forEach(badge => {
        if (totalUnread > 0) {
            badge.textContent = totalUnread;
            badge.style.display = 'flex';
        } else {
            badge.style.display = 'none';
        }
    });
}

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
            <div style="padding: 36px 18px; text-align: center; color: #666;">
                <p style="font-weight: 800; color: #1a1a1a; margin-bottom: 6px;">Aucune discussion</p>
                <small>Vos messages avec les acheteurs et vendeurs apparaîtront ici dès qu'un échange démarre.</small>
            </div>
        `;
        return;
    }

    filtered.forEach(chat => {
        const lastMsg = chat.messages.length > 0 ? chat.messages[chat.messages.length - 1].text : 'Nouvelle discussion...';
        const lastTime = chat.messages.length > 0 ? chat.messages[chat.messages.length - 1].time : '';
        const item = document.createElement('div');
        item.className = 'conv-item' + (chat.id === activeChatId ? ' active' : '');
        item.innerHTML = `
            <div class="conv-avatar">${chat.contactName.charAt(0).toUpperCase()}</div>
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

function sendMessageInChat(chatId, text) {
    const chat = conversations.find(c => c.id === chatId);
    if (!chat) return;

    const now = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    chat.messages.push({ sender: 'me', text, time: now });
    saveChats();
    openChat(chatId);

    // Réponse réaliste du vendeur après 1,5 seconde (comme sur Vinted / Leboncoin)
    setTimeout(() => {
        const replyTime = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
        let replyText = `Bonjour ! Merci pour votre message concernant "${chat.adTitle}". L'article est toujours disponible à ${chat.contactCity}.`;
        if (text.includes('-10%') || text.includes('-20%')) {
            replyText = `Bonjour ! J'ai bien reçu votre proposition de prix pour "${chat.adTitle}". On peut en discuter, quand souhaitez-vous le voir à ${chat.contactCity} ?`;
        }
        chat.messages.push({ sender: 'them', text: replyText, time: replyTime });

        // Si l'utilisateur n'est plus sur cette discussion, on incrémente le compteur non lu !
        if (activeChatId !== chatId) {
            chat.unread = (chat.unread || 0) + 1;
        }
        saveChats();
        renderConversationsList();
        if (activeChatId === chatId) openChat(chatId);
    }, 1500);
}

function openChat(chatId) {
    activeChatId = chatId;
    const chat = conversations.find(c => c.id === chatId);
    if (!chat) return;

    if (chat.unread > 0) {
        chat.unread = 0;
        saveChats();
    }

    renderConversationsList();

    const headerEl = document.getElementById('chatHeader');
    const messagesBox = document.getElementById('chatMessages');
    const inputForm = document.getElementById('chatInputForm');
    const offerBar = document.getElementById('offerPillsBar');

    if (headerEl) {
        headerEl.style.display = 'flex';
        headerEl.innerHTML = `
            <div class="chat-user-info">
                <div class="conv-avatar">${chat.contactName.charAt(0).toUpperCase()}</div>
                <div>
                    <strong>${chat.contactName}</strong>
                    <small style="color:#009444; display:block;">📍 ${chat.contactCity} · En ligne</small>
                </div>
            </div>
            <div class="chat-ad-badge">
                <strong>${chat.adTitle}</strong>
                <span>${chat.adPrice}</span>
            </div>
        `;
    }

    // Boutons rapides de négociation (Prix affiché, -10%, -20%)
    if (offerBar && chat.rawPrice > 0) {
        const p100 = chat.rawPrice;
        const p90 = Math.round(chat.rawPrice * 0.9);
        const p80 = Math.round(chat.rawPrice * 0.8);

        offerBar.style.display = 'flex';
        offerBar.innerHTML = `
            <button type="button" class="offer-pill-btn" data-msg="Bonjour, votre article « ${chat.adTitle} » est-il toujours disponible à ${p100.toLocaleString('fr-FR')} GNF ?">
                Disponible à ${p100.toLocaleString('fr-FR')} GNF ?
            </button>
            <button type="button" class="offer-pill-btn" data-msg="Bonjour, je vous fais une offre à ${p90.toLocaleString('fr-FR')} GNF (-10%) pour « ${chat.adTitle} ».">
                Offre -10% (${p90.toLocaleString('fr-FR')} GNF)
            </button>
            <button type="button" class="offer-pill-btn" data-msg="Bonjour, seriez-vous d'accord pour ${p80.toLocaleString('fr-FR')} GNF (-20%) ?">
                Offre -20% (${p80.toLocaleString('fr-FR')} GNF)
            </button>
        `;

        offerBar.querySelectorAll('.offer-pill-btn').forEach(btn => {
            btn.addEventListener('click', () => sendMessageInChat(chat.id, btn.dataset.msg));
        });
    }

    if (inputForm) inputForm.style.display = 'flex';

    if (messagesBox) {
        messagesBox.innerHTML = '';
        if (chat.messages.length === 0) {
            messagesBox.innerHTML = `<div style="margin:auto; text-align:center; color:#666; padding:20px;">Choisissez une offre rapide ci-dessous ou écrivez votre message à <strong>${chat.contactName}</strong>.</div>`;
        } else {
            chat.messages.forEach(m => {
                const bubble = document.createElement('div');
                bubble.className = 'msg-bubble ' + (m.sender === 'me' ? 'sent' : 'received');
                bubble.innerHTML = `<p>${m.text}</p><span class="msg-time">${m.time}</span>`;
                messagesBox.appendChild(bubble);
            });
            messagesBox.scrollTop = messagesBox.scrollHeight;
        }
    }
}

const chatForm = document.getElementById('chatInputForm');
const chatInput = document.getElementById('chatMessageInput');
if (chatForm && chatInput) {
    chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = chatInput.value.trim();
        if (!text || !activeChatId) return;
        chatInput.value = '';
        sendMessageInChat(activeChatId, text);
    });
}

const searchConvInput = document.getElementById('searchConvInput');
if (searchConvInput) {
    searchConvInput.addEventListener('input', (e) => renderConversationsList(e.target.value));
}

renderConversationsList();
if (activeChatId) {
    openChat(activeChatId);
} else {
    if (document.getElementById('chatHeader')) document.getElementById('chatHeader').style.display = 'none';
    if (document.getElementById('chatInputForm')) document.getElementById('chatInputForm').style.display = 'none';
    if (document.getElementById('offerPillsBar')) document.getElementById('offerPillsBar').style.display = 'none';
    const messagesBox = document.getElementById('chatMessages');
    if (messagesBox) {
        messagesBox.innerHTML = `
            <div style="margin:auto; text-align:center; color:#666; padding:30px;">
                <span style="font-size:2.5rem;">💬</span>
                <h3 style="color:#1a1a1a; margin:10px 0 6px 0;">Aucun message pour le moment</h3>
                <p style="font-size:0.9rem;">Cliquez sur <strong>Message</strong> sur une annonce pour discuter ou faire une offre de prix.</p>
            </div>
        `;
    }
}
    if (inputForm) inputForm.style.display = 'flex';

    if (messagesBox) {
        messagesBox.innerHTML = '';
        if (chat.messages.length === 0) {
            messagesBox.innerHTML = '<div style="margin:auto; text-align:center; color:#666; padding:20px;">Choisissez une offre rapide ci-dessous ou écrivez votre message à <strong>' + chat.contactName + '</strong>.</div>';
        } else {
            chat.messages.forEach(m => {
                const bubble = document.createElement('div');
                bubble.className = 'msg-bubble ' + (m.sender === 'me' ? 'sent' : 'received');
                bubble.innerHTML = '<p>' + m.text + '</p><span class="msg-time">' + m.time + '</span>';
                messagesBox.appendChild(bubble);
            });
            messagesBox.scrollTop = messagesBox.scrollHeight;
        }
    }
}

const chatForm = document.getElementById('chatInputForm');
const chatInput = document.getElementById('chatMessageInput');
if (chatForm && chatInput) {
    chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = chatInput.value.trim();
        if (!text || !activeChatId) return;
        chatInput.value = '';
        sendMessageInChat(activeChatId, text);
    });
}

const searchConvInput = document.getElementById('searchConvInput');
if (searchConvInput) {
    searchConvInput.addEventListener('input', (e) => renderConversationsList(e.target.value));
}

renderConversationsList();
if (activeChatId) {
    openChat(activeChatId);
} else {
    if (document.getElementById('chatHeader')) document.getElementById('chatHeader').style.display = 'none';
    if (document.getElementById('chatInputForm')) document.getElementById('chatInputForm').style.display = 'none';
    if (document.getElementById('offerPillsBar')) document.getElementById('offerPillsBar').style.display = 'none';
    const messagesBox = document.getElementById('chatMessages');
    if (messagesBox) {
        messagesBox.innerHTML =
            '<div style="margin:auto; text-align:center; color:#666; padding:30px;">' +
                '<span style="font-size:2.5rem;">💬</span>' +
                '<h3 style="color:#1a1a1a; margin:10px 0 6px 0;">Aucun message pour le moment</h3>' +
                '<p style="font-size:0.9rem;">Cliquez sur <strong>Message</strong> sur une annonce pour discuter ou faire une offre de prix.</p>' +
            '</div>';
    }
}

updateGlobalUnreadBadge();
