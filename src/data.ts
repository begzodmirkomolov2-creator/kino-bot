/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Movie, Channel, User, PaymentRequest, AppSettings, Broadcast } from './types';

export const INITIAL_MOVIES: Movie[] = [
  {
    code: "1001",
    type: "movie",
    title: "Dune: Part Two (Dyuna: 2-Qism)",
    description: "Pol Atreydes Chani va Frimenlar bilan birlashib, uning oilasini yo'q qilgan fitnachilardan qasos olish yo'liga kiradi.",
    rating: 8.9,
    genre: "Fantastika",
    year: "2024",
    trailer_url: "https://www.youtube.com/watch?v=Way9Dexny3w",
    vip_only: false,
    views: 4120,
    likes: ["99001", "99002", "99004"],
    dislikes: [],
    file_id: "AgADBAADKrgxG_to8Uo_example_file_id_dune",
    added_at: "2026-06-25 14:30:00"
  },
  {
    code: "2002",
    type: "series",
    title: "Wednesday (Uensdey)",
    description: "Nevermor akademiyasining talabasi bo'lgan Wednesday Addamsning sarguzashtlari va u yerdagi sirli qotilliklar tergovi.",
    rating: 8.5,
    genre: "Detektiv",
    year: "2022",
    trailer_url: "https://www.youtube.com/watch?v=Di310WS8zLk",
    vip_only: true,
    views: 8940,
    likes: ["99001", "99003"],
    dislikes: ["99002"],
    episodes: [
      { number: 1, file_id: "ep_1_file_id_wednesday" },
      { number: 2, file_id: "ep_2_file_id_wednesday" },
      { number: 3, file_id: "ep_3_file_id_wednesday" },
      { number: 4, file_id: "ep_4_file_id_wednesday" }
    ],
    added_at: "2026-06-24 10:15:00"
  },
  {
    code: "1003",
    type: "movie",
    title: "Interstellar (Yulduzlararo)",
    description: "Insoniyat kelajagi uchun kosmos sirlari bo'ylab qora tuynuk orqali qilingan eng ulug'vor sayohat.",
    rating: 9.0,
    genre: "Koinot",
    year: "2014",
    trailer_url: "https://www.youtube.com/watch?v=zSWdZATo3Es",
    vip_only: false,
    views: 12500,
    likes: ["99001", "99002", "99003", "99004", "99005"],
    dislikes: [],
    file_id: "AgADBAADKrgxG_to8Uo_example_file_id_interstellar",
    added_at: "2026-06-20 18:00:00"
  },
  {
    code: "2004",
    type: "series",
    title: "Stranger Things (G'aroyib narsalar)",
    description: "Sokin shaharchada kichik bolakayning sirli ravishda g'oyib bo'lishi ortidan ochilgan o'zga dunyo daxshatlari.",
    rating: 8.7,
    genre: "Daxshat",
    year: "2016",
    trailer_url: "https://www.youtube.com/watch?v=b9EkMc79ZSU",
    vip_only: true,
    views: 6210,
    likes: ["99004", "99005"],
    dislikes: ["99001"],
    episodes: [
      { number: 1, file_id: "ep_1_file_id_stranger" },
      { number: 2, file_id: "ep_2_file_id_stranger" }
    ],
    added_at: "2026-06-23 12:40:00"
  },
  {
    code: "1005",
    type: "movie",
    title: "Spider-Man: Across the Spider-Verse",
    description: "Miles Morales multikoinotlar bo'ylab boshqa o'rgimchak-odamlar bilan to'qnash keladi va o'z taqdirini qayta yozadi.",
    rating: 8.8,
    genre: "Animatsiya",
    year: "2023",
    trailer_url: "https://www.youtube.com/watch?v=cqGjhVJWtEg",
    vip_only: false,
    views: 7420,
    likes: ["99002", "99003"],
    dislikes: [],
    file_id: "AgADBAADKrgxG_to8Uo_example_file_id_spiderman",
    added_at: "2026-06-22 09:30:00"
  }
];

export const INITIAL_CHANNELS: Channel[] = [
  { username: "@kinouz_cinema", title: "KinoUZ Rasmiy Kanali" },
  { username: "@premium_series_uz", title: "Premium Seriallar Olami" }
];

export const INITIAL_USERS: User[] = [
  {
    id: "99001",
    first_name: "Azizbek",
    username: "aziz_movie",
    is_vip: true,
    vip_until: "2026-08-25 23:59:59",
    favorites: ["1001", "2002"],
    joined_at: "2026-06-01 12:00:00"
  },
  {
    id: "99002",
    first_name: "Kamola",
    username: "kamola_k",
    is_vip: false,
    vip_until: null,
    favorites: ["1003"],
    joined_at: "2026-06-12 15:30:00"
  },
  {
    id: "99003",
    first_name: "Sardor",
    username: "sardor_dev",
    is_vip: false,
    vip_until: null,
    favorites: ["2002"],
    joined_at: "2026-06-20 09:10:00"
  },
  {
    id: "99004",
    first_name: "Dilshodbek",
    username: "dilshod_uz",
    is_vip: true,
    vip_until: "2026-07-15 11:20:00",
    favorites: ["1001", "1003"],
    joined_at: "2026-06-22 21:45:00"
  },
  {
    id: "99005",
    first_name: "Laylo",
    username: "layloxon_00",
    is_vip: false,
    vip_until: null,
    favorites: [],
    joined_at: "2026-06-26 18:00:00"
  }
];

export const INITIAL_SETTINGS: AppSettings = {
  card_number: "8600 1204 9084 1121",
  card_owner: "Kinobek Kinoev",
  plans: [
    { id: "plan_1", label: "1 Hafta (Sinov)", days: 7, price: "5,000 UZS" },
    { id: "plan_2", label: "1 Oy (Standart)", days: 30, price: "15,000 UZS" },
    { id: "plan_3", label: "3 Oy (Cheksiz)", days: 90, price: "35,000 UZS" },
    { id: "plan_4", label: "O'mrbod (Premium)", days: 3650, price: "99,000 UZS" }
  ]
};

export const INITIAL_PAYMENTS: PaymentRequest[] = [
  {
    id: 104,
    user_id: "99002",
    first_name: "Kamola",
    username: "kamola_k",
    plan: { id: "plan_2", label: "1 Oy (Standart)", days: 30, price: "15,000 UZS" },
    status: "pending",
    requested_at: "2026-06-26 23:45:10"
  },
  {
    id: 103,
    user_id: "99004",
    first_name: "Dilshodbek",
    username: "dilshod_uz",
    plan: { id: "plan_3", label: "3 Oy (Cheksiz)", days: 90, price: "35,000 UZS" },
    status: "approved",
    requested_at: "2026-06-25 10:12:00"
  },
  {
    id: 102,
    user_id: "99001",
    first_name: "Azizbek",
    username: "aziz_movie",
    plan: { id: "plan_2", label: "1 Oy (Standart)", days: 30, price: "15,000 UZS" },
    status: "approved",
    requested_at: "2026-06-24 18:22:00"
  },
  {
    id: 101,
    user_id: "99003",
    first_name: "Sardor",
    username: "sardor_dev",
    plan: { id: "plan_1", label: "1 Hafta (Sinov)", days: 7, price: "5,000 UZS" },
    status: "rejected",
    requested_at: "2026-06-23 15:40:00"
  }
];

export const INITIAL_BROADCASTS: Broadcast[] = [
  {
    id: 1,
    text: "Yangi 'Dune: Part Two' kinosi platformaga qo'shildi! Ko'rish kodi: 1001. Maroqli tomosha!",
    media_type: "none",
    file_id: null,
    button_text: "Kinolarni ko'rish",
    button_url: "https://t.me/example_bot/app",
    status: "completed",
    total_users: 5,
    sent_users: 5,
    created_at: "2026-06-25 15:00:00"
  }
];
