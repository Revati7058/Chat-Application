document.addEventListener('DOMContentLoaded', () => {
    // Splash Screen logic
    const splashScreen = document.getElementById('splashScreen');
    const toastContainer = document.getElementById('toastContainer');
    const messageForm = document.getElementById('messageForm');
    const messageInput = document.getElementById('messageInput');
    const messagesContainer = document.getElementById('messagesContainer');
    const chatItems = document.querySelectorAll('.chat-item');
    const currentChatName = document.getElementById('currentChatName');
    const contactSearch = document.getElementById('contactSearch');
    const emojiBtn = document.getElementById('emojiBtn');
    const emojiPicker = document.getElementById('emojiPicker');
    const profileSidebar = document.getElementById('profileSidebar');
    const profileToggle = document.getElementById('profileToggle');
    const fileInput = document.getElementById('fileInput');
    const voiceBtn = document.getElementById('voiceBtn');
    const themeToggle = document.getElementById('themeToggle');
    const exportBtn = document.getElementById('exportBtn');

    // WhatsApp Phase 6 Elements
    const searchBtn = document.getElementById('searchBtn');
    const inlineSearch = document.getElementById('inlineSearch');
    const inlineSearchInput = document.getElementById('inlineSearchInput');
    const closeSearch = document.getElementById('closeSearch');
    const replyPreview = document.getElementById('replyPreview');
    const replySender = document.getElementById('replySender');
    const replyText = document.getElementById('replyText');
    const cancelReply = document.getElementById('cancelReply');
    const starredList = document.getElementById('starredList');

    const settingsBtn = document.getElementById('settingsBtn');
    const settingsModal = document.getElementById('settingsModal');
    const closeSettings = document.getElementById('closeSettings');
    const addContactBtn = document.getElementById('addContactBtn');
    const addContactModal = document.getElementById('addContactModal');
    const closeAddContact = document.getElementById('closeAddContact');
    const saveContactBtn = document.getElementById('saveContactBtn');
    const newContactName = document.getElementById('newContactName');
    const newContactMsg = document.getElementById('newContactMsg');

    const userNameInput = document.getElementById('userNameInput');
    const userAboutInput = document.getElementById('userAboutInput');
    const userAvatarEdit = document.getElementById('userAvatarEdit');
    const saveProfileBtn = document.getElementById('saveProfileBtn');
    const clearChatsBtn = document.getElementById('clearChatsBtn');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const sidebar = document.querySelector('.sidebar');
    const readReceiptsToggle = document.getElementById('readReceiptsToggle');
    const notificationsToggle = document.getElementById('notificationsToggle');
    const soundsToggle = document.getElementById('soundsToggle');

    // State management
    let activeChatId = 'jane-doe';
    let currentReplyMsg = null;

    // User Profile State & Migration
    let rawProfile = JSON.parse(localStorage.getItem('nexchat_user_profile')) || {};
    let userProfile = {
        name: rawProfile.name || 'Admin User',
        about: rawProfile.about || 'Hey there! I am using AuraChat.',
        avatar: rawProfile.avatar || 'AD',
        readReceipts: rawProfile.readReceipts !== undefined ? rawProfile.readReceipts : true,
        notifications: rawProfile.notifications !== undefined ? rawProfile.notifications : true,
        sounds: rawProfile.sounds !== undefined ? rawProfile.sounds : true,
        pinnedChats: rawProfile.pinnedChats || [],
        theme: rawProfile.theme || 'royal'
    };

    function updateUIWithProfile() {
        userNameInput.value = userProfile.name;
        userAboutInput.value = userProfile.about;
        userAvatarEdit.textContent = userProfile.avatar;
        readReceiptsToggle.checked = userProfile.readReceipts;
        notificationsToggle.checked = userProfile.notifications;
        soundsToggle.checked = userProfile.sounds;
    }
    function applyTheme(theme) {
        document.body.setAttribute('data-theme', theme);
    }

    applyTheme(userProfile.theme);
    updateUIWithProfile();

    saveProfileBtn.onclick = () => {
        userProfile.name = userNameInput.value.trim() || 'Admin User';
        userProfile.about = userAboutInput.value.trim() || 'Available';
        userProfile.avatar = userProfile.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
        userProfile.readReceipts = readReceiptsToggle.checked;
        userProfile.notifications = notificationsToggle.checked;
        userProfile.sounds = soundsToggle.checked;

        userAvatarEdit.textContent = userProfile.avatar;
        localStorage.setItem('nexchat_user_profile', JSON.stringify(userProfile));
        showToast('System', 'Profile & Settings updated! ✅');
        settingsModal.classList.remove('active');
        renderSidebar(); // Refresh sidebar in case read receipts or pins changed
        loadChat(activeChatId);
    };

    settingsBtn.onclick = () => {
        updateUIWithProfile();
        settingsModal.classList.add('active');
    };

    closeSettings.onclick = () => settingsModal.classList.remove('active');
    window.onclick = (e) => { if (e.target === settingsModal) settingsModal.classList.remove('active'); };

    const defaultChats = {
        'jane-doe': [
            { id: 10, text: "Hey! How is the new AuraChat coming along?", type: "incoming", time: "10:00 AM", reactions: [], status: 'read', starred: false },
            { id: 11, text: "It's working great! The design is super smooth now.", type: "outgoing", time: "10:05 AM", reactions: [], status: 'read', starred: false }
        ],
        'aarav-sharma': [
            { id: 1, text: "Bhai, AuraChat ka glassmorphic design sach me amazing hai! 😍", type: "incoming", time: "10:30 AM", reactions: [], status: 'read', starred: false },
            { id: 101, text: "Bilkul! Especially the dark mode vibes... 🔥", type: "outgoing", time: "10:31 AM", reactions: [], status: 'read', starred: false },
            { id: 102, text: "Responsive bhi hai na, mobile pe mast chalta hai.", type: "incoming", time: "10:32 AM", reactions: [], status: 'read', starred: false }
        ],
        'ishita-verma': [
            { id: 2, text: "Hey! Did you see the new gradients? So premium! ✨", type: "incoming", time: "09:45 AM", reactions: [], status: 'read', starred: false },
            { id: 201, text: "Yes, I just noticed. Looks like a luxury app now. 💎", type: "outgoing", time: "09:46 AM", reactions: [], status: 'read', starred: false }
        ],
        'vihaan-gupta': [
            { id: 3, text: "Bhai, coding help chahiye thi. Free ho?", type: "incoming", time: "11:15 AM", reactions: [], status: 'read', starred: false },
            { id: 301, text: "Haan, bolo kya scene hai?", type: "outgoing", time: "11:16 AM", reactions: [], status: 'read', starred: false }
        ],
        'advait-singh': [
            { id: 4, text: "The reply feature is super smooth. Great work on the UI!", type: "incoming", time: "Yesterday", reactions: [], status: 'read', starred: false }
        ],
        'alice-luna': [
            { id: 50, text: "The Cyber theme is my absolute favorite! 🌈", type: "incoming", time: "02:15 PM", reactions: [], status: 'read', starred: false }
        ]
    };

    // To force refresh for the user, we will clear old storage if it doesn't match new structure
    if (!localStorage.getItem('nexchat_v3_refresh')) {
        localStorage.removeItem('nexchat_pro_messages');
        localStorage.removeItem('nexchat_ecosystem_v2');
        localStorage.setItem('nexchat_v3_refresh', 'true');
    }

    let chatData = JSON.parse(localStorage.getItem('nexchat_pro_messages')) || defaultChats;
    activeChatId = Object.keys(chatData)[0];

    // Ensure all default chats exist in merged data
    Object.keys(defaultChats).forEach(key => {
        if (!chatData[key]) chatData[key] = defaultChats[key];
    });
    saveToLocal();

    setTimeout(() => splashScreen.classList.add('fade-out'), 2000);

    function saveToLocal() {
        localStorage.setItem('nexchat_pro_messages', JSON.stringify(chatData));
    }

    function getTime() {
        return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    // Sound FX (Public Assets)
    const sounds = {
        sent: new Audio('https://assets.mixkit.co/active_storage/sfx/2354/2354-preview.mp3'),
        received: new Audio('https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3')
    };

    function playNotificationSound(type) {
        if (userProfile.sounds && sounds[type]) {
            sounds[type].currentTime = 0;
            sounds[type].play().catch(e => console.log("Audio play blocked"));
        }
    }

    function getSmartReply(userText) {
        const text = userText.trim();
        const lowerText = text.toLowerCase();

        // --- PRIORITY 1: Specific Intent Matching (Factual Accuracy) ---

        // 0. General Well-being (Kaisa hai / Theek)
        if (lowerText.includes('theek') || lowerText.includes('fine') || lowerText.includes('good')) {
            return "Sunkar achha laga! AuraChat me sab smooth chal raha hai na? 😊";
        }

        // Time Intent
        if (lowerText.includes('time') || lowerText.includes('waqt') || lowerText.includes('baje')) {
            const now = new Date();
            const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            return `Abhi toh exact ${timeStr} ho rahe hain. AuraChat hamesha on hai aapke liye! 🕒✨`;
        }

        // Identity / Bot Info Intent
        if (lowerText.includes('who are you') || lowerText.includes('kaun ho') || lowerText.includes('tera naam') || lowerText.includes('kaun hai')) {
            return "Main AuraChat ka Smart Assistant hoon! Mujhe Antigravity ne aapke chatting experience ko premium banane ke liye design kiya hai. 🤖💎";
        }

        // 3. Activity Intent (What are you doing?) - Priority Check
        if (lowerText.includes('kar rha') || lowerText.includes('kar rhe') || lowerText.includes('doing')) {
            return "Main toh bas aapke messages ka intezar kar raha hoon aur AuraChat ko smooth chala raha hoon! Aap batayiye kya chal raha hai? 😊";
        }

        // 4. App Features / Info Intent
        if (lowerText.includes('nexchat') || lowerText.includes('feature') || lowerText.includes('option') || (lowerText.includes('kya') && (lowerText.includes('hai') || lowerText.includes('h')))) {
            return "AuraChat ek luxury messaging platform hai. Isme aapko glassmorphic design, dynamic sidebar, custom settings, aur smart bot replies milte hain! 🚀";
        }

        const responses = {
            greetings: {
                keywords: ['hi', 'hello', 'hey', 'namaste', 'asalam', 'kaisa', 'kaise'],
                replies: [
                    "Hello! Kaise hain aap? 😊",
                    "Hi there! Hope you're having a great day.",
                    "Namaste! AuraChat me aapka swagat hai.",
                    "Hey! Main aapki kaise help kar sakta hoon?"
                ]
            },
            appreciation: {
                keywords: ['wow', 'cool', 'nice', 'great', 'achha', 'mast', 'amazing', 'professional'],
                replies: [
                    "Shukriya! ✨",
                    "Thanks! Hum AuraChat ko premium rakhne ki poori koshish karte hain.",
                    "Glad you like it! It feels premium, doesn't it? 💎",
                    "Sahi me? Thank you so much! 😊"
                ]
            },
            help: {
                keywords: ['help', 'madad'],
                replies: [
                    "Main aapki chat summaries, features guide aur general baaton me help kar sakta hoon. Poochiye kya puchna hai?",
                    "Don't worry, main yahan hoon! Aap messages bhej sakte hain, settings change kar sakte hain, ya nayi chats add kar sakte hain. 🛠️"
                ]
            },
            fallback: [
                "Hmm, interesting point! 🤔",
                "Bilkul sahi kaha apne.",
                "Sahi baat hai! Waise AuraChat ka glassmorphic design kaisa laga?",
                "Interesting... Tell me more!",
                "Ji bilkul! Iske baare me main aur jan-na chahunga. 🚀"
            ]
        };

        for (const category in responses) {
            if (category === 'fallback') continue;
            if (responses[category].keywords.some(kw => lowerText.includes(kw))) {
                const pool = responses[category].replies;
                return pool[Math.floor(Math.random() * pool.length)];
            }
        }

        return responses.fallback[Math.floor(Math.random() * responses.fallback.length)];
    }

    function showTyping(visible) {
        const indicator = document.getElementById('typingIndicator');
        if (visible) indicator.classList.add('active');
        else indicator.classList.remove('active');
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    // Toast Notification System
    function showToast(sender, text) {
        const toast = document.createElement('div');
        toast.className = 'toast';
        const icon = sender === 'System' ? '⚡' : '💬';
        toast.innerHTML = `<span style="font-size: 1.4rem;">${icon}</span> 
                           <div>
                               <strong style="color: var(--accent); display: block; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 1px;">${sender}</strong>
                               <span style="font-size: 0.95rem; opacity: 0.9;">${text}</span>
                           </div>`;
        toastContainer.appendChild(toast);
        setTimeout(() => {
            toast.classList.add('fade-out');
            setTimeout(() => toast.remove(), 400);
        }, 3000);
    }

    function appendMessage(msgObj, type) {
        const { id, text, time, media, reactions = [], status = 'sent', starred = false, replyTo = null } = msgObj;
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message', type);
        messageDiv.setAttribute('data-id', id);

        const content = document.createElement('div');

        // Quoted message in the bubble
        if (replyTo) {
            const quoteDiv = document.createElement('div');
            quoteDiv.className = 'quote-container';
            quoteDiv.innerHTML = `<span class="quote-sender">${replyTo.sender}</span>${replyTo.text}`;
            quoteDiv.onclick = () => {
                const target = document.querySelector(`.message[data-id="${replyTo.id}"]`);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                    target.classList.add('highlighted');
                    setTimeout(() => target.classList.remove('highlighted'), 2000);
                }
            };
            content.appendChild(quoteDiv);
        }

        if (media && media.type === 'image') {
            const img = document.createElement('img');
            img.src = media.url;
            img.style.maxWidth = '100%';
            img.style.borderRadius = '12px';
            img.style.marginBottom = '8px';
            content.appendChild(img);
        } else if (media && media.type === 'audio') {
            const audioUI = document.createElement('div');
            audioUI.className = 'audio-msg';
            audioUI.innerHTML = `<span>▶️</span><div class="wave"></div><span>0:15</span>`;
            content.appendChild(audioUI);
        }

        if (text) {
            const textDiv = document.createElement('div');
            textDiv.textContent = text;
            content.appendChild(textDiv);
        }

        // Reactions Container
        const reactionsBar = document.createElement('div');
        reactionsBar.className = 'reactions-bar';
        reactions.forEach(r => {
            const pill = document.createElement('span');
            pill.className = 'reaction-pill';
            pill.textContent = r;
            reactionsBar.appendChild(pill);
        });
        content.appendChild(reactionsBar);

        const info = document.createElement('div');
        info.className = 'message-info';

        if (starred) {
            const star = document.createElement('span');
            star.textContent = '⭐';
            star.style.fontSize = '0.7rem';
            star.style.marginRight = '4px';
            info.appendChild(star);
        }

        const timeSpan = document.createElement('span');
        timeSpan.textContent = time;
        info.appendChild(timeSpan);

        if (type === 'outgoing') {
            const tick = document.createElement('span');
            tick.className = `status-icon ${status}`;
            const tickIcon = status === 'sent' ? '✓' : '✓✓';
            tick.innerHTML = userProfile.readReceipts ? tickIcon : '';
            info.appendChild(tick);

            // Transition status simulation
            if (status === 'sent') {
                setTimeout(() => {
                    tick.className = 'status-icon delivered';
                    tick.innerHTML = userProfile.readReceipts ? '✓✓' : '';
                    msgObj.status = 'delivered';
                    saveToLocal();
                    setTimeout(() => {
                        tick.className = 'status-icon read';
                        msgObj.status = 'read';
                        saveToLocal();
                    }, 2000);
                }, 1000);
            }
        }

        messageDiv.appendChild(content);
        messageDiv.appendChild(info);

        // Actions
        messageDiv.addEventListener('dblclick', () => {
            const reaction = "❤️";
            if (!reactions.includes(reaction)) {
                reactions.push(reaction);
                const pill = document.createElement('span');
                pill.className = 'reaction-pill';
                pill.textContent = reaction;
                reactionsBar.appendChild(pill);
                msgObj.reactions = reactions;
                saveToLocal();
            }
        });

        messageDiv.onclick = () => {
            // In a real app, this could open a quick action menu.
        };

        messageDiv.oncontextmenu = (e) => {
            e.preventDefault();
            const action = prompt("Type 'delete', 'star', 'reply', or 'pin' (chat):");
            if (action === 'delete') {
                messageDiv.remove();
                chatData[activeChatId] = chatData[activeChatId].filter(m => m.id !== id);
                saveToLocal();
            } else if (action === 'star') {
                msgObj.starred = !msgObj.starred;
                saveToLocal();
                loadChat(activeChatId);
                updateProfileInfo(currentChatName.textContent, activeChatId);
            } else if (action === 'reply') {
                currentReplyMsg = msgObj;
                replySender.textContent = type === 'incoming' ? currentChatName.textContent : 'You';
                replyText.textContent = text || 'Media';
                replyPreview.classList.add('active');
                messageInput.focus();
            } else if (action === 'pin') {
                const index = userProfile.pinnedChats.indexOf(activeChatId);
                if (index > -1) {
                    userProfile.pinnedChats.splice(index, 1);
                    showToast('System', 'Chat unpinned 📍');
                } else {
                    userProfile.pinnedChats.unshift(activeChatId);
                    showToast('System', 'Chat pinned to top 📌');
                }
                localStorage.setItem('nexchat_user_profile', JSON.stringify(userProfile));
                renderSidebar();
            }
        };

        messagesContainer.insertBefore(messageDiv, document.getElementById('typingIndicator'));
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    function loadChat(chatId) {
        messagesContainer.querySelectorAll('.message').forEach(m => m.remove());
        activeChatId = chatId;
        chatData[chatId].forEach(msg => appendMessage(msg, msg.type));
    }

    function updateProfileInfo(name, id) {
        document.getElementById('profileName').textContent = name;
        document.getElementById('profileAvatar').textContent = name.split(' ').map(n => n[0]).join('');
        const item = document.querySelector(`.chat-item[data-id="${id}"]`);
        const status = item.querySelector('.status-dot').classList.contains('online') ? 'Online' : 'Away';
        document.getElementById('profileStatusText').textContent = status;
        document.getElementById('currentChatStatus').textContent = status;
        document.getElementById('currentChatStatus').style.color = status === 'Online' ? 'var(--accent)' : 'var(--text-secondary)';

        // Starred List
        starredList.innerHTML = '';
        const favorites = chatData[id].filter(m => m.starred);
        favorites.forEach(m => {
            const div = document.createElement('div');
            div.className = 'starred-item';
            div.innerHTML = `${m.text} <span>${m.time}</span>`;
            div.onclick = () => {
                profileSidebar.classList.remove('active');
                const target = document.querySelector(`.message[data-id="${m.id}"]`);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                    target.classList.add('highlighted');
                    setTimeout(() => target.classList.remove('highlighted'), 2000);
                }
            };
            starredList.appendChild(div);
        });
        if (favorites.length === 0) starredList.innerHTML = '<p class="empty-msg">No starred messages</p>';

        // Media Grid
        const mediaGrid = document.querySelector('.media-grid');
        mediaGrid.innerHTML = '';
        chatData[id].filter(m => m.media && m.media.type === 'image').forEach(img => {
            const div = document.createElement('div');
            div.className = 'media-item';
            div.style.backgroundImage = `url(${img.media.url})`;
            div.style.backgroundSize = 'cover';
            mediaGrid.appendChild(div);
        });
    }

    // Handlers
    searchBtn.onclick = () => inlineSearch.classList.add('active');
    closeSearch.onclick = () => {
        inlineSearch.classList.remove('active');
        inlineSearchInput.value = '';
        messagesContainer.querySelectorAll('.message').forEach(m => m.style.display = 'block');
    };

    inlineSearchInput.oninput = (e) => {
        const term = e.target.value.toLowerCase();
        messagesContainer.querySelectorAll('.message').forEach(m => {
            const text = m.textContent.toLowerCase();
            m.style.display = text.includes(term) ? 'block' : 'none';
        });
    };

    cancelReply.onclick = () => {
        currentReplyMsg = null;
        replyPreview.classList.remove('active');
    };

    exportBtn.onclick = () => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(chatData[activeChatId]));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", `chat_${activeChatId}.json`);
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
    };

    messageForm.onsubmit = (e) => {
        e.preventDefault();
        const text = messageInput.value.trim();
        if (text) {
            const id = Date.now();
            const msgObj = {
                id,
                text,
                type: 'outgoing',
                time: getTime(),
                reactions: [],
                status: 'sent',
                starred: false,
                replyTo: currentReplyMsg ? { id: currentReplyMsg.id, sender: replySender.textContent, text: replyText.textContent } : null
            };

            appendMessage(msgObj, 'outgoing');
            chatData[activeChatId].push(msgObj);
            saveToLocal();

            currentReplyMsg = null;
            replyPreview.classList.remove('active');
            messageInput.value = '';
            playNotificationSound('sent');
            renderSidebar(); // Update sidebar for outgoing msg

            // Bot response
            const responseChatId = activeChatId; // Capture current chat ID
            const responseSenderName = currentChatName.textContent;

            setTimeout(() => {
                // Only show typing if user is still in the same chat
                if (activeChatId === responseChatId) showTyping(true);

                setTimeout(() => {
                    if (activeChatId === responseChatId) showTyping(false);

                    const replyObj = {
                        id: Date.now() + 1,
                        text: getSmartReply(text), // Get dynamic reply based on user input
                        type: 'incoming',
                        time: getTime(),
                        reactions: [],
                        starred: false
                    };

                    // Always add to the data, regardless of active chat
                    chatData[responseChatId].push(replyObj);
                    saveToLocal();
                    renderSidebar();

                    // Only append to UI if user is still in this chat
                    if (activeChatId === responseChatId) {
                        appendMessage(replyObj, 'incoming');
                        playNotificationSound('received');
                        showToast(responseSenderName, replyObj.text);
                    } else if (userProfile.notifications !== false) {
                        // Play sound and show toast even if in another chat
                        playNotificationSound('received');
                        showToast(responseSenderName, replyObj.text);
                    }
                }, 1500);
            }, 1000);
        }
    };

    const chatList = document.getElementById('chatList');

    function renderSidebar() {
        const activeId = activeChatId;
        chatList.innerHTML = '';

        const nameMap = {
            'jane-doe': 'Jane Doe',
            'aarav-sharma': 'Aarav Sharma',
            'ishita-verma': 'Ishita Verma',
            'vihaan-gupta': 'Vihaan Gupta',
            'advait-singh': 'Advait Singh',
            'alice-luna': 'Alice Luna'
        };

        const sortedIds = Object.keys(chatData).sort((a, b) => {
            const aPinned = userProfile.pinnedChats.includes(a);
            const bPinned = userProfile.pinnedChats.includes(b);
            if (aPinned && !bPinned) return -1;
            if (!aPinned && bPinned) return 1;
            return 0;
        });

        sortedIds.forEach(id => {
            const messages = chatData[id];
            const lastMsg = messages[messages.length - 1];
            const name = nameMap[id] || id.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
            const isPinned = userProfile.pinnedChats.includes(id);

            const item = document.createElement('div');
            item.className = `chat-item ${id === activeId ? 'active' : ''} ${isPinned ? 'pinned' : ''}`;
            item.dataset.id = id;

            const initials = name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
            const statusMap = {
                'jane-doe': 'online',
                'aarav-sharma': 'online',
                'ishita-verma': 'away',
                'vihaan-gupta': 'online',
                'advait-singh': 'offline',
                'alice-luna': 'away'
            };
            const status = statusMap[id] || 'offline';

            item.innerHTML = `
                <div class="avatar">
                    ${initials}
                    <span class="status-dot ${status}"></span>
                </div>
                <div class="chat-info">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <h3>${name}</h3>
                        ${isPinned ? '<span class="pin-icon">📌</span>' : ''}
                    </div>
                    <p>${lastMsg ? (lastMsg.text || 'Media') : 'No messages'}</p>
                </div>
            `;

            if ((id.includes('reyansh') || id.includes('myra')) && id !== activeId) {
                item.innerHTML += '<span class="unread-badge">1</span>';
            }

            item.onclick = () => {
                document.querySelectorAll('.chat-item').forEach(i => i.classList.remove('active'));
                item.classList.add('active');
                item.querySelector('.unread-badge')?.remove();
                currentChatName.textContent = name;
                updateProfileInfo(name, id);
                loadChat(id);
                if (window.innerWidth <= 1024) sidebar.classList.remove('active');
            };

            chatList.appendChild(item);
        });
    }

    profileToggle.onclick = () => {
        updateProfileInfo(currentChatName.textContent, activeChatId);
        profileSidebar.classList.toggle('active');
    };

    themeToggle.onclick = () => {
        const themes = ['default', 'midnight', 'cyber', 'royal'];
        const current = document.body.getAttribute('data-theme') || 'default';
        const next = themes[(themes.indexOf(current) + 1) % themes.length];
        applyTheme(next);
        userProfile.theme = next;
        localStorage.setItem('nexchat_user_profile', JSON.stringify(userProfile));
    };

    clearChatsBtn.onclick = () => {
        if (confirm("Are you sure? This will wipe ALL chats and messages permanently! ⚠️")) {
            localStorage.removeItem('nexchat_pro_messages');
            chatData = JSON.parse(JSON.stringify(defaultChats));
            activeChatId = Object.keys(chatData)[0];
            saveToLocal();
            renderSidebar();
            loadChat(activeChatId);
            showToast('System', 'All chats cleared successfully! 🧹');
            settingsModal.classList.remove('active');
        }
    };

    // Mobile Sidebar Toggle
    if (mobileMenuBtn) {
        mobileMenuBtn.onclick = (e) => {
            e.stopPropagation();
            sidebar.classList.toggle('active');
        };
    }

    // Close sidebar when clicking outside or on a chat (for mobile)
    window.addEventListener('click', (e) => {
        if (window.innerWidth <= 1024 && sidebar.classList.contains('active') && !sidebar.contains(e.target) && e.target !== mobileMenuBtn) {
            sidebar.classList.remove('active');
        }
    });

    addContactBtn.onclick = () => addContactModal.classList.add('active');
    closeAddContact.onclick = () => addContactModal.classList.remove('active');

    saveContactBtn.onclick = () => {
        const name = newContactName.value.trim();
        const msg = newContactMsg.value.trim() || "Hey there!";
        if (name) {
            const id = name.toLowerCase().replace(/\s+/g, '-');
            if (chatData[id]) {
                showToast('System', 'Contact already exists!');
                return;
            }
            chatData[id] = [{ id: Date.now(), text: msg, type: 'incoming', time: getTime(), reactions: [], status: 'read', starred: false }];
            saveToLocal();
            renderSidebar();
            showToast('System', `${name} saved successfully! ✨`);
            addContactModal.classList.remove('active');
            newContactName.value = '';
            newContactMsg.value = '';
        }
    };

    emojiBtn.onclick = (e) => { e.stopPropagation(); emojiPicker.classList.toggle('active'); };
    emojiPicker.querySelectorAll('span').forEach(s => s.onclick = () => { messageInput.value += s.textContent; emojiPicker.classList.remove('active'); });

    fileInput.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const id = Date.now();
            const url = URL.createObjectURL(file);
            const msg = { id, text: "", type: 'outgoing', time: getTime(), media: { type: 'image', url }, status: 'sent', reactions: [], starred: false };
            appendMessage(msg, 'outgoing');
            chatData[activeChatId].push(msg);
            saveToLocal();
            renderSidebar();
        }
    };

    // Final init
    renderSidebar();
    loadChat(activeChatId);
    messageInput.focus();

});
