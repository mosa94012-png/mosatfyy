// ============================================
// دردشة ويب - Firebase Realtime Database
// ============================================

// ⚠️ رابط Firebase حقك (عدّله هنا!)
const FIREBASE_URL = 'https://chat-app-mohammed-ahmed-default-rtdb.asia-southeast1.firebasedatabase.app';
const MESSAGES_PATH = '/messages.json';

let currentUser = '';
let lastMessageCount = 0;

// ============================================
// اختيار المستخدم
// ============================================
function setUser(name) {
    currentUser = name;
    
    // تحديث الأزرار
    document.getElementById('btn-mohammed').classList.toggle('active', name === 'محمد');
    document.getElementById('btn-ahmed').classList.toggle('active', name === 'أحمد');
    
    // تحميل الرسائل
    loadMessages();
    
    console.log(`✅ تم اختيار المستخدم: ${name}`);
}

// ============================================
// إرسال رسالة
// ============================================
async function sendMessage() {
    const input = document.getElementById('messageInput');
    const content = input.value.trim();
    
    // التحقق
    if (!currentUser) {
        alert('⚠️ اختر اسمك أولاً! (محمد أو أحمد)');
        return;
    }
    
    if (!content) {
        return; // فارغ
    }

    // بيانات الرسالة
    const message = {
        sender: currentUser,
        content: content,
        timestamp: Date.now()
    };

    try {
        // إرسال لـ Firebase
        const response = await fetch(`${FIREBASE_URL}${MESSAGES_PATH}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(message)
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        // مسح الإدخال
        input.value = '';
        input.focus();
        
        // تحديث الرسائل فوراً
        await loadMessages();
        
        console.log('✅ تم إرسال الرسالة');

    } catch (error) {
        console.error('❌ خطأ في الإرسال:', error);
        alert('حدث خطأ! تأكد من إعدادات Firebase\nتأكد من Rules = true');
    }
}

// ============================================
// جلب الرسائل من Firebase
// ============================================
async function loadMessages() {
    if (!currentUser) return;

    try {
        // جلب الرسائل
        const response = await fetch(`${FIREBASE_URL}${MESSAGES_PATH}`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        // عرض الرسائل
        displayMessages(data);

    } catch (error) {
        console.error('❌ خطأ في الجلب:', error);
    }
}

// ============================================
// عرض الرسائل في الشاشة
// ============================================
function displayMessages(data) {
    const container = document.getElementById('messages');

    // لا توجد رسائل
    if (!data || Object.keys(data).length === 0) {
        container.innerHTML = '<div class="empty-state">لا توجد رسائل بعد... 💬</div>';
        return;
    }

    // تحويل Object لـ Array وترتيبها
    const messages = Object.entries(data)
        .map(([id, msg]) => ({ id, ...msg }))
        .sort((a, b) => a.timestamp - b.timestamp);

    // بناء HTML
    container.innerHTML = messages.map(msg => {
        const isSent = msg.sender === currentUser;
        const time = formatTime(msg.timestamp);

        return `
            <div class="message ${isSent ? 'sent' : 'received'}">
                <div class="message-sender">${msg.sender}</div>
                <div class="message-content">${escapeHtml(msg.content)}</div>
                <div class="message-time">${time}</div>
            </div>
        `;
    }).join('');

    // التمرير لآخر رسالة
    container.scrollTop = container.scrollHeight;

    // عدّاد للرسائل الجديدة
    if (messages.length > lastMessageCount) {
        const lastMsg = messages[messages.length - 1];
        if (lastMsg.sender !== currentUser) {
            // رسالة جديدة من شخص ثاني
            console.log('🔔 رسالة جديدة من:', lastMsg.sender);
        }
    }
    lastMessageCount = messages.length;
}

// ============================================
// تنسيق الوقت
// ============================================
function formatTime(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('ar-SA', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });
}

// ============================================
// حماية من XSS
// ============================================
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ============================================
// تحديث تلقائي كل 2 ثانية
// ============================================
setInterval(() => {
    if (currentUser) {
        loadMessages();
    }
}, 2000);

// ============================================
// تحميل الصفحة
// ============================================
window.onload = () => {
    // فحص URL Parameter
    const urlParams = new URLSearchParams(window.location.search);
    const user = urlParams.get('user');
    
    if (user === 'محمد' || user === 'أحمد') {
        setUser(user);
    }
    
    console.log('🚀 دردشة ويب جاهزة!');
    console.log('📡 Firebase URL:', FIREBASE_URL);
};