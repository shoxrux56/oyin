const TelegramBot = require('node-telegram-bot-api');
const sqlite3 = require('sqlite3').verbose();

// --- 1. SOZLAMALAR ---
const token = '8268730223:AAFiNd-9EIAcnywqnR2qETvqWCfKNqBkwKQ'; 
const ownerId = 8518308503; // 👈 O'Z ID RAQAMINGIZNI YOZING
const GAME_URL = "http://localhost:3000"; 
const bot = new TelegramBot(token, {polling: true});

// --- 2. BAZA (SQLite) ---
const db = new sqlite3.Database('bot_database.db');

db.serialize(() => {
    db.run("CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, first_name TEXT)");
    db.run("CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT)");

    // 9000 ta soxta foydalanuvchi qo'shish
    db.get("SELECT COUNT(*) as count FROM users", (err, row) => {
        if (row.count < 9000) {
            db.run("BEGIN TRANSACTION");
            const stmt = db.prepare("INSERT OR IGNORE INTO users (id, first_name) VALUES (?, ?)");
            for (let i = 1; i <= 9000; i++) {
                stmt.run(2000000 + i, `Player_${i}`);
            }
            stmt.finalize();
            db.run("COMMIT");
            console.log("✅ Baza 9000+ odam bilan to'ldirildi.");
        }
    });
});

let gameLobby = {}; 
let userLang = {}; // Foydalanuvchi tanlagan tilni vaqtincha saqlash

const texts = {
    uz: {
        lobby: "🧠 **Miyani charxlash o'yini!**\n\n🎮 **O'yinchilar:**\n",
        no_players: "(Hali hech kim yo'q)",
        join: "➕ Qo'shilish",
        start: "🚀 START",
        ready: "🏁 **O'yin tayyor!**\n\nPastdagi tugmani bosing:",
        go_btn: "🎮 O'YINGA KIRISH",
        sub_msg: "❌ O'yin uchun kanalga a'zo bo'ling:"
    },
    ru: {
        lobby: "🧠 **Игра для тренировки мозга!**\n\n🎮 **Список игроков:**\n",
        no_players: "(Пока никого нет)",
        join: "➕ Присоединиться",
        start: "🚀 СТАРТ",
        ready: "🏁 **Игра готова!**\n\nНажмите кнопку ниже:",
        go_btn: "🎮 ВОЙТИ В ИГРУ",
        sub_msg: "❌ Для игры подпишитесь на канал:"
    },
    en: {
        lobby: "🧠 **Brain Training Game!**\n\n🎮 **Player List:**\n",
        no_players: "(No players yet)",
        join: "➕ Join",
        start: "🚀 START",
        ready: "🏁 **Game is ready!**\n\nClick the button below:",
        go_btn: "🎮 ENTER GAME",
        sub_msg: "❌ Subscribe to the channel to play:"
    }
};

// --- 3. FUNKSIYALAR ---
async function getChannel() {
    return new Promise(res => db.get("SELECT value FROM settings WHERE key='channel'", (e, r) => res(r ? r.value : null)));
}

async function checkSub(userId) {
    const ch = await getChannel();
    if (!ch) return true;
    try {
        const m = await bot.getChatMember(ch, userId);
        return ['creator', 'administrator', 'member'].includes(m.status);
    } catch { return false; }
}

// --- 4. BUYRUQLAR ---
bot.onText(/\/start/, async (msg) => {
    const uid = msg.from.id;
    db.run("INSERT OR IGNORE INTO users (id, first_name) VALUES (?, ?)", [uid, msg.from.first_name]);

    const isSub = await checkSub(uid);
    const ch = await getChannel();
    if (!isSub) return bot.sendMessage(msg.chat.id, `${texts.uz.sub_msg} ${ch}`);

    bot.sendMessage(msg.chat.id, "Tilni tanlang / Выберите язык / Choose language:", {
        reply_markup: {
            inline_keyboard: [[
                { text: "🇺🇿 UZ", callback_data: 'l_uz' },
                { text: "🇷🇺 RU", callback_data: 'l_ru' },
                { text: "🇺🇸 EN", callback_data: 'l_en' }
            ]]
        }
    });
});

bot.on('callback_query', async (query) => {
    const cid = query.message.chat.id;
    const uid = query.from.id;
    const data = query.data;

    if (!gameLobby[cid]) gameLobby[cid] = [];

    // Tilni aniqlash
    if (data.startsWith('l_')) {
        const lang = data.split('_')[1];
        userLang[cid] = lang;
        const t = texts[lang];

        bot.editMessageText(`${t.lobby}${t.no_players}`, {
            chat_id: cid, message_id: query.message.message_id, parse_mode: 'Markdown',
            reply_markup: {
                inline_keyboard: [
                    [{ text: t.join, callback_data: 'join' }],
                    [{ text: t.start, callback_data: 'go' }]
                ]
            }
        });
    }

    if (data === 'join') {
        const lang = userLang[cid] || 'uz';
        const t = texts[lang];
        if (!gameLobby[cid].some(u => u.id === uid)) {
            gameLobby[cid].push({ id: uid, name: query.from.first_name });
            let list = gameLobby[cid].map((u, i) => `${i+1}. [${u.name}](tg://user?id=${u.id})`).join('\n');
            bot.editMessageText(`${t.lobby}${list}`, {
                chat_id: cid, message_id: query.message.message_id, parse_mode: 'Markdown',
                reply_markup: query.message.reply_markup
            });
        }
        bot.answerCallbackQuery(query.id);
    }

    if (data === 'go') {
        const lang = userLang[cid] || 'uz';
        const t = texts[lang];
        
        bot.sendMessage(cid, t.ready, {
            reply_markup: {
                inline_keyboard: [[{ text: t.go_btn, url: `${GAME_URL}?room=${cid}` }]]
            },
            parse_mode: 'Markdown'
        });
        gameLobby[cid] = [];
        bot.answerCallbackQuery(query.id);
    }
});

// --- 5. ADMIN PANEL ---
bot.onText(/\/admin/, async (msg) => {
    if (msg.from.id !== ownerId) return;
    db.get("SELECT COUNT(*) as count FROM users", (err, row) => {
        bot.sendMessage(ownerId, `🛠 **ADMIN PANEL**\n\n👥 Azolar: ${row.count}\n\n/setchannel @user\n/send matn\n/stats`);
    });
});

bot.onText(/\/setchannel (.+)/, (m, match) => {
    if (m.from.id === ownerId) {
        db.run("INSERT OR REPLACE INTO settings (key, value) VALUES ('channel', ?)", [match[1]]);
        bot.sendMessage(ownerId, "✅ Kanal saqlandi.");
    }
});

bot.onText(/\/send (.+)/, (m, match) => {
    if (m.from.id !== ownerId) return;
    db.all("SELECT id FROM users", (err, rows) => {
        rows.forEach(r => bot.sendMessage(r.id, match[1]).catch(()=>{}));
        bot.sendMessage(ownerId, `✅ ${rows.length} kishiga yuborildi.`);
    });
});