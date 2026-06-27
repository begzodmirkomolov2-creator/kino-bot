import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

const MOVIES_FILE = path.join(process.cwd(), 'movies.json');
const USERS_FILE = path.join(process.cwd(), 'users.json');
const PAYMENTS_FILE = path.join(process.cwd(), 'payments.json');
const CHANNELS_FILE = path.join(process.cwd(), 'channels.json');
const SETTINGS_FILE = path.join(process.cwd(), 'settings.json');
const BROADCAST_FILE = path.join(process.cwd(), 'broadcasts.json');

// Default Databases structured exactly as PHP JSON format
const defaultMovies = {
  "1001": {
    "type": "movie",
    "title": "Dune: Part Two (Dyuna: 2-Qism)",
    "description": "Pol Atreydes Chani va Frimenlar bilan birlashib, uning oilasini yo'q qilgan fitnachilardan qasos olish yo'liga kiradi.",
    "rating": 8.9,
    "genre": "Fantastika",
    "year": "2024",
    "trailer_url": "https://www.youtube.com/watch?v=Way9Dexny3w",
    "vip_only": false,
    "views": 4120,
    "likes": ["99001", "99002", "99004"],
    "dislikes": [],
    "file_id": "AgADBAADKrgxG_to8Uo_example_file_id_dune",
    "added_at": "2026-06-25 14:30:00"
  },
  "2002": {
    "type": "series",
    "title": "Wednesday (Uensdey)",
    "description": "Nevermor akademiyasining talabasi bo'lgan Wednesday Addamsning sarguzashtlari va u yerdagi sirli qotilliklar tergovi.",
    "rating": 8.5,
    "genre": "Detektiv",
    "year": "2022",
    "trailer_url": "https://www.youtube.com/watch?v=Di310WS8zLk",
    "vip_only": true,
    "views": 8940,
    "likes": ["99001", "99003"],
    "dislikes": ["99002"],
    "episodes": [
      { "number": 1, "file_id": "ep_1_file_id_wednesday" },
      { "number": 2, "file_id": "ep_2_file_id_wednesday" },
      { "number": 3, "file_id": "ep_3_file_id_wednesday" },
      { "number": 4, "file_id": "ep_4_file_id_wednesday" }
    ],
    "added_at": "2026-06-24 10:15:00"
  },
  "1003": {
    "type": "movie",
    "title": "Interstellar (Yulduzlararo)",
    "description": "Insoniyat kelajagi uchun kosmos sirlari bo'ylab qora tuynuk orqali qilingan eng ulug'vor sayohat.",
    "rating": 9.0,
    "genre": "Koinot",
    "year": "2014",
    "trailer_url": "https://www.youtube.com/watch?v=zSWdZATo3Es",
    "vip_only": false,
    "views": 12500,
    "likes": ["99001", "99002", "99003", "99004", "99005"],
    "dislikes": [],
    "file_id": "AgADBAADKrgxG_to8Uo_example_file_id_interstellar",
    "added_at": "2026-06-20 18:00:00"
  }
};

const defaultUsers = {
  "99001": {
    "first_name": "Azizbek",
    "username": "aziz_movie",
    "vip_until": "2026-08-25 23:59:59",
    "favorites": ["1001", "2002"],
    "joined_at": "2026-06-01 12:00:00"
  },
  "99002": {
    "first_name": "Kamola",
    "username": "kamola_k",
    "vip_until": null,
    "favorites": ["1003"],
    "joined_at": "2026-06-12 15:30:00"
  },
  "7487181349": {
    "first_name": "Admin Begzod",
    "username": "begzod_admin",
    "vip_until": "2028-12-31 23:59:59",
    "favorites": [],
    "joined_at": "2026-06-27 00:00:00"
  }
};

const defaultPayments = [
  {
    "id": 101,
    "user_id": "99002",
    "first_name": "Kamola",
    "username": "kamola_k",
    "plan": {
      "id": "plan_2",
      "label": "1 Oy (Standart)",
      "days": 30,
      "price": "15,000 UZS"
    },
    "status": "pending",
    "receipt_url": null,
    "requested_at": "2026-06-27 04:12:00"
  }
];

const defaultChannels = [
  { "username": "@kinouz_cinema", "title": "KinoUZ Rasmiy Kanali" },
  { "username": "@premium_series_uz", "title": "Premium Seriallar Olami" }
];

const defaultSettings = {
  "card_number": "8600 1204 9084 1121",
  "card_owner": "Kinobek Kinoev",
  "plans": [
    { "id": "plan_1", "label": "1 Hafta (Sinov)", "days": 7, "price": "5,000 UZS" },
    { "id": "plan_2", "label": "1 Oy (Standart)", "days": 30, "price": "15,000 UZS" },
    { "id": "plan_3", "label": "3 Oy (Cheksiz)", "days": 90, "price": "35,000 UZS" },
    { "id": "plan_4", "label": "Abadiy (Premium)", "days": 3650, "price": "99,000 UZS" }
  ]
};

function loadJson(file: string, defaultValue: any) {
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, JSON.stringify(defaultValue, null, 2), "utf8");
    return JSON.parse(JSON.stringify(defaultValue));
  }
  try {
    const content = fs.readFileSync(file, "utf8");
    return JSON.parse(content);
  } catch (err) {
    return JSON.parse(JSON.stringify(defaultValue));
  }
}

function saveJson(file: string, data: any) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2), "utf8");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON and URL-encoded body parser
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ extended: true, limit: "50mb" }));

  // Intercept kino.php requests to emulate the PHP environment
  app.all("/kino.php", (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With");
    res.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS");

    if (req.method === "OPTIONS") {
      return res.sendStatus(200);
    }

    const action = req.body?.action || req.query?.action || "";

    if (req.method === "POST" && action) {
      // API actions emulated directly in Express!
      const admin_password = req.body?.admin_password || "";
      const initData = req.body?.initData || "";
      const ADMIN_ID = "7487181349";

      let tgUserId = "";
      if (initData) {
        try {
          const parsed = new URLSearchParams(initData);
          const userJson = parsed.get("user");
          if (userJson) {
            const user = JSON.parse(userJson);
            tgUserId = String(user.id || "");
          }
        } catch (e) {
          console.error("Error parsing initData in server.ts", e);
        }
      }

      // Admin verification
      const adminActions = [
        "dashboard", "list_all_movies", "save_movie", "delete_movie",
        "save_episode", "list_channels", "save_channel", "delete_channel",
        "list_users", "set_vip", "list_payments", "approve_payment", "reject_payment",
        "save_settings", "send_broadcast"
      ];

      if (adminActions.includes(action)) {
        if (admin_password !== "begzod2026" && admin_password !== ADMIN_ID && tgUserId !== ADMIN_ID) {
          return res.status(403).json({ ok: false, error: "Ruxsat berilmagan (Admin emas)" });
        }
      }

      const movies = loadJson(MOVIES_FILE, defaultMovies);
      const users = loadJson(USERS_FILE, defaultUsers);
      const payments = loadJson(PAYMENTS_FILE, defaultPayments);
      const channels = loadJson(CHANNELS_FILE, defaultChannels);
      const settings = loadJson(SETTINGS_FILE, defaultSettings);
      const broadcasts = loadJson(BROADCAST_FILE, []);

      switch (action) {
        case "dashboard": {
          let views = 0;
          Object.values(movies).forEach((m: any) => {
            views += (m.views || 0);
          });
          const movieCount = Object.values(movies).filter((m: any) => (m.type || "movie") === "movie").length;
          const seriesCount = Object.values(movies).filter((m: any) => (m.type || "movie") === "series").length;
          const pendingPayments = payments.filter((p: any) => (p.status || "pending") === "pending").length;

          return res.json({
            ok: true,
            movie_count: movieCount,
            series_count: seriesCount,
            total_views: views,
            user_count: Object.keys(users).length,
            channel_count: channels.length,
            pending_payments: pendingPayments
          });
        }

        case "list_all_movies": {
          const resList = Object.entries(movies).map(([code, m]: [string, any]) => ({
            ...m,
            code
          }));
          return res.json({ ok: true, movies: resList.reverse() });
        }

        case "save_movie": {
          const code = (req.body?.code || "").trim();
          if (!code) return res.json({ ok: false, error: "Kino kodi kiritilmadi" });

          let file_id = req.body?.file_id || "";
          const postUrl = (req.body?.channel_post_url || "").trim();

          // Simulating video extraction from channel post
          if (!file_id && postUrl) {
            file_id = "extracted_file_id_" + Math.random().toString(36).substring(7);
          }

          movies[code] = {
            type: req.body?.type || "movie",
            title: req.body?.title || "",
            description: req.body?.description || "",
            rating: req.body?.rating ? parseFloat(req.body?.rating) : null,
            genre: req.body?.genre || "",
            year: req.body?.year || "",
            trailer_url: req.body?.trailer_url || "",
            vip_only: !!req.body?.vip_only,
            file_id: file_id,
            views: movies[code]?.views || 0,
            likes: movies[code]?.likes || [],
            dislikes: movies[code]?.dislikes || [],
            episodes: movies[code]?.episodes || [],
            added_at: new Date().toISOString().replace("T", " ").substring(0, 19)
          };

          saveJson(MOVIES_FILE, movies);
          return res.json({ ok: true, file_id });
        }

        case "delete_movie": {
          const code = req.body?.code;
          delete movies[code];
          saveJson(MOVIES_FILE, movies);
          return res.json({ ok: true });
        }

        case "list_channels": {
          return res.json({ ok: true, channels });
        }

        case "save_channel": {
          let username = (req.body?.username || "").trim();
          if (!username) return res.json({ ok: false, error: "Kanal username kiritilmadi" });
          if (!username.startsWith("@")) username = "@" + username;
          channels.push({ username, title: req.body?.title || username });
          saveJson(CHANNELS_FILE, channels);
          return res.json({ ok: true });
        }

        case "delete_channel": {
          const username = req.body?.username;
          const filtered = channels.filter((c: any) => c.username !== username);
          saveJson(CHANNELS_FILE, filtered);
          return res.json({ ok: true });
        }

        case "list_users": {
          const resList = Object.entries(users).map(([id, u]: [string, any]) => {
            const is_vip = u.vip_until && new Date(u.vip_until).getTime() > Date.now();
            return { ...u, id, is_vip };
          });
          return res.json({ ok: true, users: resList.reverse() });
        }

        case "set_vip": {
          const userId = req.body?.user_id;
          if (users[userId]) {
            if (req.body?.vip_action === "revoke") {
              users[userId].vip_until = null;
            } else {
              const days = parseInt(req.body?.days || "30");
              const expDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
              users[userId].vip_until = expDate.toISOString().replace("T", " ").substring(0, 19);
            }
            saveJson(USERS_FILE, users);
            return res.json({ ok: true });
          }
          return res.json({ ok: false, error: "Foydalanuvchi topilmadi" });
        }

        case "list_payments": {
          return res.json({ ok: true, payments: [...payments].reverse() });
        }

        case "approve_payment": {
          const id = parseInt(req.body?.id || "0");
          const p = payments.find((x: any) => x.id === id);
          if (p) {
            p.status = "approved";
            const days = parseInt(p.plan?.days || "30");

            if (!users[p.user_id]) {
              users[p.user_id] = {
                first_name: p.first_name || "Kinochi",
                username: p.username || "",
                favorites: [],
                joined_at: new Date().toISOString().replace("T", " ").substring(0, 19)
              };
            }

            const currentVipUntil = users[p.user_id].vip_until;
            const baseTime = (currentVipUntil && new Date(currentVipUntil).getTime() > Date.now())
              ? new Date(currentVipUntil).getTime()
              : Date.now();
            const expDate = new Date(baseTime + days * 24 * 60 * 60 * 1000);
            users[p.user_id].vip_until = expDate.toISOString().replace("T", " ").substring(0, 19);

            saveJson(USERS_FILE, users);
            saveJson(PAYMENTS_FILE, payments);
            return res.json({ ok: true });
          }
          return res.json({ ok: false, error: "To'lov topilmadi" });
        }

        case "reject_payment": {
          const id = parseInt(req.body?.id || "0");
          const p = payments.find((x: any) => x.id === id);
          if (p) {
            p.status = "rejected";
            saveJson(PAYMENTS_FILE, payments);
            return res.json({ ok: true });
          }
          return res.json({ ok: false, error: "To'lov topilmadi" });
        }

        case "save_settings": {
          if (req.body?.card_number !== undefined) settings.card_number = req.body.card_number;
          if (req.body?.card_owner !== undefined) settings.card_owner = req.body.card_owner;
          if (req.body?.plans !== undefined) settings.plans = req.body.plans;
          saveJson(SETTINGS_FILE, settings);
          return res.json({ ok: true });
        }

        case "send_broadcast": {
          const id = broadcasts.length > 0 ? Math.max(...broadcasts.map((b: any) => b.id)) + 1 : 1;
          broadcasts.push({
            id,
            text: req.body?.text || "",
            media_type: req.body?.media_type || "none",
            file_id: req.body?.file_id || "",
            button_text: req.body?.button_text || "",
            button_url: req.body?.button_url || "",
            status: "completed",
            sent_users: Object.keys(users).length,
            created_at: new Date().toISOString().replace("T", " ").substring(0, 19)
          });
          saveJson(BROADCAST_FILE, broadcasts);
          return res.json({ ok: true });
        }

        // USER ACTIONS
        case "list_movies": {
          const query = (req.body?.query || "").toLowerCase().trim();
          const resList = Object.entries(movies).map(([code, m]: [string, any]) => ({
            ...m,
            code
          })).filter((m: any) => {
            if (query) {
              return m.code.toLowerCase().includes(query) || (m.title && m.title.toLowerCase().includes(query));
            }
            return true;
          });
          return res.json({ ok: true, movies: resList });
        }

        case "favorites": {
          const userId = req.body?.user_id || "7487181349";
          const favs = users[userId]?.favorites || [];
          const resList: any[] = [];
          favs.forEach((code: string) => {
            if (movies[code]) {
              resList.push({ ...movies[code], code });
            }
          });
          return res.json({ ok: true, movies: resList });
        }

        case "toggle_favorite": {
          const userId = req.body?.user_id || "7487181349";
          const code = req.body?.code;
          if (!users[userId]) {
            users[userId] = {
              first_name: "Foydalanuvchi",
              username: "",
              favorites: [],
              joined_at: new Date().toISOString().replace("T", " ").substring(0, 19)
            };
          }
          let favs = users[userId].favorites || [];
          let isFav = false;
          if (favs.includes(code)) {
            favs = favs.filter((c: string) => c !== code);
          } else {
            favs.push(code);
            isFav = true;
          }
          users[userId].favorites = favs;
          saveJson(USERS_FILE, users);
          return res.json({ ok: true, is_favorite: isFav });
        }

        case "profile": {
          const userId = req.body?.user_id || "7487181349";
          const u = users[userId] || { first_name: "Foydalanuvchi", username: "", vip_until: null };
          const is_vip = u.vip_until && new Date(u.vip_until).getTime() > Date.now();

          let vip_until_formatted = null;
          if (u.vip_until) {
            const d = new Date(u.vip_until);
            vip_until_formatted = `${d.getDate().toString().padStart(2, "0")}.${(d.getMonth() + 1).toString().padStart(2, "0")}.${d.getFullYear()} ${d.getHours().toString().padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}`;
          }

          return res.json({
            ok: true,
            first_name: u.first_name || "Foydalanuvchi",
            is_vip,
            vip_until: vip_until_formatted,
            card_number: settings.card_number,
            card_owner: settings.card_owner,
            plans: settings.plans
          });
        }

        case "request_vip": {
          const userId = req.body?.user_id || "7487181349";
          const u = users[userId] || { first_name: "Foydalanuvchi", username: "" };
          const planId = req.body?.plan_id;
          const chosenPlan = settings.plans.find((p: any) => p.id === planId);

          const nextId = payments.length > 0 ? Math.max(...payments.map((p: any) => p.id)) + 1 : 101;
          payments.push({
            id: nextId,
            user_id: userId,
            first_name: u.first_name || "Foydalanuvchi",
            username: u.username || "",
            plan: chosenPlan,
            status: "pending",
            receipt_url: req.body?.receipt_data || null,
            requested_at: new Date().toISOString().replace("T", " ").substring(0, 19)
          });

          saveJson(PAYMENTS_FILE, payments);
          return res.json({ ok: true });
        }

        default:
          return res.status(400).json({ ok: false, error: "Noma'lum API so'rovi" });
      }
    } else if (req.method === "GET") {
      const view = req.query?.view || "";
      const phpPath = path.join(process.cwd(), "kino.php");
      if (!fs.existsSync(phpPath)) {
        return res.status(404).send("kino.php fayli topilmadi.");
      }

      const phpContent = fs.readFileSync(phpPath, "utf8");

      if (view === "admin") {
        // Extract Admin Panel HTML
        const adminStartIdx = phpContent.indexOf("if ($view === 'admin') {");
        if (adminStartIdx !== -1) {
          const adminHtmlStart = phpContent.indexOf("?>", adminStartIdx) + 2;
          const adminHtmlEnd = phpContent.indexOf("<?php", adminHtmlStart);
          if (adminHtmlEnd !== -1) {
            const adminHtml = phpContent.substring(adminHtmlStart, adminHtmlEnd);
            res.setHeader("Content-Type", "text/html; charset=utf-8");
            return res.send(adminHtml);
          }
        }
        return res.status(500).send("Admin panel HTML qismini ajratib bo'lmadi.");
      } else {
        // Extract User App HTML
        const userStartIdx = phpContent.indexOf("// MAIN USER CLIENT MINI APP VIEW (KINO MINI APP)");
        if (userStartIdx !== -1) {
          const userHtmlStart = phpContent.indexOf("?>", userStartIdx) + 2;
          const userHtml = phpContent.substring(userHtmlStart);
          res.setHeader("Content-Type", "text/html; charset=utf-8");
          return res.send(userHtml);
        }
        return res.status(500).send("Foydalanuvchi interfeysi HTML qismini ajratib bo'lmadi.");
      }
    } else {
      res.sendStatus(405);
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
