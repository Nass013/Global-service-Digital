const currentUser = JSON.parse(localStorage.getItem('gsd_user'));
if (!currentUser) {
    window.location.replace('../page%20connexion/login.html');
}

const storageKey = 'gsd_chats_' + (currentUser.email || currentUser.firstName);
let conversations = JSON.parse(localStorage.getItem(storageKey)) || [];
let activeChatId = null;

const trashSvgIcon = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>';

// Récupérer le contexte quand on clique sur "Message" depuis une annonce
const rawContext = localStorage.getItem('gsd_chat_context');
if (rawContext) {
    localStorage.removeItem('gsd_chat_context');
    const ctx = JSON.parse(rawContext);
    const priceNum = Number(String(ctx.adPrice || 0).replace(/[^\d]/g, '')) || 0;
    let existing = conversations.find(c => String(c.adId) === String(ctx.adId) && c.contactName === ctx.sellerName);

    if (!existing) {
        existing = {
            id: 'chat_' + Date.now(),
            adId: ctx.adId,
            adTitle: ctx.adTitle,
            rawPrice: priceNum,
            adPrice: priceNum.toLocaleString('fr-FR') + ' GNF',
            contactName: ctx.sellerName,
            contactAvatar: ctx.sellerAvatar || '',
            contactCity: ctx.sellerCity || 'Guinée',
            offerChosen: false,
            unread: 0,
            messages: []
        };
        conversations.unshift(existing);
    } else {
        existing.rawPrice = priceNum;
        existing.adPrice = priceNum.toLocaleString('fr-FR') + ' GNF';
        existing.contactAvatar = ctx.sellerAvatar || existing.contactAvatar;
        if (existing.messages.length === 0) existing.offerChosen = false;
    }
    saveChats();
    activeChatId = existing.id;
}

function saveChats() {
    localStorage.setItem(storageKey, JSON.stringify(conversations));
    updateGlobalUnreadBadge();
}

function deleteConversation(chatId) {
    if (!confirm('Voulez-vous vraiment supprimer cette discussion ?')) return;
    conversations = conversations.filter(c => c.id !== chatId);
    saveChats();

    if (activeChatId === chatId) {
        activeChatId = null;
        if (document.getElementById('chatHeader')) document.getElementById('chatHeader').style.display = 'none';
        if (document.getElementById('chatInputForm')) document.getElementById('chatInputForm').style.display = 'none';
        const messagesBox = document.getElementById('chatMessages');
        if (messagesBox) {
            messagesBox.innerHTML = '<div style="margin:auto; text-align:center; color:#666; padding:30px;"><span style="font-size:2.5rem;">💬</span><h3 style="color:#1a1a1a; margin:10px 0 6px 0;">Discussion supprimée</h3><p style="font-size:0.9rem;">Sélectionnez une autre discussion à gauche ou cliquez sur <strong>Message</strong> sur une annonce.</p></div>';
        }
    }
    renderConversationsList();
}

function updateGlobalUnreadBadge() {
    const totalUnread = conversations.reduce((sum, c) => sum + (c.unread || 0), 0);
    document.querySelectorAll('.msg-unread-badge').forEach(badge => {
        badge.textContent = totalUnread;
        badge.style.display = totalUnread > 0 ? 'flex' : 'none';
    });
}

function getAvatarHtml(name, avatarUrl) {
    let finalUrl = avatarUrl || '';
    if (!finalUrl) {
        try {
            const u = JSON.parse(localStorage.getItem('gsd_user') || 'null');
            if (u) {
                const myPseudo = u.lastName ? u.firstName + '_' + u.lastName.charAt(0).toUpperCase() : u.firstName;
                if (myPseudo === name && u.avatarUrl) {
                    finalUrl = u.avatarUrl;
                }
            }
            if (!finalUrl) {
                const allAds = JSON.parse(localStorage.getItem('gsd_all_ads') || '[]');
                const sellerAd = allAds.find(a => a.sellerName === name && a.sellerAvatar);
                if (sellerAd) finalUrl = sellerAd.sellerAvatar;
            }
        } catch (e) {}
    }
    return finalUrl ? '<img src="' + finalUrl + '" alt="' + (name || '') + '">' : (name || 'U').charAt(0).toUpperCase();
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
        const lastMsg = lastObj ? lastObj.text : 'Faites une offre au vendeur...';
        const lastTime = lastObj ? lastObj.time : '';
        const item = document.createElement('div');
        item.className = 'conv-item' + (chat.id === activeChatId ? ' active' : '');
        item.innerHTML =
            '<div class="conv-avatar">' + getAvatarHtml(chat.contactName, chat.contactAvatar) + '</div>' +
            '<div class="conv-info">' +
                '<div class="conv-top"><strong>' + chat.contactName + '</strong><span class="conv-time">' + lastTime + '</span></div>' +
                '<div class="conv-ad-title">' + chat.adTitle + '</div>' +
                '<div class="conv-preview">' + lastMsg + '</div>' +
            '</div>' +
            '<button type="button" class="btn-delete-conv-mini" title="Supprimer la discussion">' + trashSvgIcon + '</button>';

        item.querySelector('.btn-delete-conv-mini').addEventListener('click', (e) => {
            e.stopPropagation();
            deleteConversation(chat.id);
        });
        item.addEventListener('click', () => openChat(chat.id));
        listEl.appendChild(item);
    });
}

function sendMessageInChat(chatId, text, isOffer = false) {
    const chat = conversations.find(c => c.id === chatId);
    if (!chat) return;

    if (isOffer) chat.offerChosen = true;

    const now = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    chat.messages.push({ sender: 'me', text, time: now });
    saveChats();
    openChat(chatId);

    // Une seule réponse automatique après le choix de l'offre, ensuite discussion libre
    if (isOffer) {
        setTimeout(() => {
            const replyTime = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
            const replyText = 'Bonjour ! J\'ai bien reçu votre proposition pour « ' + chat.adTitle + ' ». On peut en discuter ici par message !';

            chat.messages.push({ sender: 'them', text: replyText, time: replyTime });
            if (activeChatId !== chatId) chat.unread = (chat.unread || 0) + 1;
            saveChats();
            renderConversationsList();
            if (activeChatId === chatId) openChat(chatId);
        }, 1200);
    }
}
function getRealTimeStatusHtml(contactName) {
    const pres = JSON.parse(localStorage.getItem('gsd_presence')) || {};
    const info = pres[contactName];

    // Si l'utilisateur est connecté et actif il y a moins de 30 secondes
    if (info && info.online && (Date.now() - info.lastSeen < 30000)) {
        return '<span style="color:#009444; font-weight:700;">🟢 En ligne</span>';
    }

    // Sinon, calculer depuis combien de temps il est hors ligne
    const lastTime = info && info.lastSeen ? info.lastSeen : (Date.now() - 180000);
    const diffMin = Math.max(1, Math.floor((Date.now() - lastTime) / 60000));

    let label = `Hors ligne depuis ${diffMin} min`;
    if (diffMin >= 60) {
        const hours = Math.floor(diffMin / 60);
        label = `Hors ligne depuis ${hours} h`;
    }
    return `<span style="color:#777777; font-weight:600;">⚪ ${label}</span>`;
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

    if (headerEl) {
        headerEl.style.display = 'flex';
        headerEl.innerHTML =
            '<div class="chat-user-info" id="openContactProfile" style="cursor:pointer;" title="Voir le profil public">' +
                '<div class="conv-avatar">' + getAvatarHtml(chat.contactName, chat.contactAvatar) + '</div>' +
                '<div><strong>' + chat.contactName + '</strong><small id="liveContactStatus" style="display:block; margin-top:2px;">' + getRealTimeStatusHtml(chat.contactName) + '</small></div>' +
            '</div>' +
            '<div class="chat-header-right">' +
                '<button type="button" class="btn-delete-chat-header" id="deleteActiveChatBtn" style="display:inline-flex;align-items:center;gap:6px;">' + trashSvgIcon + ' Supprimer</button>' +
            '</div>';

        document.getElementById('openContactProfile').addEventListener('click', () => {
            localStorage.setItem('gsd_public_seller', JSON.stringify({
                name: chat.contactName,
                avatar: chat.contactAvatar,
                city: chat.contactCity
            }));
            window.location.href = '../compte/profil-public.html';
        });
        document.getElementById('deleteActiveChatBtn').addEventListener('click', () => deleteConversation(chat.id));
    }

    if (inputForm) inputForm.style.display = 'flex';

    if (messagesBox) {
        messagesBox.innerHTML = '';

            const numericRawPrice = Number(String(chat.rawPrice || chat.adPrice || 0).replace(/[^\d]/g, '')) || 0;
            if ((!chat.offerChosen || (chat.messages && chat.messages.length === 0)) && numericRawPrice > 0) {
            chat.rawPrice = numericRawPrice;
            const p100 = numericRawPrice;
            const p90 = Math.round(numericRawPrice * 0.9);

            const p80 = Math.round(chat.rawPrice * 0.8);

            const offerCard = document.createElement('div');
            offerCard.className = 'single-offer-card';
            offerCard.innerHTML =
                '<h4>💰 Choisissez une offre pour démarrer la discussion :</h4>' +
                '<div class="offer-choices-list">' +
                    '<button type="button" class="offer-choice-btn" data-offer="Bonjour, votre article « ' + chat.adTitle + ' » est-il disponible au prix affiché de ' + p100.toLocaleString('fr-FR') + ' GNF ?"><span>Prix affiché (100%)</span><strong>' + p100.toLocaleString('fr-FR') + ' GNF</strong></button>' +
                    '<button type="button" class="offer-choice-btn" data-offer="Bonjour, je vous fais une offre à ' + p90.toLocaleString('fr-FR') + ' GNF (-10%) pour « ' + chat.adTitle + ' »."><span>Offre -10%</span><strong>' + p90.toLocaleString('fr-FR') + ' GNF</strong></button>' +
                    '<button type="button" class="offer-choice-btn" data-offer="Bonjour, seriez-vous d\'accord pour ' + p80.toLocaleString('fr-FR') + ' GNF (-20%) pour « ' + chat.adTitle + ' » ?"><span>Offre -20%</span><strong>' + p80.toLocaleString('fr-FR') + ' GNF</strong></button>' +
                '</div>';

            offerCard.querySelectorAll('.offer-choice-btn').forEach(btn => {
                btn.addEventListener('click', () => sendMessageInChat(chat.id, btn.dataset.offer, true));
            });
            messagesBox.appendChild(offerCard);
        }

        chat.messages.forEach(m => {
            const bubble = document.createElement('div');
            bubble.className = 'msg-bubble ' + (m.sender === 'me' ? 'sent' : 'received');
            bubble.innerHTML = '<p>' + m.text + '</p><span class="msg-time">' + m.time + '</span>';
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
        sendMessageInChat(activeChatId, text, false);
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
    const messagesBox = document.getElementById('chatMessages');
    if (messagesBox) {
        messagesBox.innerHTML =
            '<div style="margin:auto; text-align:center; color:#666; padding:30px;">' +
                '<span style="font-size:2.5rem;">💬</span>' +
                '<h3 style="color:#1a1a1a; margin:10px 0 6px 0;">Aucun message pour le moment</h3>' +
                '<p style="font-size:0.9rem;">Cliquez sur <strong>Message</strong> sur une annonce pour envoyer une offre au vendeur.</p>' +
            '</div>';
    }
}
// Actualiser le statut En ligne / Hors ligne en temps réel toutes les 5 secondes
setInterval(() => {
    const statusEl = document.getElementById('liveContactStatus');
    if (statusEl && activeChatId) {
        const chat = conversations.find(c => c.id === activeChatId);
        if (chat) statusEl.innerHTML = getRealTimeStatusHtml(chat.contactName);
    }
}, 5000);

updateGlobalUnreadBadge();
