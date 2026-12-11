const currentUser = JSON.parse(localStorage.getItem('gsd_user'));
if (!currentUser) {
    window.location.replace('../page%20connexion/login.html');
}

const storageKey = 'gsd_chats_' + (currentUser.email || currentUser.firstName);
let conversations = JSON.parse(localStorage.getItem(storageKey)) || [];
let activeChatId = null;

// Récupérer l'annonce depuis laquelle on a cliqué sur "Message"
const rawContext = localStorage.getItem('gsd_chat_context');
if (rawContext) {
    localStorage.removeItem('gsd_chat_context');
    const ctx = JSON.parse(rawContext);
    let existing = conversations.find(c => String(c.adId) === String(ctx.adId) && c.contactName === ctx.sellerName);

    if (!existing) {
        const priceNum = Number(ctx.adPrice) || 0;
        const p90 = Math.round(priceNum * 0.9).toLocaleString('fr-FR');
        const p80 = Math.round(priceNum * 0.8).toLocaleString('fr-FR');

        existing = {
            id: 'chat_' + Date.now(),
            adId: ctx.adId,
            adTitle: ctx.adTitle,
            rawPrice: priceNum,
            adPrice: priceNum.toLocaleString('fr-FR') + ' GNF',
            contactName: ctx.sellerName,
            contactCity: ctx.sellerCity || 'Guinée',
            unread: 0,
            messages: [
                {
                    sender: 'system',
                    text: `💡 Négociation rapide pour « ${ctx.adTitle} » (${priceNum.toLocaleString('fr-FR')} GNF) : choisissez une offre à -10% (${p90} GNF), -20% (${p80} GNF) ou écrivez directement au vendeur.`,
                    time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
                }
            ]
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
        listEl.innerHTML = '<div style="padding:36px 18px; text-align:center; color:#666;"><strong>Aucune discussion</strong><br><small>Vos échanges apparaîtront ici dès qu\'un message est envoyé.</small></div>';
        return;
    }

    filtered.forEach(chat => {
        const lastObj = chat.messages[chat.messages.length - 1];
        const lastMsg = lastObj ? lastObj.text : 'Nouvelle discussion';
        const lastTime = lastObj ? lastObj.time : '';
        const item = document.createElement('div');
        item.className = 'conv-item' + (chat.id === activeChatId ? ' active' : '');
        item.innerHTML =
            '<div class="conv-avatar">' + chat.contactName.charAt(0).toUpperCase() + '</div>' +
            '<div class="conv-info">' +
                '<div class="conv-top"><strong>' + chat.contactName + '</strong><span class="conv-time">' + lastTime + '</span></div>' +
                '<div class="conv-ad-title">' + chat.adTitle + '</div>' +
                '<div class="conv-preview">' + lastMsg.slice(0, 42) + '...</div>' +
            '</div>';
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

    setTimeout(() => {
        const replyTime = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
        const replyText = (text.includes('-10%') || text.includes('-20%'))
            ? `Bonjour ! J'ai bien reçu votre offre pour « ${chat.adTitle} ». On peut en discuter à ${chat.contactCity}, quand êtes-vous disponible ?`
            : `Bonjour ! Merci pour votre message. « ${chat.adTitle} » est toujours disponible à ${chat.contactCity}.`;

        chat.messages.push({ sender: 'them', text: replyText, time: replyTime });
        if (activeChatId !== chatId) chat.unread = (chat.unread || 0) + 1;
        saveChats();
        renderConversationsList();
        if (activeChatId === chatId) openChat(chatId);
    }, 1200);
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
        headerEl.innerHTML =
            '<div class="chat-user-info">' +
                '<div class="conv-avatar">' + chat.contactName.charAt(0).toUpperCase() + '</div>' +
                '<div><strong>' + chat.contactName + '</strong><small style="color:#009444;display:block;">📍 ' + chat.contactCity + ' · En ligne</small></div>' +
            '</div>' +
            '<div class="chat-ad-badge"><strong>' + chat.adTitle + '</strong><span>' + chat.adPrice + '</span></div>';
    }

    if (offerBar && chat.rawPrice > 0) {
        const p100 = chat.rawPrice;
        const p90 = Math.round(chat.rawPrice * 0.9);
        const p80 = Math.round(chat.rawPrice * 0.8);
        offerBar.style.display = 'flex';
        offerBar.innerHTML =
            '<button type="button" class="offer-pill-btn" data-msg="Bonjour, « ' + chat.adTitle + ' » est-il disponible à ' + p100.toLocaleString('fr-FR') + ' GNF ?">Prix affiché (' + p100.toLocaleString('fr-FR') + ' GNF)</button>' +
            '<button type="button" class="offer-pill-btn" data-msg="Bonjour, je vous propose ' + p90.toLocaleString('fr-FR') + ' GNF (-10%) pour « ' + chat.adTitle + ' ».">Offre -10% (' + p90.toLocaleString('fr-FR') + ' GNF)</button>' +
            '<button type="button" class="offer-pill-btn" data-msg="Bonjour, seriez-vous d\'accord pour ' + p80.toLocaleString('fr-FR') + ' GNF (-20%) ?">Offre -20% (' + p80.toLocaleString('fr-FR') + ' GNF)</button>';

        offerBar.querySelectorAll('.offer-pill-btn').forEach(btn => {
            btn.addEventListener('click', () => sendMessageInChat(chat.id, btn.dataset.msg));
        });
    }

    if (inputForm) inputForm.style.display = 'flex';

    if (messagesBox) {
        messagesBox.innerHTML = '';
        chat.messages.forEach(m => {
            const bubble = document.createElement('div');
            if (m.sender === 'system') {
                bubble.style.cssText = 'background:#eef9f2; border:1px solid #ccebd8; color:#005c2a; padding:12px 16px; border-radius:12px; font-size:0.86rem; margin-bottom:10px; align-self:center; max-width:85%; text-align:center;';
                bubble.innerHTML = m.text;
            } else {
                bubble.className = 'msg-bubble ' + (m.sender === 'me' ? 'sent' : 'received');
                bubble.innerHTML = '<p>' + m.text + '</p><span class="msg-time">' + m.time + '</span>';
            }
            messagesBox.appendChild(bubble);
        });
        messagesBox.scrollTop = messagesBox.scrollHeight;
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

renderConversationsList();
if (activeChatId) {
    openChat(activeChatId);
} else {
    const messagesBox = document.getElementById('chatMessages');
    if (messagesBox) {
        messagesBox.innerHTML = '<div style="margin:auto; text-align:center; color:#666; padding:30px;"><span style="font-size:2.5rem;">💬</span><h3 style="color:#1a1a1a; margin:10px 0 6px 0;">Aucun message pour le moment</h3><p style="font-size:0.9rem;">Cliquez sur <strong>Message</strong> sur une annonce pour discuter ou faire une offre de prix.</p></div>';
    }
}
updateGlobalUnreadBadge();
