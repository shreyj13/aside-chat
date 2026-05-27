// Chat management
let chats = JSON.parse(localStorage.getItem('chats')) || [];
let currentChatId = localStorage.getItem('currentChatId') || null;
let asideMode = false;
let apiKey = localStorage.getItem('groqApiKey') || '';

// DOM elements
const modeBtn = document.getElementById('modeBtn');
const chatContainer = document.getElementById('chatContainer');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const apiKeyInput = document.getElementById('apiKey');
const saveKeyBtn = document.getElementById('saveKey');
const newChatBtn = document.getElementById('newChatBtn');
const chatList = document.getElementById('chatList');
const chatTitle = document.getElementById('chatTitle');
const renameChatBtn = document.getElementById('renameChatBtn');
const deleteChatBtn = document.getElementById('deleteChatBtn');

// Initialize
if (apiKey) {
    apiKeyInput.value = apiKey;
}

if (chats.length === 0) {
    createNewChat();
} else {
    if (!currentChatId || !chats.find(c => c.id === currentChatId)) {
        currentChatId = chats[0].id;
    }
    renderChatList();
    loadChat(currentChatId);
}

// Event listeners
modeBtn.addEventListener('click', toggleMode);
sendBtn.addEventListener('click', sendMessage);
messageInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});
saveKeyBtn.addEventListener('click', saveApiKey);
newChatBtn.addEventListener('click', createNewChat);
renameChatBtn.addEventListener('click', renameCurrentChat);
deleteChatBtn.addEventListener('click', deleteCurrentChat);

// Functions
function toggleMode() {
    asideMode = !asideMode;
    if (asideMode) {
        modeBtn.textContent = 'Aside Mode';
        modeBtn.className = 'mode-btn aside-mode';
    } else {
        modeBtn.textContent = 'Main Thread';
        modeBtn.className = 'mode-btn main-mode';
    }
}

function saveApiKey() {
    apiKey = apiKeyInput.value.trim();
    localStorage.setItem('groqApiKey', apiKey);
    alert('API key saved!');
}

function createNewChat() {
    const chat = {
        id: Date.now().toString(),
        title: `Chat ${chats.length + 1}`,
        messages: [],
        createdAt: new Date().toISOString()
    };
    
    chats.unshift(chat);
    saveChats();
    loadChat(chat.id);
    renderChatList();
}

function loadChat(chatId) {
    currentChatId = chatId;
    localStorage.setItem('currentChatId', chatId);
    
    const chat = chats.find(c => c.id === chatId);
    if (!chat) return;
    
    chatTitle.textContent = chat.title;
    chatContainer.innerHTML = '';
    
    chat.messages.forEach(msg => {
        addMessageToUI(msg.content, msg.role, msg.isAside, false);
    });
    
    renderChatList();
}

function getCurrentChat() {
    return chats.find(c => c.id === currentChatId);
}

function saveChats() {
    localStorage.setItem('chats', JSON.stringify(chats));
}

function renderChatList() {
    chatList.innerHTML = '';
    
    chats.forEach(chat => {
        const chatItem = document.createElement('div');
        chatItem.className = 'chat-item' + (chat.id === currentChatId ? ' active' : '');
        
        const title = document.createElement('div');
        title.className = 'chat-item-title';
        title.textContent = chat.title;
        
        const preview = document.createElement('div');
        preview.className = 'chat-item-preview';
        const lastMessage = chat.messages[chat.messages.length - 1];
        preview.textContent = lastMessage ? lastMessage.content.substring(0, 30) + '...' : 'New chat';
        
        chatItem.appendChild(title);
        chatItem.appendChild(preview);
        chatItem.addEventListener('click', () => loadChat(chat.id));
        
        chatList.appendChild(chatItem);
    });
}

function renameCurrentChat() {
    const chat = getCurrentChat();
    if (!chat) return;
    
    const newTitle = prompt('Enter new chat name:', chat.title);
    if (newTitle && newTitle.trim()) {
        chat.title = newTitle.trim();
        chatTitle.textContent = chat.title;
        saveChats();
        renderChatList();
    }
}

function deleteCurrentChat() {
    if (chats.length === 1) {
        alert('Cannot delete the last chat!');
        return;
    }
    
    if (!confirm('Delete this chat?')) return;
    
    chats = chats.filter(c => c.id !== currentChatId);
    saveChats();
    
    currentChatId = chats[0].id;
    loadChat(currentChatId);
    renderChatList();
}

async function sendMessage() {
    const message = messageInput.value.trim();
    if (!message) return;
    
    if (!apiKey) {
        alert('Please enter your Groq API key first!');
        return;
    }
    
    const chat = getCurrentChat();
    if (!chat) return;
    
    // Add user message
    const userMsg = {
        role: 'user',
        content: message,
        isAside: asideMode
    };
    
    chat.messages.push(userMsg);
    addMessageToUI(message, 'user', asideMode);
    
    messageInput.value = '';
    sendBtn.disabled = true;
    
    try {
        const contextMessages = buildContext(chat.messages);
        
        const response = await fetch('http://localhost:3000/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                apiKey: apiKey,
                messages: contextMessages
            })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || `Server error: ${response.status}`);
        }
        
        const data = await response.json();
        const assistantMessage = data.choices[0].message.content;
        
        const assistantMsg = {
            role: 'assistant',
            content: assistantMessage,
            isAside: asideMode
        };
        
        chat.messages.push(assistantMsg);
        addMessageToUI(assistantMessage, 'assistant', asideMode);
        
        saveChats();
        renderChatList();
        
    } catch (error) {
        console.error('Error:', error);
        addMessageToUI(`Error: ${error.message}`, 'assistant', false);
    }
    
    sendBtn.disabled = false;
    messageInput.focus();
}

function buildContext(messages) {
    const contextMessages = [];
    
    for (let i = 0; i < messages.length; i++) {
        const msg = messages[i];
        
        if (msg.isAside) {
            if (asideMode) {
                contextMessages.push({
                    role: msg.role,
                    content: msg.content
                });
            }
        } else {
            contextMessages.push({
                role: msg.role,
                content: msg.content
            });
        }
    }
    
    return contextMessages;
}

function addMessageToUI(text, role, isAside, shouldScroll = true) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}-message ${isAside ? 'aside-message' : ''}`;
    
    const label = document.createElement('div');
    label.className = 'message-label';
    label.textContent = isAside ? `[ASIDE] ${role}` : role;
    
    const content = document.createElement('div');
    content.className = 'message-content';
    
    // Render markdown for assistant messages, plain text for user
    if (role === 'assistant') {
        content.innerHTML = marked.parse(text);
    } else {
        content.textContent = text;
    }
    
    messageDiv.appendChild(label);
    messageDiv.appendChild(content);
    
    // Add collapse button ONLY for aside assistant messages
    if (role === 'assistant' && isAside) {
        const collapseBtn = document.createElement('button');
        collapseBtn.className = 'collapse-btn';
        collapseBtn.innerHTML = '−'; // minus symbol
        collapseBtn.title = 'Minimize response';
        
        collapseBtn.addEventListener('click', () => {
            messageDiv.classList.toggle('collapsed');
            if (messageDiv.classList.contains('collapsed')) {
                collapseBtn.innerHTML = '+';
                collapseBtn.title = 'Expand response';
            } else {
                collapseBtn.innerHTML = '−';
                collapseBtn.title = 'Minimize response';
            }
        });
        
        messageDiv.appendChild(collapseBtn);
    }
    
    chatContainer.appendChild(messageDiv);
    
    if (shouldScroll) {
        chatContainer.scrollTop = chatContainer.scrollHeight;
    }
}