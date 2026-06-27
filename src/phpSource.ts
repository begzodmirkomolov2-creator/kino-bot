export const PHP_SOURCE_CODE = `<?php
/**
 * kino.php — Telegram Mini App, Admin Panel va API Backend birlashtirilgan yagona fayl.
 * 
 * Ushbu fayl barcha so'rovlar uchun yagona endpoint hisoblanadi.
 * 1. API so'rovlarini (JSON) qabul qilib qayta ishlaydi (CORS va OPTIONS qo'llab-quvvatlanadi).
 * 2. ?view=admin bo'lsa, Admin Panel interfeysini qaytaradi.
 * 3. Aks holda (foydalanuvchilar uchun) asosiy Kino Olami Mini App interfeysini qaytaradi.
 */

// Xatoliklarni ko'rsatish
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Read and cache raw POST input once (to support hosting environments where php://input can only be read once)
\$GLOBALS['RAW_POST_INPUT'] = file_get_contents('php://input');

// PHP < 8.0 versiyalari uchun moslik polyfill'lari (str_starts_with, str_ends_with, str_contains)
if (!function_exists('str_starts_with')) {
    function str_starts_with($haystack, $needle) {
        return (string)$needle !== '' && strncmp($haystack, $needle, strlen($needle)) === 0;
    }
}
if (!function_exists('str_ends_with')) {
    function str_ends_with($haystack, $needle) {
        return $needle !== '' && substr($haystack, -strlen($needle)) === $needle;
    }
}
if (!function_exists('str_contains')) {
    function str_contains($haystack, $needle) {
        return $needle !== '' && strpos($haystack, $needle) !== false;
    }
}

// ===================================================================
// MA'LUMOTLAR OMBORI (JSON FILE SYSTEM) VA KONFIGURATSIYA
// ===================================================================
define('MOVIES_FILE', __DIR__ . '/movies.json');
define('USERS_FILE', __DIR__ . '/users.json');
define('PAYMENTS_FILE', __DIR__ . '/payments.json');
define('CHANNELS_FILE', __DIR__ . '/channels.json');
define('SETTINGS_FILE', __DIR__ . '/settings.json');
define('BROADCAST_FILE', __DIR__ . '/broadcasts.json');

// Sukutiy sozlamalar (O'zgartirishingiz mumkin)
define('BOT_TOKEN', '8693031075:AAH-uSeztpqlTPd6mgFioPKgxyL1PGeNGgM'); // Bot tokeni
define('ADMIN_ID', '7487181349'); // Admin chat ID si

// Oson Webhook sozlash endpointi (?set_webhook=1)
if (isset($_GET['set_webhook'])) {
    \$webhookUrl = "https://" . \$_SERVER['HTTP_HOST'] . \$_SERVER['SCRIPT_NAME'];
    \$url = "https://api.telegram.org/bot" . BOT_TOKEN . "/setWebhook";
    \$ch = curl_init(\$url);
    curl_setopt(\$ch, CURLOPT_POSTFIELDS, ['url' => \$webhookUrl]);
    curl_setopt(\$ch, CURLOPT_RETURNTRANSFER, true);
    \$res = curl_exec(\$ch);
    curl_close(\$ch);
    
    header('Content-Type: text/html; charset=utf-8');
    echo "<h1>🤖 Telegram Webhook Sozlamasi</h1>";
    echo "<p>Webhook o'rnatilayotgan URL: <strong>{\$webhookUrl}</strong></p>";
    echo "<h3>Telegram Javobi:</h3>";
    echo "<pre>" . htmlspecialchars(\$res) . "</pre>";
    echo "<p><a href='" . basename(\$_SERVER['SCRIPT_NAME']) . "'>⬅️ Orqaga qaytish</a></p>";
    exit;
}

function loadJson(\$file, \$default = []) {
    if (!file_exists(\$file)) {
        return \$default;
    }
    \$content = file_get_contents(\$file);
    return json_decode(\$content, true) ?: \$default;
}

function saveJson(\$file, \$data) {
    file_put_contents(\$file, json_encode(\$data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
}

function loadMovies() {
    \$default = [
        "1001" => [
            "type" => "movie",
            "title" => "Dune: Part Two (Dyuna: 2-Qism)",
            "description" => "Pol Atreydes Chani va Frimenlar bilan birlashib, uning oilasini yo'q qilgan fitnachilardan qasos olish yo'liga kiradi.",
            "rating" => 8.9,
            "genre" => "Fantastika",
            "year" => "2024",
            "trailer_url" => "https://www.youtube.com/watch?v=Way9Dexny3w",
            "vip_only" => false,
            "views" => 4120,
            "likes" => ["99001", "99002", "99004"],
            "dislikes" => [],
            "file_id" => "AgADBAADKrgxG_to8Uo_example_file_id_dune",
            "added_at" => "2026-06-25 14:30:00"
        ],
        "2002" => [
            "type" => "series",
            "title" => "Wednesday (Uensdey)",
            "description" => "Nevermor akademiyasining talabasi bo'lgan Wednesday Addamsning sarguzashtlari va u yerdagi sirli qotilliklar tergovi.",
            "rating" => 8.5,
            "genre" => "Detektiv",
            "year" => "2022",
            "trailer_url" => "https://www.youtube.com/watch?v=Di310WS8zLk",
            "vip_only" => true,
            "views" => 8940,
            "likes" => ["99001", "99003"],
            "dislikes" => ["99002"],
            "episodes" => [
                ["number" => 1, "file_id" => "ep_1_file_id_wednesday"],
                ["number" => 2, "file_id" => "ep_2_file_id_wednesday"],
                ["number" => 3, "file_id" => "ep_3_file_id_wednesday"],
                ["number" => 4, "file_id" => "ep_4_file_id_wednesday"]
            ],
            "added_at" => "2026-06-24 10:15:00"
        ],
        "1003" => [
            "type" => "movie",
            "title" => "Interstellar (Yulduzlararo)",
            "description" => "Insoniyat kelajagi uchun kosmos sirlari bo'ylab qora tuynuk orqali qilingan eng ulug'vor sayohat.",
            "rating" => 9.0,
            "genre" => "Koinot",
            "year" => "2014",
            "trailer_url" => "https://www.youtube.com/watch?v=zSWdZATo3Es",
            "vip_only" => false,
            "views" => 12500,
            "likes" => ["99001", "99002", "99003", "99004", "99005"],
            "dislikes" => [],
            "file_id" => "AgADBAADKrgxG_to8Uo_example_file_id_interstellar",
            "added_at" => "2026-06-20 18:00:00"
        ]
    ];
    return loadJson(MOVIES_FILE, \$default);
}
function saveMovies(\$data) { saveJson(MOVIES_FILE, \$data); }

function loadUsers() {
    \$default = [
        "99001" => [
            "first_name" => "Azizbek",
            "username" => "aziz_movie",
            "vip_until" => "2026-08-25 23:59:59",
            "favorites" => ["1001", "2002"],
            "joined_at" => "2026-06-01 12:00:00"
        ],
        "99002" => [
            "first_name" => "Kamola",
            "username" => "kamola_k",
            "vip_until" => null,
            "favorites" => ["1003"],
            "joined_at" => "2026-06-12 15:30:00"
        ],
        "7487181349" => [
            "first_name" => "Admin Begzod",
            "username" => "begzod_admin",
            "vip_until" => "2028-12-31 23:59:59",
            "favorites" => [],
            "joined_at" => "2026-06-27 00:00:00"
        ]
    ];
    return loadJson(USERS_FILE, \$default);
}
function saveUsers(\$data) { saveJson(USERS_FILE, \$data); }

function loadPayments() {
    \$default = [
        [
            "id" => 101,
            "user_id" => "99002",
            "first_name" => "Kamola",
            "username" => "kamola_k",
            "plan" => [
                "id" => "plan_2",
                "label" => "1 Oy (Standart)",
                "days" => 30,
                "price" => "15,000 UZS"
            ],
            "status" => "pending",
            "receipt_url" => null,
            "requested_at" => "2026-06-27 04:12:00"
        ]
    ];
    return loadJson(PAYMENTS_FILE, \$default);
}
function savePayments(\$data) { saveJson(PAYMENTS_FILE, \$data); }

function loadChannels() {
    \$default = [
        ["username" => "@kinouz_cinema", "title" => "KinoUZ Rasmiy Kanali"],
        ["username" => "@premium_series_uz", "title" => "Premium Seriallar Olami"]
    ];
    return loadJson(CHANNELS_FILE, \$default);
}
function saveChannels(\$data) { saveJson(CHANNELS_FILE, \$data); }

function getSettings() {
    \$default = [
        'card_number' => '8600 1204 9084 1121',
        'card_owner' => 'Kinobek Kinoev',
        'plans' => [
            ['id' => 'plan_1', 'label' => '1 Hafta (Sinov)', 'days' => 7, 'price' => '5,000 UZS'],
            ['id' => 'plan_2', 'label' => '1 Oy (Standart)', 'days' => 30, 'price' => '15,000 UZS'],
            ['id' => 'plan_3', 'label' => '3 Oy (Cheksiz)', 'days' => 90, 'price' => '35,000 UZS'],
            ['id' => 'plan_4', 'label' => 'Abadiy (Premium)', 'days' => 3650, 'price' => '99,000 UZS']
        ]
    ];
    return loadJson(SETTINGS_FILE, \$default);
}
function saveSettings(\$data) { saveJson(SETTINGS_FILE, \$data); }

// Ensure data files exist right away
if (!file_exists(MOVIES_FILE)) saveMovies(loadMovies());
if (!file_exists(USERS_FILE)) saveUsers(loadUsers());
if (!file_exists(PAYMENTS_FILE)) savePayments(loadPayments());
if (!file_exists(CHANNELS_FILE)) saveChannels(loadChannels());
if (!file_exists(SETTINGS_FILE)) saveSettings(getSettings());

// ===================================================================
// TELEGRAM BOT HELPER FUNKSIYALARI
// ===================================================================
function callTelegram(\$method, \$params = []) {
    \$url = "https://api.telegram.org/bot" . BOT_TOKEN . "/" . \$method;
    \$ch = curl_init();
    curl_setopt(\$ch, CURLOPT_URL, \$url);
    curl_setopt(\$ch, CURLOPT_POST, true);
    curl_setopt(\$ch, CURLOPT_POSTFIELDS, http_build_query(\$params));
    curl_setopt(\$ch, CURLOPT_RETURNTRANSFER, true);
    \$res = curl_exec(\$ch);
    curl_close(\$ch);
    return json_decode(\$res, true) ?: [];
}

function sendMessage(\$chatId, \$text, \$replyMarkup = null) {
    \$params = [
        'chat_id' => \$chatId,
        'text' => \$text,
        'parse_mode' => 'HTML'
    ];
    if (\$replyMarkup) {
        \$params['reply_markup'] = \$replyMarkup;
    }
    return callTelegram('sendMessage', \$params);
}

function sendVideoById(\$chatId, \$fileId, \$caption, \$replyMarkup = null) {
    \$params = [
        'chat_id' => \$chatId,
        'video' => \$fileId,
        'caption' => \$caption,
        'parse_mode' => 'HTML'
    ];
    if (\$replyMarkup) {
        \$params['reply_markup'] = \$replyMarkup;
    }
    return callTelegram('sendVideo', \$params);
}

function isMemberOfChannel(\$userId, \$channelUsername) {
    \$res = callTelegram('getChatMember', [
        'chat_id' => \$channelUsername,
        'user_id' => \$userId
    ]);
    if (\$res['ok'] ?? false) {
        \$status = \$res['result']['status'] ?? 'left';
        return in_array(\$status, ['creator', 'administrator', 'member']);
    }
    return false;
}

// YouTube Video ID ajratish
function extractYoutubeId(\$url) {
    \$pattern = '/(?:youtube\\.com\\/(?:[^\\/]+\\/.+\\/|(?:v|e(?:mbed)?)\\/|.*[?&]v=)|youtu\\.be\\/)([^"&?\\/ ]{11})/i';
    if (preg_match(\$pattern, \$url, \$match)) {
        return \$match[1];
    }
    return null;
}

// Telegram kanali postidan file_id olish
function fetchVideoFileIdFromChannelPost(\$postUrl) {
    \$cleanUrl = str_replace('https://t.me/', '', \$postUrl);
    \$parts = explode('/', \$cleanUrl);
    if (count(\$parts) < 2) {
        return ['ok' => false, 'error' => 'Kanal post havolasi noto\\\'g\\\'ri formatda'];
    }
    \$username = '@' . \$parts[0];
    \$messageId = (int)\$parts[1];

    \$res = callTelegram('forwardMessage', [
        'chat_id' => ADMIN_ID,
        'from_chat_id' => \$username,
        'message_id' => \$messageId,
        'disable_notification' => true
    ]);

    if (!(\$res['ok'] ?? false)) {
        return ['ok' => false, 'error' => 'Videoni kanaldan olib bo\\\'lmadi. Bot kanalda admin va kanal ochiq ekanligini tekshiring.'];
    }

    \$forwardedMsgId = \$res['result']['message_id'] ?? null;
    \$video = \$res['result']['video'] ?? null;

    if (\$forwardedMsgId) {
        callTelegram('deleteMessage', ['chat_id' => ADMIN_ID, 'message_id' => \$forwardedMsgId]);
    }

    if (!\$video) {
        return ['ok' => false, 'error' => 'Kanal postida video topilmadi'];
    }

    return ['ok' => true, 'file_id' => \$video['file_id']];
}

// VIP Operations
function isVip(\$userId) {
    \$users = loadUsers();
    if (!isset(\$users[\$userId])) return false;
    \$vipUntil = \$users[\$userId]['vip_until'] ?? null;
    return \$vipUntil && strtotime(\$vipUntil) > time();
}

function grantVip(\$userId, \$days) {
    \$users = loadUsers();
    if (!isset(\$users[\$userId])) {
        \$users[\$userId] = [
            'first_name' => 'Kinochi',
            'username' => '',
            'favorites' => [],
            'joined_at' => date('Y-m-d H:i:s')
        ];
    }
    
    \$currentVipUntil = \$users[\$userId]['vip_until'] ?? null;
    \$currentTime = time();
    if (\$currentVipUntil && strtotime(\$currentVipUntil) > \$currentTime) {
        \$newTime = strtotime(\$currentVipUntil) + (\$days * 86400);
    } else {
        \$newTime = \$currentTime + (\$days * 86400);
    }
    
    \$users[\$userId]['vip_until'] = date('Y-m-d H:i:s', \$newTime);
    saveJson(USERS_FILE, \$users);
    return \$users[\$userId]['vip_until'];
}

function upsertUser(\$userId, \$firstName, \$username) {
    \$users = loadUsers();
    \$changed = false;
    if (!isset(\$users[\$userId])) {
        \$users[\$userId] = [
            'first_name' => \$firstName,
            'username' => \$username,
            'vip_until' => null,
            'favorites' => [],
            'joined_at' => date('Y-m-d H:i:s')
        ];
        \$changed = true;
    } else {
        if ((\$users[\$userId]['first_name'] ?? '') !== \$firstName || (\$users[\$userId]['username'] ?? '') !== \$username) {
            \$users[\$userId]['first_name'] = \$firstName;
            \$users[\$userId]['username'] = \$username;
            \$changed = true;
        }
    }
    if (\$changed) {
        saveJson(USERS_FILE, \$users);
    }
}

// ===================================================================
// BROADCAST QUEUE SYSTEM
// ===================================================================
function processBroadcastQueue(\$limit = 5) {
    \$broadcasts = loadJson(BROADCAST_FILE, []);
    \$users = loadUsers();
    \$userIds = array_keys(\$users);
    
    \$changed = false;
    foreach (\$broadcasts as &\$b) {
        if (\$b['status'] === 'pending' || \$b['status'] === 'running') {
            \$b['status'] = 'running';
            \$sent = \$b['sent_users'] ?? 0;
            \$total = count(\$userIds);
            
            \$batch = 0;
            while (\$sent < \$total && \$batch < \$limit) {
                \$target = \$userIds[\$sent];
                
                \$text = \$b['text'] ?? '';
                \$mediaType = \$b['media_type'] ?? 'none';
                \$fileId = \$b['file_id'] ?? null;
                \$btnText = \$b['button_text'] ?? null;
                \$btnUrl = \$b['button_url'] ?? null;
                
                \$markup = null;
                if (\$btnText && \$btnUrl) {
                    \$markup = json_encode([
                        'inline_keyboard' => [[
                            ['text' => \$btnText, 'url' => \$btnUrl]
                        ]]
                    ]);
                }
                
                if (\$mediaType === 'video' && \$fileId) {
                    sendVideoById(\$target, \$fileId, \$text, \$markup);
                } else {
                    sendMessage(\$target, \$text, \$markup);
                }
                
                \$sent++;
                \$batch++;
            }
            
            \$b['sent_users'] = \$sent;
            if (\$sent >= \$total) {
                \$b['status'] = 'completed';
            }
            \$changed = true;
            break;
        }
    }
    
    if (\$changed) {
        saveJson(BROADCAST_FILE, \$broadcasts);
    }
}

// Run broadcast queue to handle background tasks progressive chunks
processBroadcastQueue(3);

// ===================================================================
// TELEGRAM WEBHOOK INCOMING REQUEST HANDLER
// ===================================================================
\$input = json_decode(\$GLOBALS['RAW_POST_INPUT'] ?? '', true) ?? [];

if (isset(\$input['update_id'])) {
    \$message = \$input['message'] ?? null;
    \$callback = \$input['callback_query'] ?? null;

    if (\$callback) {
        \$chatId = \$callback['message']['chat']['id'] ?? '';
        \$messageId = \$callback['message']['message_id'] ?? '';
        \$data = \$callback['data'] ?? '';
        \$userId = (string)(\$callback['from']['id'] ?? '');
        \$firstName = \$callback['from']['first_name'] ?? 'Foydalanuvchi';
        \$username = \$callback['from']['username'] ?? '';

        upsertUser(\$userId, \$firstName, \$username);

        if (strpos(\$data, 'subcheck_') === 0) {
            \$movieCode = substr(\$data, 9);
            \$missing = getMissingChannelsApi(\$userId);
            
            if (empty(\$missing)) {
                callTelegram('answerCallbackQuery', [
                    'callback_query_id' => \$callback['id'],
                    'text' => "🎉 Rahmat! Homiy obunalar muvaffaqiyatli tasdiqlandi.",
                    'show_alert' => true
                ]);
                callTelegram('deleteMessage', ['chat_id' => \$chatId, 'message_id' => \$messageId]);
                
                \$movies = loadMovies();
                if (isset(\$movies[\$movieCode])) {
                    \$m = \$movies[\$movieCode];
                    callTelegram('sendVideo', [
                        'chat_id' => \$chatId,
                        'video' => \$m['file_id'] ?? '',
                        'caption' => "🎬 <b>{\$m['title']}</b>\\n\\n🍿 Yoqimli tomosha!",
                        'parse_mode' => 'HTML'
                    ]);
                }
            } else {
                callTelegram('answerCallbackQuery', [
                    'callback_query_id' => \$callback['id'],
                    'text' => "⚠️ Siz hali hamma homiy kanallarga a'zo bo'lmadingiz! Iltimos obuna bo'ling.",
                    'show_alert' => true
                ]);
            }
        }
        exit;
    }

    if (\$message) {
        \$chatId = \$message['chat']['id'] ?? '';
        \$userId = (string)(\$message['from']['id'] ?? '');
        \$text = trim(\$message['text'] ?? '');
        \$firstName = \$message['from']['first_name'] ?? 'Foydalanuvchi';
        \$username = \$message['from']['username'] ?? '';

        upsertUser(\$userId, \$firstName, \$username);

        if (str_starts_with(\$text, '/start')) {
            \$parts = explode(' ', \$text);
            \$deepCode = \$parts[1] ?? '';
            if (\$deepCode) {
                \$text = \$deepCode;
            } else {
                \$webAppUrl = "https://" . \$_SERVER['HTTP_HOST'] . \$_SERVER['SCRIPT_NAME'];
                sendMessage(\$chatId, "<b>Assalomu alaykum, {\$firstName}!</b>\\n\\n🍿 Kino Olami Mini App botimizga xush kelibsiz!\\n\\nKinolarni tomosha qilish uchun uning kodini yozing yoki pastdagi tugma orqali Mini App'ni oching 👇", json_encode([
                    'inline_keyboard' => [[
                        ['text' => '🎬 Mini Appni Ochish', 'web_app' => ['url' => \$webAppUrl]]
                    ]]
                ]));
                exit;
            }
        }

        if (str_starts_with(\$text, '/approve ') && \$userId === ADMIN_ID) {
            \$id = (int)trim(substr(\$text, 9));
            \$payments = loadPayments();
            \$found = false;
            foreach (\$payments as &\$p) {
                if (\$p['id'] === \$id) {
                    \$p['status'] = 'approved';
                    \$days = (int)(\$p['plan']['days'] ?? 30);
                    grantVip(\$p['user_id'], \$days);
                    sendMessage(\$p['user_id'], "🎉 <b>Tabriklaymiz! To'lovingiz tasdiqlandi.</b>\\nSizga {\$days} kunlik VIP premium status berildi!");
                    \$found = true;
                    break;
                }
            }
            if (\$found) {
                savePayments(\$payments);
                sendMessage(\$chatId, "✅ To'lov (#{\$id}) tasdiqlandi va foydalanuvchiga VIP berildi.");
            } else {
                sendMessage(\$chatId, "❌ To'lov (#{\$id}) topilmadi.");
            }
            exit;
        }

        if (str_starts_with(\$text, '/reject ') && \$userId === ADMIN_ID) {
            \$id = (int)trim(substr(\$text, 8));
            \$payments = loadPayments();
            \$found = false;
            foreach (\$payments as &\$p) {
                if (\$p['id'] === \$id) {
                    \$p['status'] = 'rejected';
                    sendMessage(\$p['user_id'], "❌ <b>VIP To'lov so'rovingiz tasdiqlanmadi!</b>\\nSkrinshotni to'g'ri yuklaganingizga ishonch hosil qiling yoki adminga murojaat qiling.");
                    \$found = true;
                    break;
                }
            }
            if (\$found) {
                savePayments(\$payments);
                sendMessage(\$chatId, "❌ To'lov (#{\$id}) rad etildi.");
            } else {
                sendMessage(\$chatId, "❌ To'lov (#{\$id}) topilmadi.");
            }
            exit;
        }

        // Agar foydalanuvchi kino kodini yozgan bo'lsa
        if (!empty(\$text) && !str_starts_with(\$text, '/')) {
            \$code = trim(\$text);
            \$movies = loadMovies();
            
            if (isset(\$movies[\$code])) {
                \$movie = \$movies[\$code];
                
                // 1. Homiy kanallarni tekshirish
                if (!isVip(\$userId)) {
                    \$missing = getMissingChannelsApi(\$userId);
                    if (!empty(\$missing)) {
                        \$buttons = [];
                        foreach (\$missing as \$ch) {
                            \$buttons[] = [['text' => "📢 " . \$ch['title'], 'url' => "https://t.me/" . ltrim(\$ch['username'], '@')]];
                        }
                        \$buttons[] = [['text' => "✅ Obunani Tasdiqlash", 'callback_data' => "subcheck_" . \$code]];
                        sendMessage(\$chatId, "⚠️ <b>Kinolarni yuklab olish uchun homiy kanallarga a'zo bo'lishingiz shart:</b>", json_encode(['inline_keyboard' => \$buttons]));
                        exit;
                    }
                }

                // 2. VIP tekshiruvi
                if (!empty(\$movie['vip_only']) && !isVip(\$userId)) {
                    \$webAppUrl = "https://" . \$_SERVER['HTTP_HOST'] . \$_SERVER['SCRIPT_NAME'];
                    sendMessage(\$chatId, "🔒 <b>Ushbu material faqat VIP a'zolar uchun!</b>\\nVIP sotib olish va barcha kinolarni ochish uchun Mini App'ga kiring va Profil bo'limiga o'ting 👇", json_encode([
                        'inline_keyboard' => [[
                            ['text' => '👑 VIP Sotib Olish', 'web_app' => ['url' => \$webAppUrl]]
                        ]]
                    ]));
                    exit;
                }

                // 3. Serial yoki Kino yuborish
                \$movies[\$code]['views'] = (\$movies[\$code]['views'] ?? 0) + 1;
                saveJson(MOVIES_FILE, \$movies);

                if ((\$movie['type'] ?? 'movie') === 'series') {
                    \$webAppUrl = "https://" . \$_SERVER['HTTP_HOST'] . \$_SERVER['SCRIPT_NAME'];
                    sendMessage(\$chatId, "🎬 <b>{\$movie['title']} (Serial)</b>\\n\\nSerialning barcha qismlarini Mini App orqali tomosha qilishingiz mumkin 👇", json_encode([
                        'inline_keyboard' => [[
                            ['text' => '🎬 Serialni ko\'rish', 'web_app' => ['url' => \$webAppUrl]]
                        ]]
                    ]));
                } else {
                    sendVideoById(\$chatId, \$movie['file_id'] ?? '', "🎬 <b>{\$movie['title']}</b>\\n🎭 Janr: {\$movie['genre']} · ⭐ Reyting: {\$movie['rating']}\\n\\n🍿 Yoqimli tomosha!");
                }
            } else {
                \$webAppUrl = "https://" . \$_SERVER['HTTP_HOST'] . \$_SERVER['SCRIPT_NAME'];
                sendMessage(\$chatId, "❌ Bunday kodli kino topilmadi. Barcha kinolarni ko'rish va qidirish uchun Mini App'ga kiring 👇", json_encode([
                    'inline_keyboard' => [[
                        ['text' => '🎬 Mini Appni ochish', 'web_app' => ['url' => \$webAppUrl]]
                    ]]
                ]));
            }
        }
    }
    exit;
}

// ===================================================================
// API REQUESTS INTERCEPTOR (JSON API ACTIONS FOR REACT MINI APP)
// ===================================================================
// Merge raw input, POST and GET for robust parameter access
\$rawInput = \$GLOBALS['RAW_POST_INPUT'] ?? '';
\$jsonInput = json_decode(\$rawInput, true);
if (!is_array(\$jsonInput)) {
    \$jsonInput = [];
}
\$input = array_merge(\$_GET, \$_POST, \$jsonInput);

\$action = \$input['action'] ?? '';

if (\$_SERVER['REQUEST_METHOD'] === 'POST' && !empty(\$action)) {
    // Admin Amallari Xavfsizligi Tekshiruvi
    \$adminActions = [
        'dashboard', 'list_all_movies', 'save_movie', 'delete_movie', 
        'save_episode', 'list_channels', 'save_channel', 'delete_channel',
        'list_users', 'set_vip', 'list_payments', 'approve_payment', 'reject_payment',
        'save_settings', 'send_broadcast'
    ];

    if (in_array(\$action, \$adminActions)) {
        \$password = \$input['admin_password'] ?? \$_COOKIE['admin_password'] ?? '';
        \$initData = \$input['initData'] ?? '';
        \$tgUserId = '';
        if (!empty(\$initData)) {
            parse_str(\$initData, \$parsed);
            if (isset(\$parsed['user'])) {
                \$user = json_decode(\$parsed['user'], true);
                \$tgUserId = (string)(\$user['id'] ?? '');
            }
        }

        if (\$password !== 'begzod2026' && \$password !== ADMIN_ID && \$tgUserId !== ADMIN_ID) {
            respond(['ok' => false, 'error' => 'Ruxsat berilmagan (Admin emas)'], 403);
        }
    }

    switch (\$action) {
        // ADMIN HANDLERS
        case 'dashboard':
            \$movies = loadMovies();
            \$users = loadUsers();
            \$payments = loadPayments();
            
            \$views = 0;
            foreach (\$movies as \$m) \$views += \$m['views'] ?? 0;
            
            respond([
                'ok' => true,
                'movie_count' => count(array_filter(\$movies, function(\$m) { return (\$m['type'] ?? 'movie') === 'movie'; })),
                'series_count' => count(array_filter(\$movies, function(\$m) { return (\$m['type'] ?? 'movie') === 'series'; })),
                'total_views' => \$views,
                'user_count' => count(\$users),
                'channel_count' => count(loadChannels()),
                'pending_payments' => count(array_filter(\$payments, function(\$p) { return (\$p['status'] ?? 'pending') === 'pending'; }))
            ]);
            break;

        case 'list_all_movies':
            \$movies = loadMovies();
            \$res = [];
            foreach (\$movies as \$code => \$m) {
                \$m['code'] = \$code;
                \$res[] = \$m;
            }
            respond(['ok' => true, 'movies' => array_reverse(\$res)]);
            break;

        case 'save_movie':
            \$movies = loadMovies();
            \$code = trim(\$input['code'] ?? '');
            if (empty(\$code)) respond(['ok' => false, 'error' => 'Kino kodi kiritilmadi']);
            
            \$file_id = \$input['file_id'] ?? '';
            \$postUrl = trim(\$input['channel_post_url'] ?? '');
            
            if (empty(\$file_id) && !empty(\$postUrl)) {
                \$fetchRes = fetchVideoFileIdFromChannelPost(\$postUrl);
                if (\$fetchRes['ok']) {
                    \$file_id = \$fetchRes['file_id'];
                } else {
                    respond(['ok' => false, 'error' => \$fetchRes['error']]);
                }
            }

            \$movies[\$code] = [
                'type' => \$input['type'] ?? 'movie',
                'title' => \$input['title'] ?? '',
                'description' => \$input['description'] ?? '',
                'rating' => isset(\$input['rating']) ? (float)\$input['rating'] : null,
                'genre' => \$input['genre'] ?? '',
                'year' => \$input['year'] ?? '',
                'trailer_url' => \$input['trailer_url'] ?? '',
                'vip_only' => !empty(\$input['vip_only']),
                'file_id' => \$file_id,
                'views' => \$movies[\$code]['views'] ?? 0,
                'likes' => \$movies[\$code]['likes'] ?? [],
                'dislikes' => \$movies[\$code]['dislikes'] ?? [],
                'episodes' => \$movies[\$code]['episodes'] ?? [],
                'added_at' => date('Y-m-d H:i:s')
            ];
            saveMovies(\$movies);
            respond(['ok' => true, 'file_id' => \$file_id]);
            break;

        case 'delete_movie':
            \$movies = loadMovies();
            unset(\$movies[\$input['code']]);
            saveMovies(\$movies);
            respond(['ok' => true]);
            break;

        case 'list_channels':
            respond(['ok' => true, 'channels' => loadChannels()]);
            break;

        case 'save_channel':
            \$channels = loadChannels();
            \$username = trim(\$input['username'] ?? '');
            if (empty(\$username)) respond(['ok' => false, 'error' => 'Kanal username kiritilmadi']);
            if (\$username[0] !== '@') \$username = '@' . \$username;
            \$channels[] = ['username' => \$username, 'title' => \$input['title'] ?? \$username];
            saveChannels(\$channels);
            respond(['ok' => true]);
            break;

        case 'delete_channel':
            \$channels = loadChannels();
            \$channels = array_values(array_filter(\$channels, function(\$c) use (\$input) {
                return \$c['username'] !== \$input['username'];
            }));
            saveChannels(\$channels);
            respond(['ok' => true]);
            break;

        case 'list_users':
            \$users = loadUsers();
            \$res = [];
            foreach (\$users as \$id => \$u) {
                \$u['id'] = \$id;
                \$u['is_vip'] = \$u['vip_until'] && strtotime(\$u['vip_until']) > time();
                \$res[] = \$u;
            }
            respond(['ok' => true, 'users' => array_reverse(\$res)]);
            break;

        case 'set_vip':
            \$users = loadUsers();
            \$userId = \$input['user_id'] ?? '';
            if (isset(\$users[\$userId])) {
                if (\$input['vip_action'] === 'revoke') {
                    \$users[\$userId]['vip_until'] = null;
                } else {
                    \$days = (int)(\$input['days'] ?? 30);
                    \$users[\$userId]['vip_until'] = date('Y-m-d H:i:s', time() + (\$days * 86400));
                }
                saveUsers(\$users);
                respond(['ok' => true]);
            } else {
                respond(['ok' => false, 'error' => 'Foydalanuvchi topilmadi']);
            }
            break;

        case 'list_payments':
            respond(['ok' => true, 'payments' => array_reverse(loadPayments())]);
            break;

        case 'approve_payment':
            \$payments = loadPayments();
            \$id = (int)(\$input['id'] ?? 0);
            foreach (\$payments as &\$p) {
                if (\$p['id'] === \$id) {
                    \$p['status'] = 'approved';
                    \$days = (int)(\$p['plan']['days'] ?? 30);
                    grantVip(\$p['user_id'], \$days);
                    sendMessage(\$p['user_id'], "🎉 <b>Tabriklaymiz! To'lovingiz tasdiqlandi.</b>\\nSizga {\$days} kunlik VIP premium status berildi!");
                    break;
                }
            }
            savePayments(\$payments);
            respond(['ok' => true]);
            break;

        case 'reject_payment':
            \$payments = loadPayments();
            \$id = (int)(\$input['id'] ?? 0);
            foreach (\$payments as &\$p) {
                if (\$p['id'] === \$id) {
                    \$p['status'] = 'rejected';
                    sendMessage(\$p['user_id'], "❌ <b>VIP To'lov so'rovingiz tasdiqlanmadi!</b>\\nSkrinshotni to'g'ri yuklaganingizga ishonch hosil qiling yoki adminga murojaat qiling.");
                    break;
                }
            }
            savePayments(\$payments);
            respond(['ok' => true]);
            break;

        case 'save_settings':
            \$sett = getSettings();
            if (isset(\$input['card_number'])) \$sett['card_number'] = \$input['card_number'];
            if (isset(\$input['card_owner'])) \$sett['card_owner'] = \$input['card_owner'];
            if (isset(\$input['plans'])) \$sett['plans'] = \$input['plans'];
            saveSettings(\$sett);
            respond(['ok' => true]);
            break;

        case 'send_broadcast':
            \$text = \$input['text'] ?? '';
            \$media_type = \$input['media_type'] ?? 'none';
            \$file_id = \$input['file_id'] ?? '';
            \$button_text = \$input['button_text'] ?? '';
            \$button_url = \$input['button_url'] ?? '';
            
            \$broadcasts = loadJson(BROADCAST_FILE, []);
            \$id = count(\$broadcasts) > 0 ? max(array_column(\$broadcasts, 'id')) + 1 : 1;
            
            \$broadcasts[] = [
                'id' => \$id,
                'text' => \$text,
                'media_type' => \$media_type,
                'file_id' => \$file_id,
                'button_text' => \$button_text,
                'button_url' => \$button_url,
                'status' => 'pending',
                'sent_users' => 0,
                'created_at' => date('Y-m-d H:i:s')
            ];
            saveJson(BROADCAST_FILE, \$broadcasts);
            
            // Start queue ticking
            processBroadcastQueue(15);
            respond(['ok' => true]);
            break;

        // USER APPS ENDPOINTS
        case 'list_movies':
            \$movies = loadMovies();
            \$res = [];
            \$query = isset(\$input['query']) ? strtolower(\$input['query']) : '';
            foreach (\$movies as \$code => \$m) {
                if (\$query !== '') {
                    if (strpos(strtolower(\$code), \$query) === false && strpos(strtolower(\$m['title'] ?? ''), \$query) === false) {
                        continue;
                    }
                }
                \$m['code'] = \$code;
                \$res[] = \$m;
            }
            respond(['ok' => true, 'movies' => \$res]);
            break;

        case 'favorites':
            \$userId = \$input['user_id'] ?? ADMIN_ID;
            \$users = loadUsers();
            \$favs = \$users[\$userId]['favorites'] ?? [];
            \$movies = loadMovies();
            \$res = [];
            foreach (\$favs as \$code) {
                if (isset(\$movies[\$code])) {
                    \$movies[\$code]['code'] = \$code;
                    \$res[] = \$movies[\$code];
                }
            }
            respond(['ok' => true, 'movies' => \$res]);
            break;

        case 'toggle_favorite':
            \$userId = \$input['user_id'] ?? ADMIN_ID;
            \$code = \$input['code'] ?? '';
            \$users = loadUsers();
            if (isset(\$users[\$userId])) {
                \$favs = \$users[\$userId]['favorites'] ?? [];
                if (in_array(\$code, \$favs)) {
                    \$favs = array_values(array_filter(\$favs, function(\$c) use (\$code) { return \$c !== \$code; }));
                    \$isFav = false;
                } else {
                    \$favs[] = \$code;
                    \$isFav = true;
                }
                \$users[\$userId]['favorites'] = \$favs;
                saveUsers(\$users);
                respond(['ok' => true, 'is_favorite' => \$isFav]);
            } else {
                respond(['ok' => false, 'error' => 'Foydalanuvchi topilmadi']);
            }
            break;

        case 'profile':
            \$userId = \$input['user_id'] ?? ADMIN_ID;
            \$users = loadUsers();
            \$u = \$users[\$userId] ?? ['first_name' => 'Foydalanuvchi', 'username' => '', 'vip_until' => null];
            \$sett = getSettings();
            respond([
                'ok' => true,
                'first_name' => \$u['first_name'] ?? 'Foydalanuvchi',
                'is_vip' => \$u['vip_until'] && strtotime(\$u['vip_until']) > time(),
                'vip_until' => \$u['vip_until'] ? date('d.m.Y H:i', strtotime(\$u['vip_until'])) : null,
                'card_number' => \$sett['card_number'],
                'card_owner' => \$sett['card_owner'],
                'plans' => \$sett['plans']
            ]);
            break;

        case 'request_vip':
            \$payments = loadPayments();
            \$userId = \$input['user_id'] ?? ADMIN_ID;
            \$users = loadUsers();
            \$u = \$users[\$userId] ?? ['first_name' => 'Foydalanuvchi', 'username' => ''];
            
            \$planId = \$input['plan_id'] ?? '';
            \$sett = getSettings();
            \$chosenPlan = null;
            foreach (\$sett['plans'] as \$p) {
                if (\$p['id'] === \$planId) { \$chosenPlan = \$p; break; }
            }
            
            \$id = count(\$payments) > 0 ? max(array_column(\$payments, 'id')) + 1 : 101;
            \$payments[] = [
                'id' => \$id,
                'user_id' => \$userId,
                'first_name' => \$u['first_name'] ?? 'Foydalanuvchi',
                'username' => \$u['username'] ?? '',
                'plan' => \$chosenPlan,
                'status' => 'pending',
                'receipt_url' => \$input['receipt_data'] ?? null,
                'requested_at' => date('Y-m-d H:i:s')
            ];
            savePayments(\$payments);
            
            // Notify Admin
            sendMessage(ADMIN_ID, "💳 <b>Yangi VIP to'lov so'rovi (#{\$id})</b>\\n\\nFoydalanuvchi: {\$u['first_name']}\\nID: <code>{\$userId}</code>\\nTarif: " . (\$chosenPlan['label'] ?? '') . "\\n\\nTasdiqlash: /approve {\$id}\\nRad etish: /reject {\$id}");
            respond(['ok' => true]);
            break;
            
        default:
            respond(['ok' => false, 'error' => 'Noma\\\'lum API so\\\'rovi']);
            break;
    }
    exit;
}

function respond(\$data, \$code = 200) {
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
    header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
    header('Content-Type: application/json; charset=utf-8');
    http_response_code(\$code);
    echo json_encode(\$data, JSON_UNESCAPED_UNICODE);
    exit;
}

function getMissingChannelsApi(\$userId) {
    \$channels = loadChannels();
    \$missing = [];
    foreach (\$channels as \$ch) {
        if (!isMemberOfChannel(\$userId, \$ch['username'])) {
            \$missing[] = \$ch;
        }
    }
    return \$missing;
}

// ===================================================================
// 3. GET / BROWSER INTERFACE RENDERER
// ===================================================================
\$view = \$_GET['view'] ?? '';

// ADMIN PANEL VIEW
if (\$view === 'admin') {
?>
<!DOCTYPE html>
<html lang="uz">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<title>Admin Panel — Kino Olami</title>
<script src="https://telegram.org/js/telegram-web-app.js"></script>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600;700&display=swap');
  :root {
    --bg: #0e0c14; --bg-elevated: #161320; --card: #1a1726; --line: rgba(255,255,255,0.08); --line-soft: rgba(255,255,255,0.05);
    --text: #f3efe7; --text-dim: #8d8a9c; --text-faint: #5e5b6e; --rust: #c06a4a; --gold: #d9b25c; --green: #5fae6e; --red: #c0584a;
    --radius-lg: 18px; --radius-md: 13px;
  }
  * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
  html, body { margin:0; padding:0; background: var(--bg); color: var(--text); font-family: 'Inter', sans-serif; }
  body { padding-bottom: 88px; }
  .hidden { display:none !important; }
  header.top { padding: 18px; position: sticky; top:0; z-index: 8; background: linear-gradient(to bottom, var(--bg) 80%, transparent); backdrop-filter: blur(6px); }
  .brand-row { display:flex; align-items:center; gap:10px; }
  .brand-row .mark { width:36px; height:36px; border-radius:10px; background: rgba(192,106,74,0.18); border: 1px solid rgba(192,106,74,0.35); display:flex; align-items:center; justify-content:center; font-size:16px; }
  .brand-row h1 { font-size: 19px; font-weight:600; margin:0; }
  .brand-row .tag { font-size: 11px; color: var(--text-dim); margin-top:1px; }
  .tab-row { display:flex; gap: 4px; margin-top: 14px; background: var(--bg-elevated); border-radius: 100px; padding: 4px; overflow-x:auto; }
  .tab-btn { flex-shrink:0; text-align:center; padding: 8px 14px; border-radius: 100px; font-size: 12.5px; font-weight:600; color: var(--text-dim); white-space:nowrap; cursor:pointer; }
  .tab-btn.active { background: var(--rust); color:#fff; }
  main { padding: 8px 18px 18px; }
  .stat-grid { display:grid; grid-template-columns: repeat(2,1fr); gap: 10px; margin-top: 8px; }
  .stat-card { background: var(--card); border: 1px solid var(--line-soft); border-radius: var(--radius-md); padding: 14px; }
  .stat-card .num { font-family:'Fraunces',serif; font-size: 24px; font-weight:600; }
  .stat-card .label { font-size: 11.5px; color: var(--text-dim); margin-top:2px; }
  .section-head { display:flex; justify-content:space-between; align-items:center; margin: 18px 0 10px; }
  .section-head h2 { font-size: 14px; color: var(--text-dim); font-weight:600; margin:0; }
  .add-btn { background: var(--rust); color:#fff; border:none; padding: 7px 14px; border-radius: 100px; font-size: 12.5px; font-weight:700; cursor:pointer; }
  .item-card { background: var(--card); border: 1px solid var(--line-soft); border-radius: var(--radius-md); padding: 13px 14px; margin-bottom: 9px; display:flex; align-items:center; gap: 12px; }
  .item-thumb { width: 44px; height: 44px; border-radius: 9px; background: linear-gradient(160deg,#2a2438,#15121d); display:flex; align-items:center; justify-content:center; font-size: 18px; flex-shrink:0; }
  .item-info { flex:1; min-width:0; }
  .item-info .title { font-size: 14px; font-weight:600; }
  .item-info .meta { font-size: 11.5px; color: var(--text-dim); margin-top:2px; }
  .item-actions { display:flex; gap:6px; flex-shrink:0; }
  .icon-btn { width: 32px; height:32px; border-radius:9px; border: 1px solid var(--line); background: var(--bg-elevated); display:flex; align-items:center; justify-content:center; font-size:14px; cursor:pointer; }
  .sheet-backdrop { position:fixed; inset:0; background: rgba(0,0,0,0.65); z-index:60; opacity:0; pointer-events:none; transition: opacity .2s ease; display:flex; align-items:flex-end; }
  .sheet-backdrop.show { opacity:1; pointer-events:auto; }
  .sheet { width:100%; max-height: 88vh; overflow-y:auto; background: var(--bg-elevated); border-radius: 20px 20px 0 0; padding: 20px; transform: translateY(100%); transition: transform .25s cubic-bezier(.2,.8,.2,1); border-top: 1px solid var(--line); }
  .sheet-backdrop.show .sheet { transform: translateY(0); }
  .field { margin-bottom: 13px; }
  .field label { display:block; font-size: 12px; color: var(--text-dim); margin-bottom: 6px; font-weight:600; }
  .field input, .field textarea, .field select { width:100%; background: var(--card); border: 1px solid var(--line); border-radius: 10px; padding: 11px 12px; color: var(--text); font-size: 14px; }
  .sheet-actions { display:flex; gap:10px; margin-top: 18px; }
  .sheet-actions button { flex:1; padding: 13px; border-radius: 12px; border:none; font-size: 14px; font-weight:700; cursor:pointer; }
  .btn-cancel { background: var(--card); color: var(--text-dim); border:1px solid var(--line) !important; }
  .btn-save { background: var(--rust); color:#fff; }
  .toast { position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%) translateY(10px); background: var(--card); border: 1px solid var(--line); color: var(--text); padding: 12px 18px; border-radius: 12px; font-size: 13px; opacity:0; transition: all .25s ease; z-index: 80; text-align:center; }
  .toast.show { opacity:1; transform: translateX(-50%) translateY(0); }
</style>
</head>
<body>
  <div id="admin-panel-layout" class="hidden">
    <header class="top">
      <div class="brand-row">
        <div class="mark">⚙️</div>
        <div>
          <h1>Admin Panel</h1>
          <div class="tag">Kino Olami boshqaruvi</div>
        </div>
      </div>
      <div class="tab-row">
        <div class="tab-btn active" data-tab="dashboard">Bosh sahifa</div>
        <div class="tab-btn" data-tab="movies">Kinolar</div>
        <div class="tab-btn" data-tab="channels">Kanallar</div>
        <div class="tab-btn" data-tab="users">Foydalanuvchilar</div>
        <div class="tab-btn" data-tab="payments">To'lovlar</div>
        <div class="tab-btn" data-tab="broadcast">Xabar yuborish</div>
      </div>
    </header>

    <main id="content"></main>
  </div>

  <div id="login-container" class="hidden" style="max-width:400px; margin: 100px auto 30px; padding:30px 20px; background:var(--bg-elevated); border-radius:var(--radius-lg); border:1px solid var(--line); text-align:center; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
    <div style="font-size:48px; margin-bottom:15px;">🔒</div>
    <h2 style="margin:0 0 10px; font-size:22px; font-weight:700;">Admin Kirish</h2>
    <p style="font-size:12px; color:var(--text-dim); margin-bottom:24px; line-height:1.5;">Boshqaruv paneliga kirish uchun parolni kiriting (begzod2026).</p>
    <div class="field" style="text-align:left;">
      <label>Parol</label>
      <input type="password" id="login_password" placeholder="Parolni kiriting..." style="background:var(--bg); border:1px solid var(--line); text-align:center; font-size:16px;">
    </div>
    <div id="login-error" class="hidden" style="color:var(--red); font-size:13px; margin: 12px 0; font-weight:600;">Noto'g'ri parol!</div>
    <button class="add-btn" id="loginBtn" style="width:100%; padding:14px; font-size:14px; border-radius:10px;" onclick="tryLogin()">Kirish</button>
  </div>

  <div class="sheet-backdrop" id="movieSheet">
    <div class="sheet">
      <h2 id="movieSheetTitle">Kino qo'shish</h2>
      <div class="field"><label>Kod (Kino kodi)</label><input id="f_code" placeholder="Masalan: 1001"></div>
      <div class="field">
        <label>Turi</label>
        <select id="f_type">
          <option value="movie">Oddiy kino</option>
          <option value="series">Serial</option>
        </select>
      </div>
      <div class="field"><label>Nomi</label><input id="f_title" placeholder="Kino nomi"></div>
      <div class="field"><label>Janr</label><input id="f_genre" placeholder="Fantastika"></div>
      <div class="field"><label>Yil</label><input id="f_year" placeholder="2024"></div>
      <div class="field"><label>Tavsif</label><textarea id="f_description" placeholder="Qisqa tavsif..."></textarea></div>
      <div class="field"><label>Reyting (0-10)</label><input id="f_rating" placeholder="8.5"></div>
      <div class="field"><label>YouTube Treyler havolasi</label><input id="f_trailer" placeholder="https://youtube.com/watch?v=..."></div>
      <div class="field"><label>Telegram File ID (Faqat kino bo'lsa)</label><input id="f_file_id" placeholder="File ID"></div>
      <div class="field"><label>Yoki Kanal Post Havolasi (avto-olish)</label><input id="f_channel_post" placeholder="https://t.me/kanal/123"></div>
      <div style="display:flex; gap:10px; margin-bottom:13px; margin-top: 10px;">
         <input type="checkbox" id="f_vip"> <label for="f_vip" style="font-size:13px;">🔒 Faqat VIP obunachilar uchun</label>
      </div>
      <div class="sheet-actions">
        <button class="btn-cancel" id="movieCancelBtn">Bekor qilish</button>
        <button class="btn-save" id="movieSaveBtn">Saqlash</button>
      </div>
    </div>
  </div>

  <div class="toast" id="toast"></div>

<script>
const tg = window.Telegram?.WebApp;
tg?.ready();
tg?.expand();

const API_URL = 'kino.php';
const state = { tab: 'dashboard', movies: [], channels: [], users: [], payments: [] };

async function callApi(action, payload = {}) {
  const initData = tg?.initData || '';
  const admin_password = localStorage.getItem('admin_password') || '';
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, initData, admin_password, ...payload })
  });
  return res.json();
}

async function checkAuth() {
  const hasInitData = tg && tg.initData;
  const hasLocalPassword = localStorage.getItem('admin_password');

  if (hasInitData || hasLocalPassword) {
    const data = await callApi('dashboard');
    if (data.ok) {
      document.getElementById('admin-panel-layout').classList.remove('hidden');
      renderTab();
      return;
    }
  }
  document.getElementById('admin-panel-layout').classList.add('hidden');
  document.getElementById('login-container').classList.remove('hidden');
}

async function tryLogin() {
  const pass = document.getElementById('login_password').value.trim();
  const errorEl = document.getElementById('login-error');
  const btnEl = document.getElementById('loginBtn');
  
  localStorage.setItem('admin_password', pass);
  const data = await callApi('dashboard');

  if (data.ok) {
    document.getElementById('login-container').classList.add('hidden');
    document.getElementById('admin-panel-layout').classList.remove('hidden');
    renderTab();
  } else {
    localStorage.removeItem('admin_password');
    errorEl.classList.remove('hidden');
  }
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2600);
}

document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.tab = btn.dataset.tab;
    renderTab();
  });
});

function renderTab() {
  const content = document.getElementById('content');
  content.innerHTML = '<div style="text-align:center; padding:44px;">Yuklanmoqda...</div>';
  if (state.tab === 'dashboard') loadDashboard();
  else if (state.tab === 'movies') loadMovies();
  else if (state.tab === 'channels') loadChannels();
  else if (state.tab === 'users') loadUsers();
  else if (state.tab === 'payments') loadPayments();
  else if (state.tab === 'broadcast') loadBroadcastTab();
}

async function loadDashboard() {
  const data = await callApi('dashboard');
  if (!data.ok) { document.getElementById('content').innerHTML = 'Xatolik!'; return; }
  document.getElementById('content').innerHTML = \`
    <div class="stat-grid">
      <div class="stat-card"><div class="num">\${data.movie_count}</div><div class="label">Kinolar</div></div>
      <div class="stat-card"><div class="num">\${data.series_count}</div><div class="label">Seriallar</div></div>
      <div class="stat-card"><div class="num">\${data.total_views}</div><div class="label">Ko'rishlar</div></div>
      <div class="stat-card"><div class="num">\${data.user_count}</div><div class="label">A'zolar</div></div>
    </div>
  \`;
}

async function loadMovies() {
  const data = await callApi('list_all_movies');
  state.movies = data.movies || [];
  document.getElementById('content').innerHTML = \`
    <div class="section-head"><h2>Kinolar (\${state.movies.length})</h2><button class="add-btn" onclick="openMovieSheet()">+ Qo'shish</button></div>
    \${state.movies.map(m => \`
      <div class="item-card">
        <div class="item-thumb">🎬</div>
        <div class="item-info"><div class="title">\${m.title}</div><div class="meta">#\${m.code} · \${m.genre} · Reyting: \${m.rating || 'Yo\\'q'} \${m.vip_only ? '👑 VIP' : ''}</div></div>
        <button class="icon-btn" onclick="deleteMovie('\${m.code}')">🗑️</button>
      </div>
    \`).join('')}
  \`;
}

function openMovieSheet() {
  document.getElementById('movieSheet').classList.add('show');
}
document.getElementById('movieCancelBtn').addEventListener('click', () => document.getElementById('movieSheet').classList.remove('show'));

document.getElementById('movieSaveBtn').addEventListener('click', async () => {
  const payload = {
    code: document.getElementById('f_code').value.trim(),
    type: document.getElementById('f_type').value,
    title: document.getElementById('f_title').value.trim(),
    genre: document.getElementById('f_genre').value.trim(),
    year: document.getElementById('f_year').value.trim(),
    description: document.getElementById('f_description').value.trim(),
    rating: document.getElementById('f_rating').value.trim(),
    trailer_url: document.getElementById('f_trailer').value.trim(),
    file_id: document.getElementById('f_file_id').value.trim(),
    channel_post_url: document.getElementById('f_channel_post').value.trim(),
    vip_only: document.getElementById('f_vip').checked
  };
  showToast('⏳ Saqlanmoqda (Video yuklanayotgan bo\\\'lsa kutib turing)...');
  const data = await callApi('save_movie', payload);
  if (data.ok) { 
    showToast('Muvaffaqiyatli saqlandi!'); 
    document.getElementById('movieSheet').classList.remove('show'); 
    loadMovies(); 
    // Clear fields
    document.getElementById('f_code').value = '';
    document.getElementById('f_title').value = '';
    document.getElementById('f_genre').value = '';
    document.getElementById('f_year').value = '';
    document.getElementById('f_description').value = '';
    document.getElementById('f_rating').value = '';
    document.getElementById('f_trailer').value = '';
    document.getElementById('f_file_id').value = '';
    document.getElementById('f_channel_post').value = '';
    document.getElementById('f_vip').checked = false;
  }
  else showToast(data.error || 'Xatolik!');
});

async function deleteMovie(code) {
  if (confirm('Ushbu kinoni rostdan ham o\\\'chirmoqchimisiz?')) {
    const data = await callApi('delete_movie', { code });
    if (data.ok) loadMovies();
  }
}

async function loadChannels() {
  const data = await callApi('list_channels');
  document.getElementById('content').innerHTML = \`
    <div class="section-head"><h2>Homiy Kanallar</h2><button class="add-btn" onclick="addChannel()">+ Qo'shish</button></div>
    \${(data.channels || []).map(c => \`
      <div class="item-card">
        <div class="item-thumb">📢</div>
        <div class="item-info"><div class="title">\${c.title}</div><div class="meta">\${c.username}</div></div>
        <button class="icon-btn" onclick="deleteChannel('\${c.username}')">🗑️</button>
      </div>
    \`).join('')}
  \`;
}

async function addChannel() {
  const user = prompt('Kanal usernamesini yozing (masalan: @kinouz_cinema):');
  if (user) {
    const data = await callApi('save_channel', { username: user, title: user });
    if (data.ok) loadChannels();
    else alert(data.error || 'Xatolik!');
  }
}

async function deleteChannel(username) {
  const data = await callApi('delete_channel', { username });
  if (data.ok) loadChannels();
}

async function loadUsers() {
  const data = await callApi('list_users');
  document.getElementById('content').innerHTML = \`
    <div class="section-head"><h2>Foydalanuvchilar (\${(data.users || []).length})</h2></div>
    \${(data.users || []).map(u => \`
      <div class="item-card">
        <div class="item-thumb">👤</div>
        <div class="item-info"><div class="title">\${u.first_name || 'Ismsiz'}</div><div class="meta">\${u.username ? '@'+u.username : 'ID: '+u.id} \${u.is_vip ? '👑 VIP' : ''}</div></div>
        <button class="add-btn" onclick="toggleVip('\${u.id}', \${u.is_vip})">\${u.is_vip ? 'VIP o\\'chirish' : 'VIP berish'}</button>
      </div>
    \`).join('')}
  \`;
}

async function toggleVip(id, isVip) {
  const action = isVip ? 'revoke' : 'grant';
  const data = await callApi('set_vip', { user_id: id, vip_action: action, days: 30 });
  if (data.ok) loadUsers();
}

async function loadPayments() {
  const data = await callApi('list_payments');
  document.getElementById('content').innerHTML = \`
    <div class="section-head"><h2>To'lov So'rovlari</h2></div>
    \${(data.payments || []).map(p => \`
      <div class="item-card" style="flex-direction:column; align-items:flex-start;">
        <div style="display:flex; justify-content:space-between; width:100%;">
          <div class="item-info">
            <div class="title">\${p.first_name} (#\${p.id})</div>
            <div class="meta">Plan: \${p.plan ? p.plan.label : 'Noma\\'lum'} · Status: <b style="color:\${p.status === 'pending' ? 'var(--gold)' : p.status === 'approved' ? 'var(--green)' : 'var(--red)'}">\${p.status.toUpperCase()}</b></div>
            \${p.receipt_url ? \`
              <div style="margin-top:10px;">
                <a href="\${p.receipt_url}" target="_blank" style="color:var(--rust); text-decoration:underline; font-size:12px; font-weight:600;">🧾 To'lov chekini ko'rish (Yangi oynada)</a>
                <br>
                <img src="\${p.receipt_url}" style="max-width:180px; max-height:180px; border-radius:8px; border:1px solid var(--line); margin-top:8px;" alt="Chek">
              </div>
            \` : '<div style="font-size:11px; color:var(--text-faint); margin-top:6px;">Chek yuklanmagan</div>'}
          </div>
          \${p.status === 'pending' ? \`
            <div class="item-actions" style="margin-top:10px;">
              <button class="add-btn" style="background:var(--green); margin-right:5px;" onclick="approvePay(\${p.id})">Tasdiqlash</button>
              <button class="add-btn" style="background:var(--red);" onclick="rejectPay(\${p.id})">Rad etish</button>
            </div>
          \` : ''}
        </div>
      </div>
    \`).join('')}
  \`;
}

async function approvePay(id) { await callApi('approve_payment', { id }); loadPayments(); }
async function rejectPay(id) { await callApi('reject_payment', { id }); loadPayments(); }

function loadBroadcastTab() {
  document.getElementById('content').innerHTML = \`
    <div class="section-head"><h2>Xabar Tarqatish</h2></div>
    <div class="field"><label>Xabar matni</label><textarea id="b_text" placeholder="Xabarni yozing..."></textarea></div>
    <div class="field"><label>Video file_id (ixtiyoriy)</label><input id="b_file_id" placeholder="Telegram file ID kiritilsa video xabar tarqatiladi."></div>
    <div class="field"><label>Tugma matni (Ixtiyoriy)</label><input id="b_btn_text" placeholder="Kanalga o'tish"></div>
    <div class="field"><label>Tugma havolasi (Ixtiyoriy)</label><input id="b_btn_url" placeholder="https://t.me/kanal"></div>
    <button class="add-btn" style="width:100%; padding:14px; margin-top:10px;" onclick="sendBroadcast()">Broadcast Tarqatish</button>
  \`;
}

async function sendBroadcast() {
  const payload = {
    text: document.getElementById('b_text').value,
    media_type: document.getElementById('b_file_id').value ? 'video' : 'none',
    file_id: document.getElementById('b_file_id').value,
    button_text: document.getElementById('b_btn_text').value,
    button_url: document.getElementById('b_btn_url').value
  };
  const data = await callApi('send_broadcast', payload);
  if (data.ok) {
    showToast('Xabar navbatga muvaffaqiyatli qo\'shildi!');
    document.getElementById('b_text').value = '';
    document.getElementById('b_file_id').value = '';
    document.getElementById('b_btn_text').value = '';
    document.getElementById('b_btn_url').value = '';
  } else {
    showToast(data.error || 'Xatolik!');
  }
}

checkAuth();
</script>
</body>
</html>
<?php
  exit;
}

// MAIN USER CLIENT MINI APP VIEW (KINO MINI APP)
?>
<!DOCTYPE html>
<html lang="uz">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<title>Kino Olami</title>
<script src="https://telegram.org/js/telegram-web-app.js"></script>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600;700&display=swap');
  :root {
    --bg: #0e0c14; --bg-elevated: #161320; --card: #1a1726; --line: rgba(255,255,255,0.08); --line-soft: rgba(255,255,255,0.05);
    --text: #f3efe7; --text-dim: #8d8a9c; --text-faint: #5e5b6e; --rust: #c06a4a; --rust-soft: #4a2e22; --gold: #d9b25c;
    --vip-grad-1: #3a2412; --vip-grad-2: #1c1208; --radius-lg: 20px; --radius-md: 14px; --radius-sm: 10px;
  }
  * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
  html, body { margin:0; padding:0; background: var(--bg); color: var(--text); font-family: 'Inter', sans-serif; }
  body { padding-bottom: 88px; }
  header.top { padding: 20px 18px 12px; position: sticky; top: 0; z-index: 8; background: linear-gradient(to bottom, var(--bg) 75%, transparent); backdrop-filter: blur(6px); }
  .brand-row { display:flex; align-items:center; justify-content:space-between; }
  .brand h1 { font-size: 24px; font-weight: 600; margin: 0; }
  .brand .tag { color: var(--rust); font-size: 11px; letter-spacing: 1.8px; text-transform: uppercase; font-weight: 600; }
  .reel-mark { width: 38px; height: 38px; border-radius: 50%; border: 1.5px solid var(--rust); display:flex; align-items:center; justify-content:center; font-size: 16px; }
  .search-wrap { margin-top: 16px; }
  .search-box { display:flex; align-items:center; gap: 9px; background: var(--bg-elevated); border: 1px solid var(--line); border-radius: 100px; padding: 12px 16px; }
  .search-box input { flex:1; background:none; border:none; outline:none; color: var(--text); font-size: 15px; }
  .tab-row { display:flex; gap: 4px; margin-top: 16px; background: var(--bg-elevated); border-radius: 100px; padding: 4px; }
  .tab-btn { flex:1; text-align:center; padding: 9px 4px; border-radius: 100px; font-size: 13px; font-weight: 600; color: var(--text-dim); transition: all .15s ease; cursor:pointer; }
  .tab-btn.active { background: var(--rust); color: #fff; }
  main { padding: 6px 18px 18px; }
  .section-head { display:flex; align-items:baseline; justify-content:space-between; margin: 20px 0 12px; }
  .section-head h2 { font-size: 15px; font-weight: 600; margin: 0; color: var(--text-dim); }
  .grid { display:grid; grid-template-columns: repeat(2, 1fr); gap: 14px; }
  .poster-card { position: relative; border-radius: var(--radius-md); overflow:hidden; background: var(--card); border: 1px solid var(--line-soft); }
  .poster-art { height: 168px; background: linear-gradient(160deg, #261f33, #15121d); display:flex; align-items:center; justify-content:center; position:relative; overflow:hidden; }
  .poster-art img { width:100%; height:100%; object-fit: cover; }
  .fav-btn { position:absolute; top:8px; right:8px; width:30px; height:30px; border-radius:50%; background: rgba(14,12,20,0.55); display:flex; align-items:center; justify-content:center; font-size: 14px; z-index:3; border:none; color:white; }
  .vip-ribbon { position:absolute; top:8px; left:8px; background: var(--gold); color:#221a08; font-size: 9.5px; font-weight:700; padding: 3px 8px; border-radius: 6px; }
  .poster-info { padding: 10px 11px; }
  .poster-info .title { font-size: 14px; font-weight:600; margin-bottom:4px; text-overflow:ellipsis; white-space:nowrap; overflow:hidden; }
  .poster-info .meta { font-size: 11.5px; color: var(--text-dim); }
  .detail-backdrop { position:fixed; inset:0; background: rgba(0,0,0,0.65); z-index:60; opacity:0; pointer-events:none; transition: opacity .2s ease; display:flex; align-items:flex-end; }
  .detail-backdrop.show { opacity:1; pointer-events:auto; }
  .detail-sheet { width:100%; max-height: 86vh; overflow-y: auto; background: var(--bg-elevated); border-radius: 22px 22px 0 0; transform: translateY(100%); transition: transform .25s cubic-bezier(.2,.8,.2,1); border-top: 1px solid var(--line); }
  .detail-backdrop.show .detail-sheet { transform: translateY(0); }
  .detail-body { padding: 20px; }
  .watch-btn { width:100%; padding: 14px; border-radius: 12px; border:none; background: var(--rust); color:#fff; font-size: 15px; font-weight:700; cursor:pointer; }
  .buy-btn { width:100%; margin-top: 16px; padding:14px; border-radius:12px; border:none; background: var(--gold); color:#221a08; font-weight:700; cursor:pointer; }
  .vip-card { border-radius: var(--radius-lg); padding:22px 20px; margin-bottom:18px; }
  .vip-card.is-free { background: var(--card); border:1px solid var(--line); }
  .vip-card.is-vip { background: linear-gradient(150deg, var(--vip-grad-1), var(--vip-grad-2) 65%); border:1px solid rgba(217,178,92,0.25); }
  nav.bottom { position:fixed; bottom:0; left:0; right:0; background: rgba(22,19,32,0.92); border-top:1px solid var(--line); display:flex; padding:8px; z-index:10; }
  nav.bottom button { flex:1; background:none; border:none; display:flex; flex-direction:column; align-items:center; gap:3px; color: var(--text-faint); font-size:10.5px; cursor:pointer; }
  nav.bottom button.active { color: var(--rust); }
  .hidden { display:none !important; }
</style>
</head>
<body>

  <header class="top">
    <div class="brand-row">
      <div class="brand"><h1>Kino Olami</h1><div class="tag">cheksiz tomosha</div></div>
      <div class="reel-mark" onclick="window.location.href='kino.php?view=admin'" style="cursor:pointer;" title="Admin Panel">⚙️</div>
    </div>
    <div class="search-wrap">
      <div class="search-box">
        <input id="searchInput" type="text" placeholder="Nomi yoki kodi bo'yicha qidiring...">
      </div>
    </div>
    <div class="tab-row">
      <div class="tab-btn active" data-tab="all">Barchasi</div>
      <div class="tab-btn" data-tab="favorites">♡ Sevimli</div>
    </div>
  </header>

  <main id="catalogScreen">
    <div class="section-head"><h2 id="sectionTitle">Barcha kinolar</h2></div>
    <div id="movieGrid" class="grid"></div>
  </main>

  <main id="profileScreen" class="hidden" style="padding: 18px;">
    <div id="profileContent"></div>
  </main>

  <nav class="bottom">
    <button id="navCatalog" class="active"><span>🎞️</span><span>Kinolar</span></button>
    <button id="navProfile"><span>👤</span><span>Profilim</span></button>
  </nav>

  <!-- Detail modal -->
  <div class="detail-backdrop" id="detailModal">
    <div class="detail-sheet">
      <div class="detail-body" id="detailModalBody"></div>
    </div>
  </div>

  <!-- VIP payment modal with receipt upload -->
  <div class="detail-backdrop" id="payModal">
    <div class="detail-sheet">
      <div class="detail-body">
        <h2 id="payModalTitle" style="margin-top:0;">VIP to'lovini tasdiqlash</h2>
        <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--line); border-radius: 12px; padding: 12px; margin-bottom: 16px;">
          <p style="font-size: 13px; color: var(--text-dim); margin: 0 0 4px 0;">Karta raqami:</p>
          <div style="font-size: 18px; font-weight: 700; color: var(--gold); margin-bottom: 12px;" id="payCardNum"></div>
          <p style="font-size: 13px; color: var(--text-dim); margin: 0 0 4px 0;">Karta egasi:</p>
          <div style="font-size: 15px; font-weight: 600; color: var(--text); margin-bottom: 12px;" id="payCardOwner"></div>
          <p style="font-size: 13px; color: var(--text-dim); margin: 0 0 4px 0;">Tanlangan tarif:</p>
          <div style="font-size: 15px; font-weight: 600; color: var(--rust);" id="payPlanLabel"></div>
        </div>
        
        <div style="margin-bottom: 16px;">
          <label style="display: block; font-size: 13px; color: var(--text-dim); margin-bottom: 8px; font-weight: 600;">To'lov cheki (Rasm / Skrinshot) <span style="color: var(--rust);">*</span></label>
          <div style="position: relative; background: var(--bg-elevated); border: 1.5px dashed var(--line); border-radius: 12px; padding: 18px; text-align: center; cursor: pointer;" id="uploadZone">
            <input type="file" id="payReceiptFile" accept="image/*" style="position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; z-index: 10;">
            <div id="uploadPlaceholder">
              <span style="font-size: 28px; display: block; margin-bottom: 8px;">📸</span>
              <span style="font-size: 12.5px; color: var(--text-dim); display: block;">Chek rasmini yuklash uchun bosing</span>
            </div>
            <div id="uploadPreviewContainer" class="hidden">
              <img id="uploadPreviewImg" style="max-height: 120px; max-width: 100%; border-radius: 8px; margin: 0 auto 8px; display: block;" alt="Chek">
              <span style="font-size: 12px; color: var(--green); display: block; font-weight: 600;">✓ Rasm tanlandi</span>
            </div>
          </div>
        </div>
        
        <button class="watch-btn" id="submitPayBtn" style="background: var(--rust);">✅ To'ladim (Chekni yuborish)</button>
        <button class="watch-btn" onclick="closePayModal()" style="background:none; color:var(--text-dim); margin-top:10px;">Yopish</button>
      </div>
    </div>
  </div>

  <div class="toast" id="toast" style="position: fixed; bottom: 84px; left: 50%; transform: translateX(-50%) translateY(10px); background: var(--card); border: 1px solid var(--line); color: var(--text); padding: 12px 18px; border-radius: 12px; font-size: 13px; opacity:0; transition: all .25s ease; z-index: 80; text-align:center;"></div>

<script>
const tg = window.Telegram?.WebApp;
tg?.ready();
tg?.expand();

const API_URL = 'kino.php';
const state = { tab: 'all', query: '', movies: [], activeCode: null };
let currentProfile = null;

async function callApi(action, payload = {}) {
  const initData = tg?.initData || '';
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, initData, ...payload })
  });
  return res.json();
}

async function loadCatalog() {
  const action = state.tab === 'favorites' ? 'favorites' : 'list_movies';
  const data = await callApi(action, { query: state.query });
  state.movies = data.movies || [];
  renderMovies();
}

function renderMovies() {
  const grid = document.getElementById('movieGrid');
  grid.innerHTML = state.movies.map(m => \`
    <div class="poster-card" onclick="openDetail('\${m.code}')">
      <div class="poster-art">
        \${m.vip_only ? '<div class="vip-ribbon">VIP</div>' : ''}
        \${m.rating ? \`<div style="position:absolute; bottom:8px; left:8px; background:rgba(0,0,0,0.6); padding:3px 6px; border-radius:5px; font-size:11px; color:var(--gold)">★ \${m.rating}</div>\` : ''}
        <span style="font-size:32px;">🎬</span>
      </div>
      <div class="poster-info">
        <div class="title">\${m.title}</div>
        <div class="meta">#\${m.code} · \${m.genre}</div>
      </div>
    </div>
  \`).join('');
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.style.opacity = 1; t.style.transform = 'translateX(-50%) translateY(0)';
  setTimeout(() => { t.style.opacity = 0; t.style.transform = 'translateX(-50%) translateY(10px)'; }, 2600);
}

function openDetail(code) {
  const movie = state.movies.find(m => m.code === code);
  if (!movie) return;
  state.activeCode = code;

  const trailerHtml = movie.trailer_url 
    ? \`<div style="aspect-ratio: 16/9; width:100%; border-radius:12px; overflow:hidden; background:#000; margin-bottom:12px;">
         <iframe width="100%" height="100%" src="\${movie.trailer_url.replace('watch?v=', 'embed/')}" frameborder="0" allowfullscreen></iframe>
       </div>\`
    : \`<div style="aspect-ratio:16/9; width:100%; border-radius:12px; background:var(--card); display:flex; align-items:center; justify-content:center; margin-bottom:12px;">Treyler yo'q</div>\`;

  document.getElementById('detailModalBody').innerHTML = \`
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
       <button onclick="closeDetail()" style="background:none; border:none; color:var(--text-dim); font-size:13px; cursor:pointer;">← Orqaga</button>
       <span style="font-size:11px; font-weight:bold; color:var(--gold);">KOD: \${movie.code}</span>
    </div>
    \${trailerHtml}
    <h2>\${movie.title}</h2>
    <p style="color:var(--text-dim); font-size:13px;">\${movie.description || 'Ushbu kino uchun tavsif mavjud emas.'}</p>
    <button class="watch-btn" onclick="watchMovieClient('\${movie.code}')">▶️ Tomosha qilish (Botingizga yuborish)</button>
  \`;
  document.getElementById('detailModal').classList.add('show');
}

function closeDetail() { document.getElementById('detailModal').classList.remove('show'); }

async function watchMovieClient(code) {
  showToast('⏳ Jo\\'natilmoqda...');
  tg?.sendData(code); // Trigger code direct download in bot
  showToast('🎬 Kino muvaffaqiyatli jo\\'natildi! Bot chatingizni tekshiring.');
  closeDetail();
}

// Search & Nav events
document.getElementById('searchInput').addEventListener('input', (e) => { state.query = e.target.value; loadCatalog(); });
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.tab = btn.dataset.tab;
    loadCatalog();
  });
});

document.getElementById('navCatalog').addEventListener('click', () => {
  document.getElementById('navCatalog').classList.add('active');
  document.getElementById('navProfile').classList.remove('active');
  document.getElementById('catalogScreen').classList.remove('hidden');
  document.getElementById('profileScreen').classList.add('hidden');
});

document.getElementById('navProfile').addEventListener('click', async () => {
  document.getElementById('navProfile').classList.add('active');
  document.getElementById('navCatalog').classList.remove('active');
  document.getElementById('profileScreen').classList.remove('hidden');
  document.getElementById('catalogScreen').classList.add('hidden');
  
  const p = await callApi('profile');
  currentProfile = p;
  const cardClass = p.is_vip ? 'is-vip' : 'is-free';
  
  document.getElementById('profileContent').innerHTML = \`
    <h2>👋 Ism: \${p.first_name}</h2>
    <div class="vip-card \${cardClass}">
      <div style="font-size:12px; color:var(--text-dim);">STATUS</div>
      <div style="font-size:24px; font-weight:700; color:var(--gold);">\${p.is_vip ? '👑 VIP PREMIUM' : 'Oddiy A\\'zo'}</div>
      \${p.is_vip ? \`<div style="font-size:12px; margin-top:8px;">Amal qilish muddati: \${p.vip_until}</div>\` : ''}
    </div>
    <div style="background:var(--card); border-radius:12px; padding:16px; margin-bottom:18px;">
       <h3>VIP status sotib olish</h3>
       <p style="font-size:13px; color:var(--text-dim)">Karta: <b>\${p.card_number}</b><br>Ega: <b>\${p.card_owner}</b></p>
       \${(p.plans || []).map(plan => \`
          <button class="buy-btn" onclick="buyPlan('\${plan.id}')">\${plan.label} — \${plan.price}</button>
       \`).join('')}
    </div>
    <button class="watch-btn" onclick="window.location.href='kino.php?view=admin'">⚙️ Admin Panelga Kirish</button>
  \`;
});

let selectedPlanId = null;
function buyPlan(id) {
  selectedPlanId = id;
  const plan = currentProfile?.plans?.find(pl => pl.id === id);
  const label = plan ? plan.label + " (" + plan.price + ")" : id;
  document.getElementById('payCardNum').innerText = currentProfile?.card_number || "8600 1204 9084 1121";
  document.getElementById('payCardOwner').innerText = currentProfile?.card_owner || "Kinobek Kinoev";
  document.getElementById('payPlanLabel').innerText = label;
  
  // Reset preview
  document.getElementById('payReceiptFile').value = '';
  document.getElementById('uploadPlaceholder').classList.remove('hidden');
  document.getElementById('uploadPreviewContainer').classList.add('hidden');
  
  document.getElementById('payModal').classList.add('show');
}
function closePayModal() { document.getElementById('payModal').classList.remove('show'); }

document.getElementById('payReceiptFile').addEventListener('change', function(e) {
  const file = e.target.files[0];
  if (file) {
    document.getElementById('uploadPlaceholder').classList.add('hidden');
    document.getElementById('uploadPreviewContainer').classList.remove('hidden');
    
    const reader = new FileReader();
    reader.onload = function(event) {
        document.getElementById('uploadPreviewImg').src = event.target.result;
    };
    reader.readAsDataURL(file);
  }
});

document.getElementById('submitPayBtn').addEventListener('click', async () => {
  const fileInput = document.getElementById('payReceiptFile');
  if (!fileInput.files || fileInput.files.length === 0) {
    alert('Iltimos, to\\'lov chekini yuklang!');
    return;
  }
  
  const file = fileInput.files[0];
  const reader = new FileReader();
  reader.onload = async function(event) {
      const base64Data = event.target.result;
      const res = await callApi('request_vip', { plan_id: selectedPlanId, receipt_data: base64Data });
      if (res.ok) {
        alert('Sizning VIP so\\'rovingiz qabul qilindi va adminga yuborildi!');
        closePayModal();
      } else {
        alert('Xatolik: ' + (res.error || 'Noma\\'lum xato'));
      }
  };
  reader.readAsDataURL(file);
});

loadCatalog();
</script>
</body>
</html>`;
