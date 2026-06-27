/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Film,
  Tv,
  Users,
  CreditCard,
  Radio,
  Sliders,
  Sparkles,
  Search,
  Heart,
  ThumbsUp,
  ThumbsDown,
  Lock,
  Eye,
  Plus,
  Trash2,
  Send,
  Clipboard,
  Check,
  AlertTriangle,
  Play
} from 'lucide-react';
import { Movie, Channel, User as UserType, PaymentRequest, AppSettings, Broadcast, PaymentPlan } from './types';
import {
  INITIAL_MOVIES,
  INITIAL_CHANNELS,
  INITIAL_USERS,
  INITIAL_SETTINGS,
  INITIAL_PAYMENTS,
  INITIAL_BROADCASTS
} from './data';
import { PHP_SOURCE_CODE } from './phpSource';

export default function App() {
  // Navigation tabs: 'user_app' | 'admin_panel' | 'php_source'
  const [activeTab, setActiveTab] = useState<'user_app' | 'admin_panel' | 'php_source'>('user_app');

  // --- Core State (Loaded dynamically from actual /kino.php) ---
  const [movies, setMovies] = useState<Movie[]>(() => INITIAL_MOVIES);
  const [channels, setChannels] = useState<Channel[]>(() => INITIAL_CHANNELS);
  const [users, setUsers] = useState<UserType[]>(() => INITIAL_USERS);
  const [payments, setPayments] = useState<PaymentRequest[]>(() => INITIAL_PAYMENTS);
  const [settings, setSettings] = useState<AppSettings>(() => INITIAL_SETTINGS);
  const [broadcasts, setBroadcasts] = useState<Broadcast[]>(() => INITIAL_BROADCASTS);

  // --- Client Sim State ---
  const [currentUser, setCurrentUser] = useState<UserType>(() => INITIAL_USERS[1]); // Kamola (Non-VIP by default to test gates)
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string>('Barchasi');
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [activeUserSubTab, setActiveUserSubTab] = useState<'catalog' | 'favorites' | 'profile'>('catalog');
  const [simulatedNotification, setSimulatedNotification] = useState<string | null>(null);
  const [showChannelGate, setShowChannelGate] = useState<boolean>(false);
  const [showVipGate, setShowVipGate] = useState<boolean>(false);
  const [subscribedChannels, setSubscribedChannels] = useState<string[]>([]); // Channels simulated joined
  const [selectedPlanId, setSelectedPlanId] = useState<string>('plan_2');
  const [activeEpisodeNum, setActiveEpisodeNum] = useState<number | null>(null);
  const [simReceiptFile, setSimReceiptFile] = useState<string | null>(null);

  // --- Core API Integration with actual kino.php (or server.ts) ---
  const callBackendApi = async (action: string, payload: any = {}) => {
    try {
      const admin_password = localStorage.getItem('admin_password') || 'begzod2026';
      const res = await fetch('/kino.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          admin_password,
          initData: `user=${encodeURIComponent(JSON.stringify({ id: currentUser?.id, first_name: currentUser?.first_name, username: currentUser?.username }))}`,
          ...payload
        })
      });
      return await res.json();
    } catch (e) {
      console.error("Backend API call failed:", e);
      return { ok: false, error: "Ulanib bo'lmadi" };
    }
  };

  const refreshData = async () => {
    const moviesRes = await callBackendApi('list_all_movies');
    if (moviesRes.ok) {
      setMovies(moviesRes.movies);
    }
    const channelsRes = await callBackendApi('list_channels');
    if (channelsRes.ok) {
      setChannels(channelsRes.channels);
    }
    const usersRes = await callBackendApi('list_users');
    if (usersRes.ok) {
      setUsers(usersRes.users);
      // Sync currentUser state with fresh user data from server
      const match = usersRes.users.find((u: any) => u.id === currentUser?.id);
      if (match) {
        setCurrentUser(match);
      }
    }
    const paymentsRes = await callBackendApi('list_payments');
    if (paymentsRes.ok) {
      setPayments(paymentsRes.payments);
    }
    const profileRes = await callBackendApi('profile', { user_id: currentUser?.id });
    if (profileRes.ok) {
      setSettings({
        card_number: profileRes.card_number,
        card_owner: profileRes.card_owner,
        plans: profileRes.plans || []
      });
    }
  };

  // Load data on mount
  useEffect(() => {
    refreshData();
  }, []);

  // Reload profile when currentUser changes
  useEffect(() => {
    if (currentUser?.id) {
      callBackendApi('profile', { user_id: currentUser.id }).then(profileRes => {
        if (profileRes.ok) {
          setSettings({
            card_number: profileRes.card_number,
            card_owner: profileRes.card_owner,
            plans: profileRes.plans || []
          });
          // Update currentUser's VIP status
          setCurrentUser(prev => ({
            ...prev,
            is_vip: profileRes.is_vip,
            vip_until: profileRes.vip_until
          }));
        }
      });
    }
  }, [currentUser?.id]);

  // --- Admin Sim State ---
  const [adminActiveSubTab, setAdminActiveSubTab] = useState<'stats' | 'movies' | 'payments' | 'channels' | 'users' | 'broadcast' | 'settings'>('stats');
  const [newMovieForm, setNewMovieForm] = useState({
    code: '',
    type: 'movie' as 'movie' | 'series',
    title: '',
    genre: 'Fantastika',
    year: '2026',
    description: '',
    rating: '8.5',
    trailer_url: '',
    vip_only: false,
    file_id: '',
    channel_post_url: ''
  });
  const [newChannelForm, setNewChannelForm] = useState({ username: '', title: '' });
  const [newPlanForm, setNewPlanForm] = useState({ label: '', days: 30, price: '' });
  const [broadcastForm, setBroadcastForm] = useState({
    text: '',
    media_type: 'none' as 'none' | 'video' | 'voice',
    file_id: '',
    button_text: '',
    button_url: ''
  });
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [broadcastProgress, setBroadcastProgress] = useState({ sent: 0, total: 0 });

  // --- Dynamic PHP Source State ---
  const [phpCode, setPhpCode] = useState<string>(PHP_SOURCE_CODE);
  const [copied, setCopied] = useState(false);

  // Use static code directly
  useEffect(() => {
    setPhpCode(PHP_SOURCE_CODE);
  }, [activeTab]);

  // Auto-update current user object if users list is modified
  useEffect(() => {
    const updated = users.find(u => u.id === currentUser.id);
    if (updated) {
      setCurrentUser(updated);
    }
  }, [users, currentUser.id]);

  // Extract Youtube Video ID Helper
  const getYoutubeId = (url: string) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  // Notification Toast Helper
  const showToast = (message: string) => {
    setSimulatedNotification(message);
    setTimeout(() => {
      setSimulatedNotification(null);
    }, 4500);
  };

  // --- Simulation Actions (Adapting php api actions) ---

  // api.php -> toggle_favorite
  const toggleFavoriteSim = async (movieCode: string) => {
    const res = await callBackendApi('toggle_favorite', { code: movieCode });
    if (res.ok) {
      showToast(res.is_favorite ? "Sevimlilarga qo'shildi! ❤️" : "Sevimli kinolardan o'chirildi 💔");
      await refreshData();
    } else {
      showToast(`❌ Xatolik: ${res.error || "Ulanib bo'lmadi"}`);
    }
  };

  // api.php -> react_movie
  const handleReactSim = (movieCode: string, type: 'like' | 'dislike') => {
    // Keep as interactive visual feedback
    setMovies(prev => prev.map(m => {
      if (m.code !== movieCode) return m;
      let likes = [...m.likes];
      let dislikes = [...m.dislikes];

      if (type === 'like') {
        if (likes.includes(currentUser.id)) {
          likes = likes.filter(id => id !== currentUser.id);
        } else {
          likes.push(currentUser.id);
          dislikes = dislikes.filter(id => id !== currentUser.id);
        }
      } else {
        if (dislikes.includes(currentUser.id)) {
          dislikes = dislikes.filter(id => id !== currentUser.id);
        } else {
          dislikes.push(currentUser.id);
          likes = likes.filter(id => id !== currentUser.id);
        }
      }
      return { ...m, likes, dislikes };
    }));
  };

  // api.php -> get_movie / get_episode (Checks gates)
  const tryWatchMovieSim = (movie: Movie, episodeNum?: number) => {
    // 1. VIP Gate
    if (movie.vip_only && !currentUser.is_vip) {
      setShowVipGate(true);
      return;
    }

    // 2. Mandatory Channel Subscriptions Gate
    if (!currentUser.is_vip) {
      const missingChannels = channels.filter(ch => !subscribedChannels.includes(ch.username));
      if (missingChannels.length > 0) {
        setShowChannelGate(true);
        return;
      }
    }

    if (movie.type === 'series') {
      const epNum = episodeNum || 1;
      setActiveEpisodeNum(epNum);
      showToast(`🎬 ${movie.title} — ${epNum}-qism videofayli Telegram chat sahifangizga muvaffaqiyatli yuborildi!`);
    } else {
      showToast(`🎬 ${movie.title} kinosining to'liq HD videofayli Telegram chat sahifangizga muvaffaqiyatli yuborildi!`);
    }
  };

  // api.php -> request_vip
  const requestVipSim = async () => {
    const plan = settings.plans.find(p => p.id === selectedPlanId);
    if (!plan) return;

    if (!simReceiptFile) {
      showToast("⚠️ Iltimos, to'lov cheki (rasm/skrinshot)ni yuklang!");
      return;
    }

    showToast("⏳ To'lov so'rovi yuborilmoqda...");
    const res = await callBackendApi('request_vip', {
      plan_id: selectedPlanId,
      receipt_data: simReceiptFile
    });

    if (res.ok) {
      setSimReceiptFile(null);
      setShowVipGate(false);
      showToast(`💳 To'lov so'rovingiz qabul qilindi. Admin tasdiqlashi bilan VIP yoqiladi.`);
      await refreshData();
    } else {
      showToast(`❌ Xatolik: ${res.error || "Ulanib bo'lmadi"}`);
    }
  };

  // admin_api.php -> approve_payment
  const approvePaymentSim = async (id: number) => {
    showToast("⏳ Tasdiqlanmoqda...");
    const res = await callBackendApi('approve_payment', { id });
    if (res.ok) {
      showToast(`✅ To'lov #${id} tasdiqlandi. Foydalanuvchiga VIP premium holat berildi!`);
      await refreshData();
    } else {
      showToast(`❌ Xatolik: ${res.error || "Ulanib bo'lmadi"}`);
    }
  };

  // admin_api.php -> reject_payment
  const rejectPaymentSim = async (id: number) => {
    showToast("⏳ Rad etilmoqda...");
    const res = await callBackendApi('reject_payment', { id });
    if (res.ok) {
      showToast(`❌ To'lov #${id} rad etildi.`);
      await refreshData();
    } else {
      showToast(`❌ Xatolik: ${res.error || "Ulanib bo'lmadi"}`);
    }
  };

  // admin_api.php -> save_movie
  const saveMovieSim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMovieForm.code || !newMovieForm.title) {
      showToast("Kod va nom kiritilishi shart!");
      return;
    }

    showToast("⏳ Saqlanmoqda (Video yuklanayotgan bo'lsa kutib turing)...");
    const res = await callBackendApi('save_movie', {
      code: newMovieForm.code,
      type: newMovieForm.type,
      title: newMovieForm.title,
      description: newMovieForm.description,
      rating: newMovieForm.rating,
      genre: newMovieForm.genre,
      year: newMovieForm.year,
      trailer_url: newMovieForm.trailer_url,
      vip_only: newMovieForm.vip_only,
      file_id: newMovieForm.file_id,
      channel_post_url: newMovieForm.channel_post_url
    });

    if (res.ok) {
      showToast(`🎬 Yangi ${newMovieForm.type === 'series' ? 'serial' : 'kino'} saqlandi! Ko'rish kodi: ${newMovieForm.code}`);
      setNewMovieForm({
        code: '',
        type: 'movie',
        title: '',
        genre: 'Fantastika',
        year: '2026',
        description: '',
        rating: '8.5',
        trailer_url: '',
        vip_only: false,
        file_id: '',
        channel_post_url: ''
      });
      await refreshData();
    } else {
      showToast(`❌ Xatolik: ${res.error || "Ulanib bo'lmadi"}`);
    }
  };

  // admin_api.php -> delete_movie
  const deleteMovieSim = async (code: string) => {
    if (confirm("Ushbu kinoni rostdan ham o'chirmoqchimisiz?")) {
      const res = await callBackendApi('delete_movie', { code });
      if (res.ok) {
        showToast(`🗑️ ${code} kodli kino muvaffaqiyatli o'chirildi.`);
        if (selectedMovie?.code === code) setSelectedMovie(null);
        await refreshData();
      } else {
        showToast(`❌ Xatolik: ${res.error || "Ulanib bo'lmadi"}`);
      }
    }
  };

  // admin_api.php -> save_channel
  const saveChannelSim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChannelForm.username) return;
    const username = newChannelForm.username.startsWith('@') ? newChannelForm.username : '@' + newChannelForm.username;

    const res = await callBackendApi('save_channel', {
      username,
      title: newChannelForm.title || username
    });

    if (res.ok) {
      showToast(`📢 Kanal qo'shildi: ${username}`);
      setNewChannelForm({ username: '', title: '' });
      await refreshData();
    } else {
      showToast(`❌ Xatolik: ${res.error || "Ulanib bo'lmadi"}`);
    }
  };

  // admin_api.php -> delete_channel
  const deleteChannelSim = async (username: string) => {
    const res = await callBackendApi('delete_channel', { username });
    if (res.ok) {
      showToast(`🗑️ Kanal ro'yxatdan o'chirildi: ${username}`);
      await refreshData();
    } else {
      showToast(`❌ Xatolik: ${res.error || "Ulanib bo'lmadi"}`);
    }
  };

  // admin_api.php -> set_vip
  const setVipSim = async (userId: string, action: 'grant' | 'revoke', days: number = 30) => {
    const res = await callBackendApi('set_vip', {
      user_id: userId,
      vip_action: action,
      days
    });
    if (res.ok) {
      showToast(action === 'grant' ? `👑 Foydalanuvchiga ${days} kunlik VIP berildi` : "❌ VIP holati olib tashlandi");
      await refreshData();
    } else {
      showToast(`❌ Xatolik: ${res.error || "Ulanib bo'lmadi"}`);
    }
  };

  // admin_api.php -> send_broadcast (Simulate progress bar)
  const sendBroadcastSim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastForm.text && broadcastForm.media_type === 'none') {
      showToast("Broadcast matni yoki media kiritilishi shart!");
      return;
    }

    setIsBroadcasting(true);
    setBroadcastProgress({ sent: 0, total: users.length });

    const res = await callBackendApi('send_broadcast', {
      text: broadcastForm.text,
      media_type: broadcastForm.media_type,
      file_id: broadcastForm.file_id,
      button_text: broadcastForm.button_text,
      button_url: broadcastForm.button_url
    });

    if (res.ok) {
      showToast("📢 Broadcast muvaffaqiyatli boshlandi!");
      setBroadcastForm({
        text: '',
        media_type: 'none',
        file_id: '',
        button_text: '',
        button_url: ''
      });
      // Mock progress bar visualization
      let currentProgress = 0;
      const interval = setInterval(() => {
        currentProgress += Math.ceil(users.length / 5);
        if (currentProgress >= users.length) {
          currentProgress = users.length;
          clearInterval(interval);
          setIsBroadcasting(false);
          refreshData();
        }
        setBroadcastProgress({ sent: currentProgress, total: users.length });
      }, 500);
    } else {
      setIsBroadcasting(false);
      showToast(`❌ Xatolik: ${res.error || "Ulanib bo'lmadi"}`);
    }
  };

  // Code Copy Helper
  const copyToClipboard = () => {
    navigator.clipboard.writeText(phpCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Statistics Computations for Admin
  const totalViews = movies.reduce((acc, m) => acc + m.views, 0);
  const totalRevenue = payments
    .filter(p => p.status === 'approved')
    .reduce((acc, p) => {
      const parsed = parseInt(p.plan.price.replace(/[^0-9]/g, ''), 10);
      return acc + (isNaN(parsed) ? 0 : parsed);
    }, 0);

  const topMovies = [...movies].sort((a, b) => b.views - a.views).slice(0, 4);

  // Genre Filters
  const genres = ['Barchasi', 'Fantastika', 'Detektiv', 'Koinot', 'Daxshat', 'Animatsiya'];
  const filteredMovies = movies.filter(m => {
    const matchesSearch = m.code.includes(userSearchQuery) || m.title.toLowerCase().includes(userSearchQuery.toLowerCase()) || m.genre.toLowerCase().includes(userSearchQuery.toLowerCase());
    const matchesGenre = selectedGenre === 'Barchasi' || m.genre === selectedGenre;
    return matchesSearch && matchesGenre;
  });

  return (
    <div id="app-root" className="min-h-screen bg-zinc-950 font-sans text-zinc-100 flex flex-col selection:bg-rose-500 selection:text-white">
      
      {/* Simulation Banner & Tab Switcher */}
      <header id="app-header" className="bg-zinc-900 border-b border-zinc-800 px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4 sticky top-0 z-40 backdrop-blur-md bg-opacity-95">
        <div className="flex items-center gap-3">
          <div className="bg-rose-600 p-2.5 rounded-xl shadow-lg shadow-rose-900/30 flex items-center justify-center">
            <Film className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              Cinema Bot Suite <span className="text-xs bg-rose-500/20 text-rose-400 px-2 py-0.5 rounded-full border border-rose-500/30">v1.2 Uzbek</span>
            </h1>
            <p className="text-xs text-zinc-400">Telegram Mini App & Unified PHP API Controller</p>
          </div>
        </div>

        {/* Global Tab Controls */}
        <div className="flex bg-zinc-950 p-1.5 rounded-xl border border-zinc-800 w-full md:w-auto overflow-x-auto gap-1">
          <button
            id="tab-user-app"
            onClick={() => setActiveTab('user_app')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'user_app'
                ? 'bg-rose-600 text-white shadow-md shadow-rose-900/20'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
            }`}
          >
            <Tv className="w-4 h-4" />
            📱 Mini App Simulator
          </button>
          <button
            id="tab-admin-panel"
            onClick={() => setActiveTab('admin_panel')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'admin_panel'
                ? 'bg-zinc-800 text-zinc-100 border border-zinc-700'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
            }`}
          >
            <Sliders className="w-4 h-4 text-rose-400" />
            🛠️ Admin Panel
          </button>
          <button
            id="tab-php-source"
            onClick={() => setActiveTab('php_source')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'php_source'
                ? 'bg-zinc-850 text-emerald-400 border border-emerald-900/30'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
            }`}
          >
            <Sparkles className="w-4 h-4 text-emerald-400" />
            📄 kino.php Exporter
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow p-4 md:p-6 max-w-7xl mx-auto w-full">
        
        {/* --- TOAST NOTIFICATIONS --- */}
        <AnimatePresence>
          {simulatedNotification && (
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="fixed bottom-6 right-6 bg-zinc-900 border-2 border-rose-500 text-zinc-100 px-5 py-4 rounded-xl shadow-2xl z-50 flex items-center gap-3 max-w-md"
            >
              <div className="bg-rose-500/20 p-2 rounded-lg">
                <Sparkles className="w-5 h-5 text-rose-400" />
              </div>
              <div>
                <span className="text-xs text-zinc-400 font-mono">SIMULATION LOG</span>
                <p className="text-sm font-medium mt-0.5">{simulatedNotification}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* --- 1. USER APP (MINI APP) SIMULATOR --- */}
        {activeTab === 'user_app' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* User Profile / Simulator Context switcher sidebar */}
            <div className="lg:col-span-3 bg-zinc-900 p-5 rounded-2xl border border-zinc-800 shadow-xl space-y-6">
              <div>
                <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-3">Foydalanuvchini almashtirish</h3>
                <div className="space-y-2">
                  {users.map((u) => (
                    <button
                      key={u.id}
                      onClick={() => {
                        setCurrentUser(u);
                        showToast(`Simulyator foydalanuvchisi almashdi: ${u.first_name}`);
                      }}
                      className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left border text-xs transition-all ${
                        currentUser.id === u.id
                          ? 'bg-rose-600/15 border-rose-500/40 text-rose-300 font-semibold'
                          : 'bg-zinc-950 border-zinc-850 hover:border-zinc-700 text-zinc-400'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-zinc-800 flex items-center justify-center font-bold">
                          {u.first_name[0]}
                        </div>
                        <div>
                          <p>{u.first_name}</p>
                          <span className="text-[10px] text-zinc-500">ID: {u.id}</span>
                        </div>
                      </div>
                      {u.is_vip ? (
                        <span className="bg-amber-400 text-zinc-950 text-[9px] font-bold px-1.5 py-0.5 rounded">VIP</span>
                      ) : (
                        <span className="text-[10px] text-zinc-500">Oddiy</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mini App Mock Frame Status */}
              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 space-y-2 text-xs">
                <p className="font-semibold text-zinc-400 border-b border-zinc-900 pb-1.5 mb-2">Simulyator holati</p>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Tizim:</span>
                  <span className="text-emerald-400 font-mono">Telegram Mini App</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Foydalanuvchi:</span>
                  <span className="text-zinc-300">{currentUser.first_name}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-zinc-500">Kanal majburiyati:</span>
                  <div className="flex items-center gap-1.5 text-[10px]">
                    <span className="h-2 w-2 rounded-full bg-amber-400"></span>
                    <span>{subscribedChannels.length}/{channels.length} obuna</span>
                  </div>
                </div>
              </div>

              {/* Subscription Check Helper */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-zinc-400">Kanallarga obunani sinash</p>
                <div className="grid grid-cols-2 gap-2 text-[10px]">
                  <button
                    onClick={() => {
                      setSubscribedChannels(channels.map(ch => ch.username));
                      showToast("Barcha majburiy kanallarga obuna simulyatsiya qilindi!");
                    }}
                    className="bg-zinc-950 border border-zinc-800 hover:border-zinc-700 p-2 rounded-lg text-center"
                  >
                    Hamma kanalga obuna
                  </button>
                  <button
                    onClick={() => {
                      setSubscribedChannels([]);
                      showToast("Kanal obunalari tozalandi.");
                    }}
                    className="bg-zinc-950 border border-rose-950 hover:border-rose-900 p-2 rounded-lg text-center text-rose-400"
                  >
                    Obunalarni tozalash
                  </button>
                </div>
              </div>
            </div>

            {/* Simulated Phone Frame of Telegram Mini App */}
            <div className="lg:col-span-9 flex flex-col bg-zinc-950 rounded-3xl border-4 border-zinc-800 shadow-2xl overflow-hidden min-h-[500px]">
              
              {/* Fake Telegram App Header */}
              <div className="bg-zinc-900 border-b border-zinc-850 px-4 py-3 flex justify-between items-center text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse"></span>
                  <p className="font-medium text-zinc-300 font-mono text-[11px]">{currentUser.first_name}ning Telegram Mini Ilovasi</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-zinc-500 font-mono">LTE</span>
                  <div className="w-5 h-2.5 border border-zinc-600 rounded-sm p-0.5 flex items-center">
                    <div className="w-full h-full bg-zinc-400"></div>
                  </div>
                </div>
              </div>

              {/* Real Mini App Interior Layout */}
              <div className="bg-zinc-900/60 flex-grow flex flex-col p-4 md:p-6">
                
                {/* Mini App Top bar & Navigation */}
                <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center mb-6">
                  <div>
                    <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                      🎬 KinoUz Mini App 
                      {currentUser.is_vip && <span className="text-xs bg-amber-400 text-zinc-950 font-bold px-2 py-0.5 rounded-full shadow-md shadow-amber-400/20">VIP AKTIV</span>}
                    </h2>
                    <p className="text-xs text-zinc-400 mt-0.5">Kino kodini qidiring yoki pastdan tanlang</p>
                  </div>

                  {/* Client sub-navigation */}
                  <div className="flex bg-zinc-950 p-1 rounded-xl border border-zinc-850 self-stretch md:self-auto justify-around">
                    <button
                      onClick={() => {
                        setActiveUserSubTab('catalog');
                        setSelectedMovie(null);
                      }}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        activeUserSubTab === 'catalog' && !selectedMovie
                          ? 'bg-rose-600 text-white'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      Katalog
                    </button>
                    <button
                      onClick={() => {
                        setActiveUserSubTab('favorites');
                        setSelectedMovie(null);
                      }}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        activeUserSubTab === 'favorites'
                          ? 'bg-rose-600 text-white'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      Sevimlilar ({currentUser.favorites.length})
                    </button>
                    <button
                      onClick={() => {
                        setActiveUserSubTab('profile');
                        setSelectedMovie(null);
                      }}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        activeUserSubTab === 'profile'
                          ? 'bg-rose-600 text-white'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      Profil
                    </button>
                  </div>
                </div>

                {/* --- MOCK GATES SHOWN AS OVERLAYS --- */}
                {/* 📢 Channel Subscription Gate */}
                {showChannelGate && (
                  <div className="bg-zinc-950 p-6 rounded-2xl border border-amber-900/40 shadow-2xl text-center space-y-4 my-auto">
                    <div className="w-12 h-12 bg-amber-500/10 text-amber-400 p-2 rounded-full mx-auto flex items-center justify-center border border-amber-500/20">
                      <Radio className="w-6 h-6 animate-pulse" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">Majburiy Obuna Talab Etiladi!</h3>
                      <p className="text-xs text-zinc-400 mt-1 max-w-md mx-auto">
                        Kinoni tomosha qilish yoki Telegram botdan yuklab olish uchun quyidagi homiy kanallarga a'zo bo'lishingiz shart.
                      </p>
                    </div>

                    <div className="space-y-2 max-w-sm mx-auto">
                      {channels.map(ch => {
                        const isSub = subscribedChannels.includes(ch.username);
                        return (
                          <div key={ch.username} className="flex justify-between items-center p-3 bg-zinc-900 rounded-xl border border-zinc-800">
                            <div className="text-left">
                              <p className="text-xs font-semibold text-white">{ch.title}</p>
                              <span className="text-[10px] text-zinc-500">{ch.username}</span>
                            </div>
                            <button
                              onClick={() => {
                                setSubscribedChannels(prev => [...prev, ch.username]);
                                showToast(`Simulyatsiya: ${ch.username} kanaliga a'zo bo'lindi.`);
                              }}
                              className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${
                                isSub
                                  ? 'bg-emerald-950 text-emerald-400 border border-emerald-900/30'
                                  : 'bg-rose-600 text-white hover:bg-rose-500'
                              }`}
                            >
                              {isSub ? "Obuna bo'lindi ✓" : "Obuna bo'lish"}
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex justify-center gap-3 max-w-sm mx-auto pt-2">
                      <button
                        onClick={() => setShowChannelGate(false)}
                        className="bg-zinc-900 hover:bg-zinc-800 text-zinc-400 px-4 py-2 rounded-xl text-xs"
                      >
                        Yopish
                      </button>
                      <button
                        onClick={() => {
                          const missing = channels.filter(ch => !subscribedChannels.includes(ch.username));
                          if (missing.length === 0) {
                            setShowChannelGate(false);
                            showToast("Tabriklaymiz! Barcha obunalar tasdiqlandi. Kino tayyor.");
                            if (selectedMovie) tryWatchMovieSim(selectedMovie);
                          } else {
                            showToast("Iltimos, avval barcha kanallarga obuna bo'ling.");
                          }
                        }}
                        className="bg-rose-600 hover:bg-rose-500 text-white px-5 py-2 rounded-xl text-xs font-semibold"
                      >
                        Obunani tasdiqlash
                      </button>
                    </div>
                  </div>
                )}

                {/* 👑 VIP Subscription Gate */}
                {showVipGate && (
                  <div className="bg-zinc-950 p-6 rounded-2xl border border-amber-500/20 shadow-2xl text-center space-y-4 my-auto">
                    <div className="w-12 h-12 bg-amber-400/10 text-amber-400 p-2.5 rounded-full mx-auto flex items-center justify-center border border-amber-400/20">
                      <Lock className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white flex items-center justify-center gap-2">
                        👑 Ushbu Kino Faqat VIP A'zolar Uchun!
                      </h3>
                      <p className="text-xs text-zinc-400 mt-1 max-w-md mx-auto">
                        Tafsiloti cheklangan. Ushbu premium materialni ochish va to'liq yuklab olish uchun VIP tariflaridan birini xarid qiling.
                      </p>
                    </div>

                    <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-800 max-w-sm mx-auto text-left text-xs space-y-2">
                      <p className="font-semibold text-zinc-300">To'lov ma'lumotlari:</p>
                      <div className="flex justify-between font-mono">
                        <span className="text-zinc-500">Karta raqami:</span>
                        <span className="text-rose-400">{settings.card_number}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-500">Karta egasi:</span>
                        <span className="text-zinc-300">{settings.card_owner}</span>
                      </div>
                    </div>

                    <div className="max-w-sm mx-auto space-y-2">
                      {settings.plans.map(plan => (
                        <label
                          key={plan.id}
                          className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                            selectedPlanId === plan.id
                              ? 'bg-rose-600/10 border-rose-500/40'
                              : 'bg-zinc-900 border-zinc-850 hover:border-zinc-800'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="radio"
                              name="sim-vip-plan-gate"
                              checked={selectedPlanId === plan.id}
                              onChange={() => setSelectedPlanId(plan.id)}
                              className="accent-rose-500"
                            />
                            <div className="text-left">
                              <p className="text-xs font-semibold text-white">{plan.label}</p>
                              <span className="text-[10px] text-zinc-500">{plan.days} kunlik ruxsat</span>
                            </div>
                          </div>
                          <span className="text-xs font-bold text-rose-400">{plan.price}</span>
                        </label>
                      ))}
                    </div>

                    {/* Receipt image upload inside VIP Gate */}
                    <div className="max-w-sm mx-auto space-y-2 text-left">
                      <label className="block text-xs font-semibold text-zinc-400">
                        To'lov cheki (Rasm / Skrinshot) <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative bg-zinc-900/40 border border-dashed border-zinc-800 rounded-xl p-4 text-center cursor-pointer hover:border-zinc-750 transition-all">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onload = (evt) => {
                                if (evt.target?.result) {
                                  setSimReceiptFile(evt.target.result as string);
                                }
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        />
                        {!simReceiptFile ? (
                          <div>
                            <span className="text-xl block mb-1">📸</span>
                            <span className="text-[11px] text-zinc-400 block font-medium">Chek rasmini yuklash uchun bosing</span>
                          </div>
                        ) : (
                          <div>
                            <img
                              src={simReceiptFile}
                              className="max-h-20 max-w-full rounded-lg mx-auto mb-1.5 border border-zinc-800"
                              alt="Chek"
                            />
                            <span className="text-[11px] text-emerald-400 block font-semibold">✓ Rasm tanlandi</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex justify-center gap-3 max-w-sm mx-auto pt-2">
                      <button
                        onClick={() => {
                          setSimReceiptFile(null);
                          setShowVipGate(false);
                        }}
                        className="bg-zinc-900 hover:bg-zinc-800 text-zinc-400 px-4 py-2 rounded-xl text-xs"
                      >
                        Orqaga qaytish
                      </button>
                      <button
                        onClick={() => {
                          requestVipSim();
                        }}
                        className="bg-amber-400 hover:bg-amber-500 text-zinc-950 px-5 py-2 rounded-xl text-xs font-bold"
                      >
                        To'ladim (Tasdiqlash so'rovi)
                      </button>
                    </div>
                  </div>
                )}

                {/* --- CORE USER SCREENS --- */}
                {!showChannelGate && !showVipGate && (
                  <>
                    {/* Catalog Content View */}
                    {activeUserSubTab === 'catalog' && !selectedMovie && (
                      <div className="space-y-6">
                        
                        {/* Search Bar & Filters */}
                        <div className="flex flex-col md:flex-row gap-3">
                          <div className="relative flex-grow">
                            <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-500" />
                            <input
                              type="text"
                              value={userSearchQuery}
                              onChange={(e) => setUserSearchQuery(e.target.value)}
                              placeholder="Kino kodi (masalan: 1001) yoki nomi..."
                              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 pl-10 pr-4 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-rose-500"
                            />
                          </div>
                        </div>

                        {/* Genre quick buttons */}
                        <div className="flex gap-1.5 overflow-x-auto pb-1">
                          {genres.map(genre => (
                            <button
                              key={genre}
                              onClick={() => setSelectedGenre(genre)}
                              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                                selectedGenre === genre
                                  ? 'bg-rose-600 text-white'
                                  : 'bg-zinc-950 border border-zinc-850 text-zinc-400 hover:text-white'
                              }`}
                            >
                              {genre}
                            </button>
                          ))}
                        </div>

                        {/* Movie & Series Cards Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                          {filteredMovies.map(movie => {
                            return (
                              <div
                                key={movie.code}
                                className="bg-zinc-950 rounded-2xl border border-zinc-850 hover:border-zinc-800 overflow-hidden transition-all duration-300 flex flex-col group relative"
                              >
                                {/* Coding / Code Badge */}
                                <div className="absolute top-3 left-3 z-10 bg-black/70 backdrop-blur-md text-rose-400 text-[10px] font-mono font-bold px-2 py-1 rounded border border-rose-500/20">
                                  KOD: {movie.code}
                                </div>

                                {/* VIP badge */}
                                {movie.vip_only && (
                                  <div className="absolute top-3 right-3 z-10 bg-amber-400 text-zinc-950 text-[9px] font-bold px-1.5 py-0.5 rounded shadow">
                                    VIP
                                  </div>
                                )}

                                {/* Placeholder Poster Art */}
                                <div className="h-40 bg-zinc-900 relative flex items-center justify-center overflow-hidden border-b border-zinc-900">
                                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 to-transparent opacity-80 z-1"></div>
                                  <Film className="w-12 h-12 text-zinc-800 group-hover:scale-110 transition-transform duration-300" />
                                  <div className="absolute bottom-3 left-3 z-10">
                                    <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider bg-zinc-900/80 px-2 py-0.5 rounded">
                                      {movie.type === 'series' ? 'Serial' : 'Kino'}
                                    </span>
                                  </div>
                                </div>

                                {/* Movie Body */}
                                <div className="p-4 flex-grow flex flex-col justify-between space-y-3">
                                  <div>
                                    <h4 className="text-sm font-bold text-white group-hover:text-rose-400 transition-colors line-clamp-1">
                                      {movie.title}
                                    </h4>
                                    <p className="text-[11px] text-zinc-400 line-clamp-2 mt-1">
                                      {movie.description}
                                    </p>
                                  </div>

                                  <div className="flex justify-between items-center text-[10px] text-zinc-500 pt-2 border-t border-zinc-900">
                                    <span className="font-semibold text-zinc-400">{movie.genre} • {movie.year}</span>
                                    <span className="flex items-center gap-1 font-mono"><Eye className="w-3 h-3" /> {movie.views}</span>
                                  </div>

                                  <div className="grid grid-cols-2 gap-2 pt-1">
                                    <button
                                      onClick={() => setSelectedMovie(movie)}
                                      className="bg-zinc-900 hover:bg-zinc-850 text-zinc-300 py-1.5 rounded-lg text-[11px] font-medium transition-colors"
                                    >
                                      Batafsil
                                    </button>
                                    <button
                                      onClick={() => tryWatchMovieSim(movie)}
                                      className="bg-rose-600 hover:bg-rose-500 text-white py-1.5 rounded-lg text-[11px] font-semibold transition-all flex items-center justify-center gap-1 shadow-md shadow-rose-950/20"
                                    >
                                      <Play className="w-3 h-3 fill-white" /> Tomosha
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}

                          {filteredMovies.length === 0 && (
                            <div className="col-span-full py-12 text-center text-zinc-500 text-xs">
                              Siz qidirgan kod yoki janr bo'yicha kino topilmadi.
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Movie Detail View */}
                    {selectedMovie && (
                      <div className="bg-zinc-950 p-5 rounded-2xl border border-zinc-850 space-y-6">
                        <button
                          onClick={() => {
                            setSelectedMovie(null);
                            setActiveEpisodeNum(null);
                          }}
                          className="text-xs text-zinc-400 hover:text-white flex items-center gap-1"
                        >
                          ← Katalogga qaytish
                        </button>

                        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                          
                          {/* Left Column: Trailer embed / Poster */}
                          <div className="md:col-span-7 space-y-3">
                            {getYoutubeId(selectedMovie.trailer_url) ? (
                              <div className="aspect-video w-full rounded-xl overflow-hidden border border-zinc-850 bg-black">
                                <iframe
                                  width="100%"
                                  height="100%"
                                  src={`https://www.youtube.com/embed/${getYoutubeId(selectedMovie.trailer_url)}`}
                                  title="YouTube video player"
                                  frameBorder="0"
                                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                  allowFullScreen
                                ></iframe>
                              </div>
                            ) : (
                              <div className="aspect-video w-full rounded-xl border border-zinc-800 bg-zinc-900 flex flex-col items-center justify-center text-zinc-500">
                                <Film className="w-12 h-12 mb-2" />
                                <p className="text-xs">Treyler videosi yo'q</p>
                              </div>
                            )}
                            <div className="flex justify-between items-center text-xs text-zinc-400">
                              <span>Rating: <strong className="text-rose-400">{selectedMovie.rating || "N/A"}</strong></span>
                              <span>KOD: <strong className="text-zinc-300 font-mono">{selectedMovie.code}</strong></span>
                            </div>
                          </div>

                          {/* Right Column: Descriptions & Actions */}
                          <div className="md:col-span-5 flex flex-col justify-between">
                            <div className="space-y-4">
                              <div>
                                <div className="flex items-center gap-2 mb-1.5">
                                  <span className="text-[10px] bg-rose-600/20 text-rose-400 border border-rose-500/20 px-2 py-0.5 rounded-full font-bold">
                                    {selectedMovie.type === 'series' ? 'Serial' : 'Kino'}
                                  </span>
                                  {selectedMovie.vip_only && (
                                    <span className="text-[10px] bg-amber-400 text-zinc-950 font-bold px-2 py-0.5 rounded-full shadow">
                                      VIP ONLY
                                    </span>
                                  )}
                                </div>
                                <h3 className="text-lg font-bold text-white">{selectedMovie.title}</h3>
                                <p className="text-[11px] text-rose-400 mt-1 font-semibold">{selectedMovie.genre} • {selectedMovie.year}</p>
                              </div>

                              <p className="text-xs text-zinc-400 leading-relaxed">
                                {selectedMovie.description}
                              </p>

                              {/* Likes / Dislikes Interactive Buttons */}
                              <div className="flex gap-4 pt-1">
                                <button
                                  onClick={() => handleReactSim(selectedMovie.code, 'like')}
                                  className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl border transition-all ${
                                    selectedMovie.likes.includes(currentUser.id)
                                      ? 'bg-rose-600/10 border-rose-500 text-rose-400 font-semibold'
                                      : 'bg-zinc-950 border-zinc-850 hover:border-zinc-800 text-zinc-400'
                                  }`}
                                >
                                  <ThumbsUp className="w-3.5 h-3.5" />
                                  <span>{selectedMovie.likes.length}</span>
                                </button>
                                <button
                                  onClick={() => handleReactSim(selectedMovie.code, 'dislike')}
                                  className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl border transition-all ${
                                    selectedMovie.dislikes.includes(currentUser.id)
                                      ? 'bg-zinc-950 border-zinc-800 text-rose-300'
                                      : 'bg-zinc-950 border-zinc-850 hover:border-zinc-800 text-zinc-400'
                                  }`}
                                >
                                  <ThumbsDown className="w-3.5 h-3.5" />
                                  <span>{selectedMovie.dislikes.length}</span>
                                </button>
                                <button
                                  onClick={() => toggleFavoriteSim(selectedMovie.code)}
                                  className={`ml-auto flex items-center justify-center p-2 rounded-xl border transition-all ${
                                    currentUser.favorites.includes(selectedMovie.code)
                                      ? 'bg-rose-600/20 border-rose-500 text-rose-500'
                                      : 'bg-zinc-950 border-zinc-850 text-zinc-500 hover:text-white'
                                  }`}
                                >
                                  <Heart className="w-4 h-4 fill-current" />
                                </button>
                              </div>
                            </div>

                            <div className="pt-6 space-y-3">
                              {/* Series episode selector */}
                              {selectedMovie.type === 'series' && (
                                <div className="space-y-2">
                                  <p className="text-xs font-semibold text-zinc-400">Epizod tanlang:</p>
                                  <div className="flex flex-wrap gap-2">
                                    {(selectedMovie.episodes || []).map(ep => (
                                      <button
                                        key={ep.number}
                                        onClick={() => tryWatchMovieSim(selectedMovie, ep.number)}
                                        className={`w-9 h-9 text-xs rounded-lg font-bold border transition-all ${
                                          activeEpisodeNum === ep.number
                                            ? 'bg-rose-600 border-rose-500 text-white shadow'
                                            : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700'
                                        }`}
                                      >
                                        {ep.number}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              )}

                              <button
                                onClick={() => tryWatchMovieSim(selectedMovie)}
                                className="w-full bg-rose-600 hover:bg-rose-500 text-white font-bold py-3 px-4 rounded-xl text-xs transition-all flex items-center justify-center gap-2 shadow-lg shadow-rose-950/30"
                              >
                                <Play className="w-4 h-4 fill-white" /> {selectedMovie.type === 'series' ? "Birinchi qismni tomosha qilish" : "Kinoni to'liq HD yuklash"}
                              </button>
                            </div>

                          </div>

                        </div>
                      </div>
                    )}

                    {/* Favorites list */}
                    {activeUserSubTab === 'favorites' && (
                      <div className="space-y-4">
                        <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider">Mening sevimlilarim</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                          {movies
                            .filter(m => currentUser.favorites.includes(m.code))
                            .map(movie => (
                              <div
                                key={movie.code}
                                className="bg-zinc-950 rounded-2xl border border-zinc-850 p-4 flex justify-between items-center"
                              >
                                <div>
                                  <h4 className="text-sm font-bold text-white">{movie.title}</h4>
                                  <span className="text-[10px] text-zinc-500">{movie.genre} • {movie.year}</span>
                                </div>
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => setSelectedMovie(movie)}
                                    className="bg-zinc-900 hover:bg-zinc-800 text-zinc-300 p-2 rounded-lg text-xs"
                                  >
                                    Ko'rish
                                  </button>
                                  <button
                                    onClick={() => toggleFavoriteSim(movie.code)}
                                    className="bg-rose-950 border border-rose-900 text-rose-400 p-2 rounded-lg hover:bg-rose-900 hover:text-white transition-all"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            ))}

                          {movies.filter(m => currentUser.favorites.includes(m.code)).length === 0 && (
                            <div className="col-span-full py-12 text-center text-zinc-500 text-xs">
                              Sevimlilarga hali hech qanday kino qo'shmagansiz.
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Client Profile Sub Tab (request_vip flow) */}
                    {activeUserSubTab === 'profile' && (
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                        
                        {/* Account stats cards */}
                        <div className="md:col-span-4 bg-zinc-950 p-5 rounded-2xl border border-zinc-850 space-y-4">
                          <div className="text-center pb-4 border-b border-zinc-900">
                            <div className="w-16 h-16 rounded-full bg-zinc-900 flex items-center justify-center font-bold text-white text-xl mx-auto mb-2 border border-zinc-850">
                              {currentUser.first_name[0]}
                            </div>
                            <h3 className="text-sm font-bold text-white">{currentUser.first_name}</h3>
                            <p className="text-[10px] text-zinc-500">@{currentUser.username}</p>
                          </div>

                          <div className="space-y-3 text-xs">
                            <div className="flex justify-between">
                              <span className="text-zinc-500">Status:</span>
                              {currentUser.is_vip ? (
                                <span className="text-amber-400 font-bold flex items-center gap-1">👑 VIP PREMIUM</span>
                              ) : (
                                <span className="text-zinc-400">Oddiy A'zo</span>
                              )}
                            </div>
                            {currentUser.is_vip && currentUser.vip_until && (
                              <div className="flex justify-between">
                                <span className="text-zinc-500">Amal qilish muddati:</span>
                                <span className="text-zinc-300 font-mono text-[11px]">{currentUser.vip_until.substring(0, 10)}</span>
                              </div>
                            )}
                            <div className="flex justify-between">
                              <span className="text-zinc-500">Qo'shilgan sana:</span>
                              <span className="text-zinc-400 font-mono">{currentUser.joined_at.substring(0, 10)}</span>
                            </div>
                          </div>
                        </div>

                        {/* VIP Subscription selection & request form */}
                        <div className="md:col-span-8 bg-zinc-950 p-5 rounded-2xl border border-zinc-850 space-y-5">
                          <div>
                            <h3 className="text-sm font-bold text-white">VIP Premium Tariflar</h3>
                            <p className="text-xs text-zinc-400 mt-0.5">VIP statusi sizga barcha kinolarni cheksiz tomosha qilish va obunani tekshirish majburiyatini chetlab o'tish imkonini beradi.</p>
                          </div>

                          {/* Card instructions */}
                          <div className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-850 text-xs space-y-2">
                            <p className="font-semibold text-rose-400 flex items-center gap-1"><CreditCard className="w-4 h-4" /> To'lov Qo'llanmasi:</p>
                            <p className="text-zinc-400 font-medium">Tarifni tanlab, uning to'lov narxini quyidagi karta hisobiga o'tkazing, so'ng "To'ladim" tugmasini bosing:</p>
                            <div className="grid grid-cols-2 gap-2 font-mono pt-1 text-[11px]">
                              <div>
                                <span className="text-zinc-500 block">Karta Raqami:</span>
                                <span className="text-white font-bold">{settings.card_number}</span>
                              </div>
                              <div>
                                <span className="text-zinc-500 block">Karta Egasi:</span>
                                <span className="text-zinc-300">{settings.card_owner}</span>
                              </div>
                            </div>
                          </div>

                          {/* Plan list selection */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {settings.plans.map(p => (
                              <label
                                key={p.id}
                                className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition-all ${
                                  selectedPlanId === p.id
                                    ? 'bg-rose-600/10 border-rose-500/40 text-rose-300'
                                    : 'bg-zinc-900 border-zinc-850 hover:border-zinc-800 text-zinc-400'
                                }`}
                              >
                                <div className="flex items-center gap-2.5">
                                  <input
                                    type="radio"
                                    name="profile-vip-plan"
                                    checked={selectedPlanId === p.id}
                                    onChange={() => setSelectedPlanId(p.id)}
                                    className="accent-rose-500"
                                  />
                                  <div className="text-left">
                                    <p className="text-xs font-bold text-white">{p.label}</p>
                                    <span className="text-[10px] text-zinc-500">{p.days} kunlik cheksiz ruxsat</span>
                                  </div>
                                </div>
                                <span className="text-xs font-extrabold text-rose-400 font-mono">{p.price}</span>
                              </label>
                            ))}
                          </div>

                          {/* Receipt image upload */}
                          <div className="space-y-2">
                            <label className="block text-xs font-semibold text-zinc-400">
                              To'lov cheki (Rasm / Skrinshot) <span className="text-rose-500">*</span>
                            </label>
                            <div className="relative bg-zinc-900/40 border border-dashed border-zinc-800 rounded-xl p-6 text-center cursor-pointer hover:border-zinc-750 transition-all">
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    const reader = new FileReader();
                                    reader.onload = (evt) => {
                                      if (evt.target?.result) {
                                        setSimReceiptFile(evt.target.result as string);
                                      }
                                    };
                                    reader.readAsDataURL(file);
                                  }
                                }}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                              />
                              {!simReceiptFile ? (
                                <div>
                                  <span className="text-2xl block mb-1">📸</span>
                                  <span className="text-xs text-zinc-400 block font-medium">Chek rasmini yuklash uchun bosing</span>
                                  <span className="text-[10px] text-zinc-500 block mt-1">JPEG, PNG, WEBP, GIF, HEIC formatlar</span>
                                </div>
                              ) : (
                                <div>
                                  <img
                                    src={simReceiptFile}
                                    className="max-h-24 max-w-full rounded-lg mx-auto mb-2 border border-zinc-800"
                                    alt="Chek"
                                  />
                                  <span className="text-xs text-emerald-400 block font-semibold">✓ Rasm tanlandi</span>
                                  <span className="text-[10px] text-zinc-500 block underline mt-1">O'zgartirish uchun bosing</span>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="pt-2">
                            <button
                              onClick={requestVipSim}
                              className="w-full bg-rose-600 hover:bg-rose-500 text-white font-bold py-3 rounded-xl text-xs shadow-lg shadow-rose-950/20"
                            >
                              ✅ To'ladim (Chekni yuborish)
                            </button>
                          </div>
                        </div>

                      </div>
                    )}
                  </>
                )}

              </div>
            </div>

          </div>
        )}

        {/* --- 2. ADMIN PANEL SUITE --- */}
        {activeTab === 'admin_panel' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Sidebar menu for Admin */}
            <div className="lg:col-span-3 bg-zinc-900 p-5 rounded-2xl border border-zinc-800 shadow-xl space-y-2">
              <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider px-3 mb-2">Boshqaruv menyusi</h3>
              
              <button
                onClick={() => setAdminActiveSubTab('stats')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  adminActiveSubTab === 'stats'
                    ? 'bg-rose-600 text-white shadow'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-950'
                }`}
              >
                <Sliders className="w-4 h-4" />
                Statistika & Dashboard
              </button>

              <button
                onClick={() => setAdminActiveSubTab('movies')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  adminActiveSubTab === 'movies'
                    ? 'bg-rose-600 text-white shadow'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-950'
                }`}
              >
                <Film className="w-4 h-4" />
                Kino & Seriallar
              </button>

              <button
                onClick={() => setAdminActiveSubTab('payments')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  adminActiveSubTab === 'payments'
                    ? 'bg-rose-600 text-white shadow'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-950'
                }`}
              >
                <div className="flex items-center gap-3">
                  <CreditCard className="w-4 h-4" />
                  VIP To'lov So'rovlari
                </div>
                {payments.filter(p => p.status === 'pending').length > 0 && (
                  <span className="bg-amber-400 text-zinc-950 text-[10px] font-extrabold px-2 py-0.5 rounded-full animate-bounce">
                    {payments.filter(p => p.status === 'pending').length}
                  </span>
                )}
              </button>

              <button
                onClick={() => setAdminActiveSubTab('channels')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  adminActiveSubTab === 'channels'
                    ? 'bg-rose-600 text-white shadow'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-950'
                }`}
              >
                <Radio className="w-4 h-4" />
                Majburiy Obunalar
              </button>

              <button
                onClick={() => setAdminActiveSubTab('users')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  adminActiveSubTab === 'users'
                    ? 'bg-rose-600 text-white shadow'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-950'
                }`}
              >
                <Users className="w-4 h-4" />
                Foydalanuvchilar VIP
              </button>

              <button
                onClick={() => setAdminActiveSubTab('broadcast')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  adminActiveSubTab === 'broadcast'
                    ? 'bg-rose-600 text-white shadow'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-950'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Send className="w-4 h-4" />
                  Broadcast (Xabar Yuborish)
                </div>
                {isBroadcasting && (
                  <span className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-ping"></span>
                )}
              </button>

              <button
                onClick={() => setAdminActiveSubTab('settings')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  adminActiveSubTab === 'settings'
                    ? 'bg-rose-600 text-white shadow'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-950'
                }`}
              >
                <Sliders className="w-4 h-4" />
                Sozlamalar (Karta, Tariflar)
              </button>
            </div>

            {/* Admin Interior Views */}
            <div className="lg:col-span-9 space-y-6">
              
              {/* --- SUB-TAB: STATS / DASHBOARD --- */}
              {adminActiveSubTab === 'stats' && (
                <div className="space-y-6">
                  
                  {/* Grid of stats counts */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-zinc-900 p-4 rounded-2xl border border-zinc-850">
                      <span className="text-zinc-500 text-[10px] font-bold uppercase block tracking-wider">Kinolari soni</span>
                      <p className="text-2xl font-black mt-1 font-mono">{movies.filter(m => m.type === 'movie').length} <span className="text-xs text-zinc-500 font-sans font-normal">ta</span></p>
                    </div>
                    <div className="bg-zinc-900 p-4 rounded-2xl border border-zinc-850">
                      <span className="text-zinc-500 text-[10px] font-bold uppercase block tracking-wider">Seriallar soni</span>
                      <p className="text-2xl font-black mt-1 font-mono">{movies.filter(m => m.type === 'series').length} <span className="text-xs text-zinc-500 font-sans font-normal">ta</span></p>
                    </div>
                    <div className="bg-zinc-900 p-4 rounded-2xl border border-zinc-850">
                      <span className="text-zinc-500 text-[10px] font-bold uppercase block tracking-wider">Ko'rishlar soni</span>
                      <p className="text-2xl font-black mt-1 font-mono text-rose-400">{totalViews} <span className="text-xs text-zinc-500 font-sans font-normal">ta</span></p>
                    </div>
                    <div className="bg-zinc-900 p-4 rounded-2xl border border-zinc-850">
                      <span className="text-zinc-500 text-[10px] font-bold uppercase block tracking-wider">Jami Daromad</span>
                      <p className="text-2xl font-black mt-1 font-mono text-emerald-400">{totalRevenue.toLocaleString()} <span className="text-xs text-zinc-500 font-sans font-normal">UZS</span></p>
                    </div>
                  </div>

                  {/* Pending alert banner */}
                  {payments.filter(p => p.status === 'pending').length > 0 && (
                    <div className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-xl flex items-center justify-between gap-4 text-xs">
                      <div className="flex items-center gap-2.5 text-amber-300 font-medium">
                        <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                        <span>Kutish rejimida jami {payments.filter(p => p.status === 'pending').length} ta to'lov so'rovi bor. Ularni tasdiqlash uchun ro'yxatni oching.</span>
                      </div>
                      <button
                        onClick={() => setAdminActiveSubTab('payments')}
                        className="bg-amber-400 hover:bg-amber-500 text-zinc-950 font-bold px-4 py-2 rounded-lg"
                      >
                        Boshqarish
                      </button>
                    </div>
                  )}

                  {/* Top viewed movies list */}
                  <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-850">
                    <h3 className="text-sm font-bold text-white mb-4">Eng Ko'p Ko'rilgan 4 ta Kino / Serial</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs text-zinc-400">
                        <thead className="bg-zinc-950 text-zinc-500 border-b border-zinc-900 uppercase">
                          <tr>
                            <th className="p-3">KOD</th>
                            <th className="p-3">Nomi</th>
                            <th className="p-3 text-center">Turi</th>
                            <th className="p-3 text-center">Reyting</th>
                            <th className="p-3 text-right">Ko'rishlar</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-900">
                          {topMovies.map(movie => (
                            <tr key={movie.code} className="hover:bg-zinc-950/40">
                              <td className="p-3 font-mono text-rose-400">{movie.code}</td>
                              <td className="p-3 text-white font-semibold">{movie.title}</td>
                              <td className="p-3 text-center">
                                <span className="text-[10px] bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded-full font-bold uppercase">
                                  {movie.type === 'series' ? 'Serial' : 'Kino'}
                                </span>
                              </td>
                              <td className="p-3 text-center font-bold text-amber-400">{movie.rating || "N/A"}</td>
                              <td className="p-3 text-right font-mono text-white font-bold">{movie.views.toLocaleString()}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                </div>
              )}

              {/* --- SUB-TAB: MOVIE & SERIES MANAGEMENT --- */}
              {adminActiveSubTab === 'movies' && (
                <div className="space-y-6">
                  
                  {/* Create New Movie Form */}
                  <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-850">
                    <h3 className="text-sm font-bold text-white mb-4">Yangi Kino yoki Serial Qo'shish</h3>
                    <form onSubmit={saveMovieSim} className="grid grid-cols-1 md:grid-cols-12 gap-4">
                      
                      <div className="md:col-span-3">
                        <label className="text-[10px] text-zinc-400 uppercase font-bold block mb-1">Ko'rish Kodi (Unikal)</label>
                        <input
                          type="text"
                          required
                          value={newMovieForm.code}
                          onChange={(e) => setNewMovieForm({ ...newMovieForm, code: e.target.value })}
                          placeholder="masalan: 1007"
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-white"
                        />
                      </div>

                      <div className="md:col-span-3">
                        <label className="text-[10px] text-zinc-400 uppercase font-bold block mb-1">Material Turi</label>
                        <select
                          value={newMovieForm.type}
                          onChange={(e) => setNewMovieForm({ ...newMovieForm, type: e.target.value as 'movie' | 'series' })}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-white"
                        >
                          <option value="movie">Kino (Single Video)</option>
                          <option value="series">Serial (Epizodlar)</option>
                        </select>
                      </div>

                      <div className="md:col-span-6">
                        <label className="text-[10px] text-zinc-400 uppercase font-bold block mb-1">Nomi (Sarlavha)</label>
                        <input
                          type="text"
                          required
                          value={newMovieForm.title}
                          onChange={(e) => setNewMovieForm({ ...newMovieForm, title: e.target.value })}
                          placeholder="Mortal Kombat 2 (O'zbek Tilida)"
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-white"
                        />
                      </div>

                      <div className="md:col-span-3">
                        <label className="text-[10px] text-zinc-400 uppercase font-bold block mb-1">Janri</label>
                        <select
                          value={newMovieForm.genre}
                          onChange={(e) => setNewMovieForm({ ...newMovieForm, genre: e.target.value })}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-white"
                        >
                          {genres.filter(g => g !== 'Barchasi').map(g => (
                            <option key={g} value={g}>{g}</option>
                          ))}
                        </select>
                      </div>

                      <div className="md:col-span-3">
                        <label className="text-[10px] text-zinc-400 uppercase font-bold block mb-1">Yili</label>
                        <input
                          type="text"
                          value={newMovieForm.year}
                          onChange={(e) => setNewMovieForm({ ...newMovieForm, year: e.target.value })}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-white"
                        />
                      </div>

                      <div className="md:col-span-3">
                        <label className="text-[10px] text-zinc-400 uppercase font-bold block mb-1">Reyting (IMDB)</label>
                        <input
                          type="text"
                          value={newMovieForm.rating}
                          onChange={(e) => setNewMovieForm({ ...newMovieForm, rating: e.target.value })}
                          placeholder="8.5"
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-white font-mono"
                        />
                      </div>

                      <div className="md:col-span-3 flex items-center pt-5">
                        <label className="flex items-center gap-2 text-xs text-zinc-300 font-bold cursor-pointer">
                          <input
                            type="checkbox"
                            checked={newMovieForm.vip_only}
                            onChange={(e) => setNewMovieForm({ ...newMovieForm, vip_only: e.target.checked })}
                            className="accent-rose-500 w-4 h-4"
                          />
                          Faqat VIP Obunachilarga
                        </label>
                      </div>

                      <div className="md:col-span-6">
                        <label className="text-[10px] text-zinc-400 uppercase font-bold block mb-1">Treyler YouTube Havolasi</label>
                        <input
                          type="text"
                          value={newMovieForm.trailer_url}
                          onChange={(e) => setNewMovieForm({ ...newMovieForm, trailer_url: e.target.value })}
                          placeholder="https://www.youtube.com/watch?v=..."
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-white"
                        />
                      </div>

                      <div className="md:col-span-6">
                        <label className="text-[10px] text-zinc-400 uppercase font-bold block mb-1">
                          {newMovieForm.type === 'movie' ? "Telegram File ID (Yoki Bo'sh Qoldiring)" : "Serial epizodlari (Telegram orqali qo'shiladi)"}
                        </label>
                        <input
                          type="text"
                          disabled={newMovieForm.type === 'series'}
                          value={newMovieForm.file_id}
                          onChange={(e) => setNewMovieForm({ ...newMovieForm, file_id: e.target.value })}
                          placeholder={newMovieForm.type === 'movie' ? 'AgADBAADKrgxG_to8Uo...' : "Serial video qismlari telegramda /addepisode bilan qo'shiladi"}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-white disabled:opacity-50"
                        />
                      </div>

                      <div className="md:col-span-12">
                        <label className="text-[10px] text-zinc-400 uppercase font-bold block mb-1">Batafsil Tavsifi</label>
                        <textarea
                          rows={2}
                          value={newMovieForm.description}
                          onChange={(e) => setNewMovieForm({ ...newMovieForm, description: e.target.value })}
                          placeholder="Ushbu film haqida umumiy sarguzasht va voqealar..."
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-white"
                        />
                      </div>

                      <div className="md:col-span-12 flex justify-end">
                        <button
                          type="submit"
                          className="bg-rose-600 hover:bg-rose-500 text-white font-bold px-6 py-2.5 rounded-xl text-xs flex items-center gap-1"
                        >
                          <Plus className="w-4 h-4" /> Kino Qo'shish
                        </button>
                      </div>

                    </form>
                  </div>

                  {/* Existing movie lists */}
                  <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-850">
                    <h3 className="text-sm font-bold text-white mb-4">Ro'yxatdagi Barcha Kinolar ({movies.length} ta)</h3>
                    <div className="space-y-2">
                      {movies.map(movie => (
                        <div key={movie.code} className="bg-zinc-950 p-4 rounded-xl border border-zinc-850 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                          <div className="flex items-center gap-3">
                            <span className="bg-zinc-900 text-rose-400 font-mono text-xs font-bold px-2.5 py-1 rounded border border-zinc-850">
                              KOD: {movie.code}
                            </span>
                            <div>
                              <h4 className="text-xs font-bold text-white flex items-center gap-2">
                                {movie.title}
                                {movie.vip_only && <span className="text-[9px] bg-amber-400 text-zinc-950 font-bold px-1 py-0.2 rounded">VIP</span>}
                              </h4>
                              <p className="text-[10px] text-zinc-500 mt-0.5">{movie.genre} • {movie.year} • IMDB: {movie.rating || "N/A"}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
                            <span className="text-[11px] text-zinc-400 font-mono">Views: {movie.views}</span>
                            <button
                              onClick={() => deleteMovieSim(movie.code)}
                              className="bg-zinc-900 hover:bg-rose-950 border border-zinc-850 hover:border-rose-900 text-zinc-400 hover:text-rose-400 p-2 rounded-lg transition-all"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              )}

              {/* --- SUB-TAB: PAYMENTS APPROVAL --- */}
              {adminActiveSubTab === 'payments' && (
                <div className="space-y-6">
                  <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-850">
                    <h3 className="text-sm font-bold text-white mb-4">VIP To'lov So'rovlari</h3>
                    <div className="space-y-3">
                      {payments.map(req => (
                        <div
                          key={req.id}
                          className={`p-4 rounded-xl border flex flex-col gap-4 transition-all ${
                            req.status === 'pending'
                              ? 'bg-amber-500/5 border-amber-500/20'
                              : 'bg-zinc-950 border-zinc-850'
                          }`}
                        >
                          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 w-full">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-extrabold text-white">{req.first_name}</span>
                                <span className="text-[10px] text-zinc-500 font-mono">(@{req.username || 'username_yoq'})</span>
                                <span className="text-[10px] bg-zinc-900 text-zinc-400 px-2 py-0.5 rounded border border-zinc-800">ID: {req.user_id}</span>
                              </div>
                              <p className="text-xs font-semibold text-rose-400">{req.plan.label} — <strong className="text-white">{req.plan.price}</strong></p>
                              <span className="text-[10px] text-zinc-500 block font-mono">So'rov raqami: #{req.id} • {req.requested_at}</span>
                            </div>

                            <div className="flex items-center gap-2 self-stretch md:self-auto justify-end">
                              {req.status === 'pending' ? (
                                <>
                                  <button
                                    onClick={() => rejectPaymentSim(req.id)}
                                    className="bg-zinc-900 hover:bg-rose-950 border border-zinc-800 hover:border-rose-900 text-zinc-400 hover:text-rose-400 px-4 py-2 rounded-lg text-xs font-semibold transition-all"
                                  >
                                    Rad Etish ❌
                                  </button>
                                  <button
                                    onClick={() => approvePaymentSim(req.id)}
                                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1 shadow-md shadow-emerald-950/20"
                                  >
                                    Tasdiqlash ✔
                                  </button>
                                </>
                              ) : req.status === 'approved' ? (
                                <span className="text-xs bg-emerald-950/30 text-emerald-400 border border-emerald-900/30 px-3 py-1.5 rounded-lg font-bold">
                                  TASDIQLANGAN ✓
                                </span>
                              ) : (
                                <span className="text-xs bg-rose-950/30 text-rose-400 border border-rose-900/30 px-3 py-1.5 rounded-lg font-bold">
                                  RAD ETILDI ❌
                                </span>
                              )}
                            </div>
                          </div>

                          {req.receipt_url && (
                            <div className="border-t border-zinc-900/80 pt-3">
                              <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold block mb-2">📁 To'lov cheki rasm ko'rinishida:</span>
                              <a href={req.receipt_url} target="_blank" rel="noopener noreferrer" className="inline-block">
                                <img
                                  src={req.receipt_url}
                                  className="max-h-36 max-w-xs rounded-lg border border-zinc-800 hover:border-zinc-700 transition-all cursor-zoom-in"
                                  alt="To'lov cheki"
                                />
                              </a>
                            </div>
                          )}
                        </div>
                      ))}

                      {payments.length === 0 && (
                        <div className="py-12 text-center text-zinc-500 text-xs">
                          Hozircha birorta ham to'lov so'rovi kelib tushmagan.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* --- SUB-TAB: MANDATORY CHANNELS --- */}
              {adminActiveSubTab === 'channels' && (
                <div className="space-y-6">
                  
                  {/* Add Channel Form */}
                  <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-850">
                    <h3 className="text-sm font-bold text-white mb-4">Majburiy Obuna Uchun Kanal Qo'shish</h3>
                    <form onSubmit={saveChannelSim} className="grid grid-cols-1 md:grid-cols-12 gap-4">
                      <div className="md:col-span-5">
                        <label className="text-[10px] text-zinc-400 uppercase font-bold block mb-1">Kanal Username</label>
                        <input
                          type="text"
                          required
                          value={newChannelForm.username}
                          onChange={(e) => setNewChannelForm({ ...newChannelForm, username: e.target.value })}
                          placeholder="@kinouz_cinema"
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-white"
                        />
                      </div>
                      <div className="md:col-span-5">
                        <label className="text-[10px] text-zinc-400 uppercase font-bold block mb-1">Kanal Nomi (Tavsif uchun)</label>
                        <input
                          type="text"
                          required
                          value={newChannelForm.title}
                          onChange={(e) => setNewChannelForm({ ...newChannelForm, title: e.target.value })}
                          placeholder="KinoUZ Rasmiy Kanali"
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-white"
                        />
                      </div>
                      <div className="md:col-span-2 flex items-end">
                        <button
                          type="submit"
                          className="w-full bg-rose-600 hover:bg-rose-500 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1"
                        >
                          <Plus className="w-4 h-4" /> Qo'shish
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* Channel list */}
                  <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-850">
                    <h3 className="text-sm font-bold text-white mb-4">Platformadagi Majburiy Kanallar Ro'yxati</h3>
                    <div className="space-y-3">
                      {channels.map(ch => (
                        <div key={ch.username} className="bg-zinc-950 p-4 rounded-xl border border-zinc-850 flex justify-between items-center">
                          <div>
                            <p className="text-xs font-bold text-white">{ch.title}</p>
                            <span className="text-[10px] font-mono text-zinc-500">{ch.username}</span>
                          </div>
                          <button
                            onClick={() => deleteChannelSim(ch.username)}
                            className="bg-zinc-900 hover:bg-rose-950 border border-zinc-850 hover:border-rose-900 text-zinc-400 hover:text-rose-400 p-2 rounded-lg transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              )}

              {/* --- SUB-TAB: USERS --- */}
              {adminActiveSubTab === 'users' && (
                <div className="space-y-6">
                  <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-850">
                    <h3 className="text-sm font-bold text-white mb-4">Ro'yxatdan O'tgan Bot Foydalanuvchilari ({users.length} ta)</h3>
                    <div className="space-y-3">
                      {users.map(u => (
                        <div key={u.id} className="bg-zinc-950 p-4 rounded-xl border border-zinc-850 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-white">{u.first_name}</span>
                              <span className="text-[10px] text-zinc-500 font-mono">(@{u.username})</span>
                              <span className="text-[10px] bg-zinc-900 text-zinc-400 px-1.5 py-0.2 rounded border border-zinc-800 font-mono">ID: {u.id}</span>
                            </div>
                            <div className="flex items-center gap-3 text-[10px] text-zinc-500 mt-1">
                              <span>Sana: {u.joined_at}</span>
                              <span>•</span>
                              <span>Favorites: {u.favorites.length} ta</span>
                              {u.is_vip && (
                                <>
                                  <span>•</span>
                                  <span className="text-amber-400 font-bold">Muddati: {u.vip_until?.substring(0, 10)}</span>
                                </>
                              )}
                            </div>
                          </div>

                          <div className="flex gap-2 self-stretch md:self-auto justify-end">
                            {u.is_vip ? (
                              <button
                                onClick={() => setVipSim(u.id, 'revoke')}
                                className="bg-rose-950 border border-rose-900 hover:bg-rose-900 text-rose-400 hover:text-white text-[10px] font-bold px-3 py-1.5 rounded-lg"
                              >
                                VIPni Olib Tashlash ❌
                              </button>
                            ) : (
                              <>
                                <button
                                  onClick={() => setVipSim(u.id, 'grant', 30)}
                                  className="bg-amber-400 hover:bg-amber-500 text-zinc-950 text-[10px] font-bold px-3 py-1.5 rounded-lg"
                                >
                                  +30 Kun Berish 👑
                                </button>
                                <button
                                  onClick={() => setVipSim(u.id, 'grant', 365)}
                                  className="bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-[10px] font-semibold px-3 py-1.5 rounded-lg border border-zinc-800"
                                >
                                  +1 Yil
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* --- SUB-TAB: BROADCAST HUB --- */}
              {adminActiveSubTab === 'broadcast' && (
                <div className="space-y-6">
                  
                  {/* Broadcast Trigger Card */}
                  <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-850">
                    <h3 className="text-sm font-bold text-white mb-4">Xabar Tarqatish Tizimi (Broadcast)</h3>
                    
                    {isBroadcasting ? (
                      <div className="space-y-4 py-6 text-center">
                        <div className="w-12 h-12 rounded-full border-4 border-rose-600 border-t-transparent animate-spin mx-auto"></div>
                        <div>
                          <p className="text-sm font-bold text-white">Xabar yuborilmoqda...</p>
                          <p className="text-xs text-zinc-400 mt-1">
                            Navbatdagi yuborish qadami bajarilmoqda: {broadcastProgress.sent} / {broadcastProgress.total} foydalanuvchi ({Math.round((broadcastProgress.sent/broadcastProgress.total)*100)}%)
                          </p>
                        </div>
                        <div className="w-full max-w-sm mx-auto bg-zinc-950 h-2.5 rounded-full overflow-hidden border border-zinc-800">
                          <div
                            className="bg-rose-600 h-full transition-all duration-350"
                            style={{ width: `${(broadcastProgress.sent/broadcastProgress.total)*100}%` }}
                          ></div>
                        </div>
                      </div>
                    ) : (
                      <form onSubmit={sendBroadcastSim} className="space-y-4">
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="text-[10px] text-zinc-400 uppercase font-bold block mb-1">Media Turi</label>
                            <select
                              value={broadcastForm.media_type}
                              onChange={(e) => setBroadcastForm({ ...broadcastForm, media_type: e.target.value as 'none' | 'video' | 'voice' })}
                              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-white"
                            >
                              <option value="none">Faqat Matn</option>
                              <option value="video">Video Fayl</option>
                              <option value="voice">Ovozli xabar (Voice)</option>
                            </select>
                          </div>
                          <div>
                            <label className="text-[10px] text-zinc-400 uppercase font-bold block mb-1">Telegram File ID (Media bo'lsa)</label>
                            <input
                              type="text"
                              disabled={broadcastForm.media_type === 'none'}
                              value={broadcastForm.file_id}
                              onChange={(e) => setBroadcastForm({ ...broadcastForm, file_id: e.target.value })}
                              placeholder="AgADBAADKrgxG_to8Uo_example..."
                              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-white disabled:opacity-50"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="text-[10px] text-zinc-400 uppercase font-bold block mb-1">Xabar Matni</label>
                          <textarea
                            rows={3}
                            required={broadcastForm.media_type === 'none'}
                            value={broadcastForm.text}
                            onChange={(e) => setBroadcastForm({ ...broadcastForm, text: e.target.value })}
                            placeholder="Telegram foydalanuvchilariga yuboriladigan xabar matni..."
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-white"
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="text-[10px] text-zinc-400 uppercase font-bold block mb-1">Tugma Matni (Ixtiyoriy)</label>
                            <input
                              type="text"
                              value={broadcastForm.button_text}
                              onChange={(e) => setBroadcastForm({ ...broadcastForm, button_text: e.target.value })}
                              placeholder="Kinolarni ko'rish 🎬"
                              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-white"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] text-zinc-400 uppercase font-bold block mb-1">Tugma Havolasi (Ixtiyoriy)</label>
                            <input
                              type="text"
                              value={broadcastForm.button_url}
                              onChange={(e) => setBroadcastForm({ ...broadcastForm, button_url: e.target.value })}
                              placeholder="https://t.me/kino_bot/app"
                              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-white"
                            />
                          </div>
                        </div>

                        <div className="flex justify-end pt-2">
                          <button
                            type="submit"
                            className="bg-rose-600 hover:bg-rose-500 text-white font-bold px-6 py-2.5 rounded-xl text-xs flex items-center gap-1 shadow-lg shadow-rose-950/20"
                          >
                            <Send className="w-4 h-4" /> Broadcastni Boshlash (Queue)
                          </button>
                        </div>

                      </form>
                    )}
                  </div>

                  {/* Broadcast history list */}
                  <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-850">
                    <h3 className="text-sm font-bold text-white mb-4">Broadcast Tarixi</h3>
                    <div className="space-y-3">
                      {broadcasts.map(b => (
                        <div key={b.id} className="bg-zinc-950 p-4 rounded-xl border border-zinc-850 space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] text-rose-400 font-mono">BROADCAST #{b.id}</span>
                            <span className="text-[10px] bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded font-bold uppercase">Yuborildi</span>
                          </div>
                          <p className="text-xs text-white font-medium line-clamp-2">{b.text || '(Faqat media)'}</p>
                          <div className="flex justify-between items-center text-[10px] text-zinc-500 pt-2 border-t border-zinc-900">
                            <span>Sana: {b.created_at}</span>
                            <span>Media: {b.media_type} • Yuborildi: {b.sent_users} / {b.total_users} ta foydalanuvchi</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              )}

              {/* --- SUB-TAB: EDIT SETTINGS --- */}
              {adminActiveSubTab === 'settings' && (
                <div className="space-y-6">
                  
                  {/* Card configuration */}
                  <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-850">
                    <h3 className="text-sm font-bold text-white mb-4">To'lov Karta Sozlamalari</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] text-zinc-400 uppercase font-bold block mb-1">Plastik Karta Raqami</label>
                        <input
                          type="text"
                          value={settings.card_number}
                          onChange={(e) => setSettings({ ...settings, card_number: e.target.value })}
                          placeholder="8600 1204 9084 1121"
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-zinc-400 uppercase font-bold block mb-1">Karta Egasi Sarlavhasi</label>
                        <input
                          type="text"
                          value={settings.card_owner}
                          onChange={(e) => setSettings({ ...settings, card_owner: e.target.value })}
                          placeholder="Kinobek Kinoev"
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-white"
                        />
                      </div>
                    </div>
                    <div className="mt-4 flex justify-end">
                      <button
                        onClick={async () => {
                          showToast("⏳ Saqlanmoqda...");
                          const res = await callBackendApi('save_settings', {
                            card_number: settings.card_number,
                            card_owner: settings.card_owner,
                            plans: settings.plans
                          });
                          if (res.ok) {
                            showToast("✅ Karta sozlamalari muvaffaqiyatli saqlandi!");
                            await refreshData();
                          } else {
                            showToast(`❌ Xatolik: ${res.error || "Ulanib bo'lmadi"}`);
                          }
                        }}
                        className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all"
                      >
                        Sozlamalarni Saqlash
                      </button>
                    </div>
                  </div>

                  {/* Plan management */}
                  <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-850">
                    <h3 className="text-sm font-bold text-white mb-4">VIP Tarif Rejalari</h3>
                    <div className="space-y-3">
                      {settings.plans.map(p => (
                        <div key={p.id} className="bg-zinc-950 p-4 rounded-xl border border-zinc-850 flex justify-between items-center">
                          <div>
                            <p className="text-xs font-bold text-white">{p.label}</p>
                            <span className="text-[10px] text-zinc-500">{p.days} kunlik ruxsat • {p.price}</span>
                          </div>
                          <button
                            onClick={async () => {
                              const updatedPlans = settings.plans.filter(plan => plan.id !== p.id);
                              setSettings({
                                ...settings,
                                plans: updatedPlans
                              });
                              showToast("⏳ O'chirilmoqda...");
                              const res = await callBackendApi('save_settings', {
                                card_number: settings.card_number,
                                card_owner: settings.card_owner,
                                plans: updatedPlans
                              });
                              if (res.ok) {
                                showToast(`🗑️ Tarif o'chirildi: ${p.label}`);
                                await refreshData();
                              } else {
                                showToast(`❌ Xatolik: ${res.error || "Ulanib bo'lmadi"}`);
                              }
                            }}
                            className="bg-zinc-900 hover:bg-rose-950 border border-zinc-850 hover:border-rose-900 text-zinc-400 hover:text-rose-400 p-2 rounded-lg transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}

                      {/* Add plan inline form */}
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          if (!newPlanForm.label || !newPlanForm.price) return;
                          const createdPlan: PaymentPlan = {
                            id: 'plan_gen_' + Date.now(),
                            label: newPlanForm.label,
                            days: newPlanForm.days,
                            price: newPlanForm.price
                          };
                          const updatedPlans = [...settings.plans, createdPlan];
                          setSettings({
                            ...settings,
                            plans: updatedPlans
                          });
                          showToast("⏳ Tarif qo'shilmoqda...");
                          const res = await callBackendApi('save_settings', {
                            card_number: settings.card_number,
                            card_owner: settings.card_owner,
                            plans: updatedPlans
                          });
                          if (res.ok) {
                            showToast(`✅ Yangi tarif qo'shildi: ${newPlanForm.label}`);
                            setNewPlanForm({ label: '', days: 30, price: '' });
                            await refreshData();
                          } else {
                            showToast(`❌ Xatolik: ${res.error || "Ulanib bo'lmadi"}`);
                          }
                        }}
                        className="bg-zinc-950 p-4 rounded-xl border border-zinc-850 grid grid-cols-1 sm:grid-cols-4 gap-3 pt-4 border-t-2 border-dashed"
                      >
                        <div className="sm:col-span-2">
                          <label className="text-[9px] text-zinc-500 uppercase font-bold block mb-1">Tarif Nomi</label>
                          <input
                            type="text"
                            required
                            value={newPlanForm.label}
                            onChange={(e) => setNewPlanForm({ ...newPlanForm, label: e.target.value })}
                            placeholder="6 Oy (Yarim Yillik)"
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] text-zinc-500 uppercase font-bold block mb-1">Muddati (Kun)</label>
                          <input
                            type="number"
                            required
                            value={newPlanForm.days}
                            onChange={(e) => setNewPlanForm({ ...newPlanForm, days: parseInt(e.target.value, 10) })}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-xs text-white font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] text-zinc-500 uppercase font-bold block mb-1">Narxi (Matnda)</label>
                          <input
                            type="text"
                            required
                            value={newPlanForm.price}
                            onChange={(e) => setNewPlanForm({ ...newPlanForm, price: e.target.value })}
                            placeholder="60,000 UZS"
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-xs text-white"
                          />
                        </div>
                        <div className="sm:col-span-4 flex justify-end">
                          <button
                            type="submit"
                            className="bg-zinc-900 hover:bg-rose-600 border border-zinc-800 hover:border-rose-500 text-zinc-300 hover:text-white font-bold px-4 py-2 rounded-lg text-xs transition-colors"
                          >
                            + Yangi Tarif Rejasi
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>

                </div>
              )}

            </div>

          </div>
        )}

        {/* --- 3. PHP SOURCE CODE EXPORTER --- */}
        {activeTab === 'php_source' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Guide column */}
            <div className="lg:col-span-4 bg-zinc-900 p-5 rounded-2xl border border-zinc-800 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Radio className="w-5 h-5 text-emerald-400" />
                Backend O'rnatish Qo'llanmasi
              </h3>
              
              <div className="space-y-4 text-xs text-zinc-400 leading-relaxed">
                <p>
                  Ushbu birlashtirilgan <code className="text-emerald-400 font-mono">kino.php</code> API backend fayli sizga bitta so'rov nuqtasi orqali foydalanuvchi mini ilovasi va admin amallarini boshqarish imkonini beradi.
                </p>

                <div className="space-y-2">
                  <p className="font-bold text-zinc-300">Talab qilinadigan bog'liqliklar:</p>
                  <ul className="list-disc list-inside space-y-1 bg-zinc-950 p-3 rounded-xl border border-zinc-850 font-mono text-[11px] text-zinc-500">
                    <li>movies.json</li>
                    <li>users.json</li>
                    <li>channels.json</li>
                  </ul>
                </div>

                <div className="space-y-2">
                  <p className="font-bold text-zinc-300">Foydalanish:</p>
                  <p>
                    Mini App (webapp) orqali so'rovlarni <code className="text-emerald-400">kino.php</code> manziliga yo'naltiring. Admin panel ham barcha amallarni shu endpointga <code className="text-zinc-300 font-mono font-bold">action</code> parametri bilan yuborishi mumkin.
                  </p>
                </div>

                <div className="bg-amber-500/10 border border-amber-500/20 p-3.5 rounded-xl text-amber-300">
                  <p className="font-semibold flex items-center gap-1.5"><AlertTriangle className="w-4 h-4 flex-shrink-0" /> Xavfsizlik:</p>
                  <p className="mt-1 text-[11px]">
                    Admin amallarining har biri <code className="text-amber-400">admin_password === 'begzod2026'</code> tekshiruvi ostida turadi. Hech kim soxta parol bilan so'rov yubora olmaydi.
                  </p>
                </div>
              </div>
            </div>

            {/* Source Display Column */}
            <div className="lg:col-span-8 bg-zinc-900 rounded-2xl border border-zinc-800 shadow-xl overflow-hidden flex flex-col">
              
              {/* Header */}
              <div className="bg-zinc-950 border-b border-zinc-850 px-5 py-3.5 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded-full bg-emerald-500"></div>
                  <span className="text-xs font-mono font-semibold text-emerald-400">/kino.php</span>
                </div>
                
                <button
                  onClick={copyToClipboard}
                  className={`flex items-center gap-1.5 text-xs px-4 py-2 rounded-xl font-bold transition-all ${
                    copied
                      ? 'bg-emerald-600 text-white'
                      : 'bg-zinc-900 text-zinc-300 hover:text-white hover:bg-zinc-850 border border-zinc-800'
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" /> Nusxalandi!
                    </>
                  ) : (
                    <>
                      <Clipboard className="w-4 h-4" /> Koddan nusxa olish
                    </>
                  )}
                </button>
              </div>

              {/* Code scroll area */}
              <div className="p-4 bg-zinc-950 overflow-auto max-h-[550px] font-mono text-xs">
                <pre id="php-code-block" className="text-zinc-300 text-left whitespace-pre">
                  {phpCode}
                </pre>
              </div>

            </div>

          </div>
        )}

      </main>

      {/* Beautiful humble footer */}
      <footer id="app-footer" className="bg-zinc-900 border-t border-zinc-850 py-6 px-6 text-center text-xs text-zinc-500 mt-12 flex flex-col md:flex-row justify-between items-center gap-4">
        <p>© 2026 Cinema Bot Manager Uzbek Edition. Barcha huquqlar himoyalangan.</p>
        <div className="flex gap-4">
          <span className="hover:text-zinc-300 font-mono text-[11px]">ADMIN_ID: Tasdiqlangan</span>
          <span>•</span>
          <span className="hover:text-zinc-300 font-mono text-[11px]">kino.php: Tayyor</span>
        </div>
      </footer>

    </div>
  );
}
