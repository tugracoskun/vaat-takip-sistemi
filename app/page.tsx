'use client';
import { useEffect, useState, useMemo, useRef } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  ChevronRight,
  MapPin,
  X,
  ExternalLink,
  Filter,
  MessageSquare,
  Send,
  BarChart3,
  CalendarDays,
  FileText,
  Search,
  Users,
  Building2,
  LayoutList,
  PieChart as PieChartIcon,
  User,
  Instagram,
  Twitter,
  Facebook,
  Linkedin,
  Globe,
  LogIn,
  Trophy,
  Plus,
  Award,
  Link as LinkIcon,
  Upload,
  File as FileIcon,
  Image as ImageIcon,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

// ⚠️ BURALARI KENDİ SUPABASE AYARLARINLA DOLDURMAYI UNUTMA!
const SUPABASE_URL = 'https://sxeaognhhjssrsmblikl.supabase.co';
const SUPABASE_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN4ZWFvZ25oaGpzc3JzbWJsaWtsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM0MzY1MjYsImV4cCI6MjA3OTAxMjUyNn0.6bAcvYR-m1cEWzSwxMzbhLYYsm_v4CJ98WDQhQEImfg';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const METROPOLITANS = [
  'İstanbul',
  'Ankara',
  'İzmir',
  'Adana',
  'Antalya',
  'Aydın',
  'Balıkesir',
  'Bursa',
  'Denizli',
  'Diyarbakır',
  'Erzurum',
  'Eskişehir',
  'Gaziantep',
  'Hatay',
  'Kahramanmaraş',
  'Kayseri',
  'Kocaeli',
  'Konya',
  'Malatya',
  'Manisa',
  'Mardin',
  'Mersin',
  'Muğla',
  'Ordu',
  'Sakarya',
  'Samsun',
  'Şanlıurfa',
  'Tekirdağ',
  'Trabzon',
  'Van',
];

const PARTY_LOGOS: any = {
  CHP: 'https://images.seeklogo.com/logo-png/52/2/cumhuriyet-halk-partisi-chp-yeni-2024-logo-png_seeklogo-520939.png',
  AKP: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/09/Adalet_ve_Kalk%C4%B1nma_Partisi_logo.svg/1200px-Adalet_ve_Kalk%C4%B1nma_Partisi_logo.svg.png',
  'İYİ PARTİ':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ee/%C4%B0yi_Parti_Logo.svg/1200px-%C4%B0yi_Parti_Logo.svg.png',
  MHP: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/33/Milliyet%C3%A7i_Hareket_Partisi_Logo.svg/1200px-Milliyet%C3%A7i_Hareket_Partisi_Logo.svg.png',
  DEM: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/Halklar%C4%B1n_E%C5%9Fitlik_ve_Demokrasi_Partisi_logo.svg/1200px-Halklar%C4%B1n_E%C5%9Fitlik_ve_Demokrasi_Partisi_logo.svg.png',
  YRP: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/Yeniden_Refah_Partisi_Logo.png/1200px-Yeniden_Refah_Partisi_Logo.png',
};

export default function Home() {
  // --- DATA STATES ---
  const [promises, setPromises] = useState<any[]>([]);
  const [regions, setRegions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // --- USER & AUTH STATES ---
  const [user, setUser] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [authNickname, setAuthNickname] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // --- UI STATES ---
  const [activeTab, setActiveTab] = useState('promises');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // KATKI STATES (GÜNCELLENDİ)
  const [showContributeModal, setShowContributeModal] = useState(false);
  const [contributionText, setContributionText] = useState('');
  const [contributionLink, setContributionLink] = useState(''); // Yeni: Link
  const [contributionFile, setContributionFile] = useState<File | null>(null); // Yeni: Dosya

  const [selectedPromise, setSelectedPromise] = useState<any>(null);
  const [selectedMayor, setSelectedMayor] = useState<any>(null);

  const [selectedRegion, setSelectedRegion] = useState('Tümü');
  const [selectedParty, setSelectedParty] = useState('Tümü');
  const [sortType, setSortType] = useState('hierarchy');

  const [notes, setNotes] = useState<any[]>([]);
  const [newNote, setNewNote] = useState('');
  const [noteLoading, setNoteLoading] = useState(false);

  // --- INITIAL DATA FETCH ---
  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const { data: promisesData } = await supabase
        .from('promises')
        .select(
          `*, mayors (id, full_name, party_name, image_url, title, biography, regions (name, type))`
        );
      const { data: regionsData } = await supabase.from('regions').select('*');
      const { data: leaderboardData } = await supabase
        .from('profiles')
        .select('*')
        .order('points', { ascending: false })
        .limit(5);

      setPromises(promisesData || []);
      setRegions(regionsData || []);
      setLeaderboard(leaderboardData || []);
      setLoading(false);
    }

    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        setUser(user);
        fetchUserProfile(user.id);
      }
    });

    fetchData();

    const handleClickOutside = (event: any) => {
      if (searchRef.current && !searchRef.current.contains(event.target))
        setShowSuggestions(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  async function fetchUserProfile(userId: string) {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    setUserProfile(data);
  }

  // --- AUTH ACTIONS ---
  const handleAuth = async () => {
    setAuthError('');
    const fakeEmail = `${authNickname
      .replace(/\s+/g, '')
      .toLowerCase()}@vaattakip.local`;

    if (isLoginMode) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: fakeEmail,
        password: authPassword,
      });
      if (error) setAuthError('Giriş başarısız. Bilgileri kontrol et.');
      else {
        setUser(data.user);
        fetchUserProfile(data.user.id);
        setShowAuthModal(false);
      }
    } else {
      const { data, error } = await supabase.auth.signUp({
        email: fakeEmail,
        password: authPassword,
        options: { data: { nickname: authNickname } },
      });
      if (error) setAuthError(error.message);
      else {
        setUser(data.user);
        fetchUserProfile(data.user!.id);
        setShowAuthModal(false);
        alert('Kayıt başarılı! Hoş geldin.');
      }
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setUserProfile(null);
  };

  // --- CONTRIBUTION ACTION (GÜNCELLENDİ) ---
  const handleContribute = async () => {
    if (!contributionText.trim()) return;
    if (!user) {
      alert('Katkıda bulunmak için giriş yapmalısın!');
      setShowAuthModal(true);
      return;
    }

    // 1. Detay Metni Hazırla (Dosya adı varsa ekle)
    let finalDetails = contributionText;
    if (contributionFile) {
      finalDetails += `\n\n[EKLENEN DOSYA: ${contributionFile.name}]`;
    }

    // 2. Veritabanına Ekle
    await supabase.from('contributions').insert([
      {
        user_id: user.id,
        type: 'general',
        details: finalDetails,
        evidence_url: contributionLink, // Linki de kaydet
      },
    ]);

    // 3. Puan Ekle (+7 Puan)
    const newScore = (userProfile?.points || 0) + 7;
    await supabase
      .from('profiles')
      .update({ points: newScore })
      .eq('id', user.id);

    // 4. UI Güncelle
    setUserProfile({ ...userProfile, points: newScore });
    setContributionText('');
    setContributionLink('');
    setContributionFile(null);
    setShowContributeModal(false);
    alert('Teşekkürler! Katkın incelenmek üzere alındı. +7 Puan kazandın! 🎉');
  };

  // --- FILE HANDLER ---
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setContributionFile(e.target.files[0]);
    }
  };

  // --- NOTES ---
  useEffect(() => {
    if (selectedPromise) fetchNotes(selectedPromise.id);
    else setNotes([]);
  }, [selectedPromise]);

  async function fetchNotes(promiseId: number) {
    const { data } = await supabase
      .from('community_notes')
      .select('*')
      .eq('promise_id', promiseId)
      .order('id', { ascending: false });
    setNotes(data || []);
  }

  async function handleSendNote() {
    if (!newNote.trim()) return;
    if (!user) {
      setShowAuthModal(true);
      return;
    }

    setNoteLoading(true);
    const { error } = await supabase
      .from('community_notes')
      .insert([{ content: newNote, promise_id: selectedPromise.id }]);
    if (!error) {
      setNewNote('');
      fetchNotes(selectedPromise.id);
    } else {
      alert('Hata oluştu!');
    }
    setNoteLoading(false);
  }

  // --- CALCULATIONS ---
  const mayorStats = useMemo(() => {
    const stats: any = {};
    promises.forEach((p) => {
      const mid = p.mayors?.id;
      if (!mid) return;
      if (!stats[mid])
        stats[mid] = { total: 0, completed: 0, failed: 0, pending: 0 };
      stats[mid].total += 1;
      if (p.status === 'completed') stats[mid].completed += 1;
      else if (p.status === 'failed') stats[mid].failed += 1;
      else stats[mid].pending += 1;
    });
    return stats;
  }, [promises]);

  const partyStats = useMemo(() => {
    const stats: any = {};
    promises.forEach((p) => {
      const party = p.mayors?.party_name;
      if (!party) return;
      if (!stats[party])
        stats[party] = { total: 0, completed: 0, failed: 0, pending: 0 };
      stats[party].total += 1;
      if (p.status === 'completed') stats[party].completed += 1;
      else if (p.status === 'failed') stats[party].failed += 1;
      else stats[party].pending += 1;
    });
    return stats;
  }, [promises]);

  const searchSuggestions = useMemo(() => {
    if (searchQuery.length < 1) return [];
    const lowerQ = searchQuery.toLowerCase();
    const results: any[] = [];
    const seen = new Set();
    promises.forEach((p) => {
      if (
        p.mayors?.full_name.toLowerCase().includes(lowerQ) &&
        !seen.has('m-' + p.mayors.id)
      ) {
        results.push({
          type: 'mayor',
          label: p.mayors.full_name,
          sub: p.mayors.party_name,
          data: p.mayors,
        });
        seen.add('m-' + p.mayors.id);
      }
      if (
        p.mayors?.party_name.toLowerCase().includes(lowerQ) &&
        !seen.has('p-' + p.mayors.party_name)
      ) {
        results.push({
          type: 'party',
          label: p.mayors.party_name,
          sub: 'Siyasi Parti',
          data: p.mayors.party_name,
        });
        seen.add('p-' + p.mayors.party_name);
      }
    });
    return results.slice(0, 5);
  }, [searchQuery, promises]);

  const processedData = useMemo(() => {
    let data = promises.filter((p) => {
      const searchLower = searchQuery.toLowerCase();
      return (
        p.title.toLowerCase().includes(searchLower) ||
        p.mayors?.full_name.toLowerCase().includes(searchLower) ||
        p.mayors?.party_name.toLowerCase().includes(searchLower) ||
        p.mayors?.regions?.name.toLowerCase().includes(searchLower)
      );
    });
    data = data.filter((p) => {
      const regionMatch =
        selectedRegion === 'Tümü' || p.mayors?.regions?.name === selectedRegion;
      const partyMatch =
        selectedParty === 'Tümü' || p.mayors?.party_name === selectedParty;
      return regionMatch && partyMatch;
    });
    data.sort((a, b) => {
      if (sortType === 'hierarchy') {
        const getScore = (m: any) => {
          if (m.regions?.type === 'district') return 1;
          if (METROPOLITANS.includes(m.regions?.name)) return 3;
          return 2;
        };
        return getScore(b.mayors) - getScore(a.mayors);
      }
      if (sortType === 'count')
        return (
          (mayorStats[b.mayors.id]?.total || 0) -
          (mayorStats[a.mayors.id]?.total || 0)
        );
      if (sortType === 'rate') {
        const rateA =
          mayorStats[a.mayors.id]?.completed / mayorStats[a.mayors.id]?.total ||
          0;
        const rateB =
          mayorStats[b.mayors.id]?.completed / mayorStats[b.mayors.id]?.total ||
          0;
        return rateB - rateA;
      }
      return 0;
    });
    return data;
  }, [
    promises,
    searchQuery,
    selectedRegion,
    selectedParty,
    sortType,
    mayorStats,
  ]);

  const chartData = useMemo(() => {
    const stats: any = {};
    processedData.forEach((p) => {
      const party = p.mayors?.party_name || 'Bilinmiyor';
      if (!stats[party])
        stats[party] = { name: party, Yapıldı: 0, Beklemede: 0, Yapılmadı: 0 };
      if (p.status === 'completed') stats[party].Yapıldı += 1;
      else if (p.status === 'failed') stats[party].Yapılmadı += 1;
      else stats[party].Beklemede += 1;
    });
    return Object.values(stats);
  }, [processedData]);

  const uniqueMayors = useMemo(() => {
    const map = new Map();
    const sourceData = searchQuery ? processedData : promises;
    sourceData.forEach((p) => {
      if (!map.has(p.mayors.id))
        map.set(p.mayors.id, { ...p.mayors, stats: mayorStats[p.mayors.id] });
    });
    return Array.from(map.values());
  }, [promises, processedData, searchQuery, mayorStats]);

  const uniqueParties = Array.from(
    new Set(promises.map((p) => p.mayors?.party_name).filter(Boolean))
  );

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('tr-TR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const handleSuggestionClick = (item: any) => {
    if (item.type === 'mayor') {
      setSelectedMayor({ ...item.data, stats: mayorStats[item.data.id] });
      setSearchQuery('');
      setShowSuggestions(false);
    } else if (item.type === 'party') {
      setSelectedParty(item.data);
      setActiveTab('mayors');
      setSearchQuery('');
      setShowSuggestions(false);
    }
  };

  const handlePartyClick = (partyName: string) => {
    setSelectedParty(partyName);
    setActiveTab('mayors');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-slate-900 font-sans flex flex-col">
      {/* --- NAVBAR --- */}
      <nav className="max-w-5xl mx-auto w-full px-4 pt-4 flex justify-end items-center">
        {user ? (
          <div className="flex items-center gap-4">
            <div className="bg-cyan-50 px-4 py-2 rounded-full border border-cyan-100 flex items-center gap-2 shadow-sm">
              <span className="font-bold text-slate-700">
                {userProfile?.nickname}
              </span>
              <span className="text-xs bg-cyan-500 text-white px-2 py-0.5 rounded-full font-bold">
                {userProfile?.points || 0} Puan
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="text-sm text-slate-400 hover:text-red-500 underline"
            >
              Çıkış
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowAuthModal(true)}
            className="flex items-center gap-2 bg-[#011D26] text-white px-5 py-2.5 rounded-full font-medium hover:bg-[#022b38] transition-all shadow-lg shadow-slate-200"
          >
            <LogIn size={18} /> Giriş Yap / Kayıt Ol
          </button>
        )}
      </nav>

      <main className="flex-grow p-4 md:p-8">
        <div className="max-w-5xl mx-auto">
          {/* HEADER */}
          <div className="mb-8 relative" ref={searchRef}>
            <h1 className="text-4xl font-extrabold text-center text-slate-900 tracking-tight mb-6">
              Verilen Sözler Tutuldu Mu?
            </h1>
            <div className="relative max-w-2xl mx-auto z-50">
              <input
                type="text"
                placeholder="Başkan, Vaat, Parti veya Şehir Ara..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white border border-slate-200 text-slate-900 shadow-lg focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none text-lg transition-all placeholder:text-slate-400"
              />
              <Search
                className="absolute left-4 top-4 text-slate-400"
                size={24}
              />

              {showSuggestions && searchSuggestions.length > 0 && (
                <div className="absolute top-full mt-2 left-0 right-0 bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-100 z-50">
                  {searchSuggestions.map((item, idx) => (
                    <div
                      key={idx}
                      onClick={() => handleSuggestionClick(item)}
                      className="p-4 hover:bg-blue-50 cursor-pointer border-b border-slate-50 last:border-none flex items-center gap-3 transition-colors"
                    >
                      <div className="bg-slate-100 p-2 rounded-full text-slate-600">
                        {item.type === 'mayor' ? (
                          <User size={18} />
                        ) : (
                          <Building2 size={18} />
                        )}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900">
                          {item.label}
                        </div>
                        <div className="text-xs text-slate-500">{item.sub}</div>
                      </div>
                      <ChevronRight
                        size={16}
                        className="ml-auto text-slate-300"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* TABS */}
          <div className="flex justify-center gap-2 mb-8 border-b border-slate-200 pb-2 overflow-x-auto">
            <TabButton
              active={activeTab === 'promises'}
              onClick={() => setActiveTab('promises')}
              icon={<LayoutList size={18} />}
              label="Vaatler"
            />
            <TabButton
              active={activeTab === 'mayors'}
              onClick={() => setActiveTab('mayors')}
              icon={<Users size={18} />}
              label="Başkanlar"
            />
            <TabButton
              active={activeTab === 'parties'}
              onClick={() => setActiveTab('parties')}
              icon={<Building2 size={18} />}
              label="Partiler"
            />
          </div>

          {/* --- 1. VAATLER --- */}
          {activeTab === 'promises' && (
            <>
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 mb-8">
                <div className="flex flex-col sm:flex-row justify-center gap-4">
                  <select
                    value={selectedRegion}
                    onChange={(e) => setSelectedRegion(e.target.value)}
                    className="bg-white border border-slate-200 text-slate-700 py-2 px-4 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Tümü">Tüm Türkiye</option>
                    {regions
                      .filter((r) => r.type === 'city')
                      .map((r) => (
                        <option key={r.id} value={r.name}>
                          {r.name}
                        </option>
                      ))}
                  </select>
                  <select
                    value={selectedParty}
                    onChange={(e) => setSelectedParty(e.target.value)}
                    className="bg-white border border-slate-200 text-slate-700 py-2 px-4 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Tümü">Tüm Partiler</option>
                    {uniqueParties.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                  <select
                    value={sortType}
                    onChange={(e) => setSortType(e.target.value)}
                    className="bg-white border border-slate-200 text-slate-700 py-2 px-4 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="hierarchy">Önem Derecesine Göre</option>
                    <option value="count">Vaat Sayısına Göre</option>
                    <option value="rate">Tamamlanma Oranına Göre (%)</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-6 mb-10">
                {processedData.map((promise) => (
                  <div
                    key={promise.id}
                    className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 hover:shadow-lg transition-all group"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex gap-4 items-center">
                        <div
                          className="h-14 w-14 rounded-full bg-slate-100 overflow-hidden flex-shrink-0 border-2 border-white shadow-sm cursor-pointer hover:scale-105 transition-transform"
                          onClick={() =>
                            setSelectedMayor({
                              ...promise.mayors,
                              stats: mayorStats[promise.mayors.id],
                            })
                          }
                        >
                          {promise.mayors.image_url ? (
                            <img
                              src={promise.mayors.image_url}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="flex items-center justify-center h-full text-2xl text-slate-400">
                              👤
                            </span>
                          )}
                        </div>
                        <div>
                          <h3
                            className="font-bold text-slate-900 text-lg cursor-pointer hover:text-blue-600 transition-colors"
                            onClick={() =>
                              setSelectedMayor({
                                ...promise.mayors,
                                stats: mayorStats[promise.mayors.id],
                              })
                            }
                          >
                            {promise.mayors.full_name}
                          </h3>
                          <div className="text-sm text-blue-600 font-medium">
                            {promise.mayors.title || 'Belediye Başkanı'}
                          </div>
                          <div className="text-xs text-slate-500 flex gap-2 mt-1 items-center">
                            <span className="bg-slate-100 px-2 py-0.5 rounded font-bold text-slate-600">
                              {promise.mayors.party_name}
                            </span>
                            <span className="flex items-center gap-1">
                              <MapPin size={10} /> {promise.mayors.regions.name}
                            </span>
                          </div>
                        </div>
                      </div>
                      <StatusBadge status={promise.status} />
                    </div>
                    <h2 className="text-xl font-semibold text-slate-800 mb-2 group-hover:text-blue-600 transition-colors">
                      {promise.title}
                    </h2>
                    <p className="text-slate-600 mb-4 line-clamp-2 text-sm leading-relaxed">
                      {promise.description || 'Detaylı açıklama yok.'}
                    </p>
                    <button
                      onClick={() => setSelectedPromise(promise)}
                      className="text-blue-600 text-sm font-medium hover:text-blue-800 flex items-center gap-1"
                    >
                      Detaylar ve Notlar <ChevronRight size={16} />
                    </button>
                  </div>
                ))}
              </div>

              {processedData.length > 0 && (
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 mb-8 h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={chartData}
                      margin={{ top: 5, right: 30, left: 0, bottom: 5 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#f1f5f9"
                      />
                      <XAxis
                        dataKey="name"
                        tick={{ fill: '#64748b' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fill: '#64748b' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '12px',
                          border: 'none',
                          boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                        }}
                        cursor={{ fill: '#f8fafc' }}
                      />
                      <Legend />
                      <Bar
                        dataKey="Yapıldı"
                        stackId="a"
                        fill="#10b981"
                        radius={[0, 0, 4, 4]}
                        barSize={50}
                      />
                      <Bar
                        dataKey="Beklemede"
                        stackId="a"
                        fill="#3b82f6"
                        barSize={50}
                      />
                      <Bar
                        dataKey="Yapılmadı"
                        stackId="a"
                        fill="#ef4444"
                        radius={[4, 4, 0, 0]}
                        barSize={50}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </>
          )}

          {/* --- 2. BAŞKANLAR --- */}
          {activeTab === 'mayors' && (
            <>
              {selectedParty !== 'Tümü' && (
                <div className="text-center mb-6 text-slate-500 text-sm">
                  <span className="font-bold text-slate-900">
                    {selectedParty}
                  </span>{' '}
                  partisinin başkanları listeleniyor.{' '}
                  <button
                    onClick={() => setSelectedParty('Tümü')}
                    className="text-blue-600 underline ml-2"
                  >
                    Temizle
                  </button>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {uniqueMayors
                  .filter(
                    (m: any) =>
                      selectedParty === 'Tümü' || m.party_name === selectedParty
                  )
                  .map((mayor: any) => (
                    <div
                      key={mayor.id}
                      onClick={() => setSelectedMayor(mayor)}
                      className="bg-white rounded-2xl p-6 border border-slate-200 text-center hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer group"
                    >
                      <div className="relative mx-auto h-24 w-24 mb-4">
                        <div className="h-24 w-24 rounded-full bg-slate-100 overflow-hidden border-4 border-white shadow-sm group-hover:border-blue-100 transition-colors">
                          {mayor.image_url ? (
                            <img
                              src={mayor.image_url}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="flex items-center justify-center h-full text-4xl text-slate-300">
                              👤
                            </span>
                          )}
                        </div>
                        {PARTY_LOGOS[mayor.party_name] && (
                          <img
                            src={PARTY_LOGOS[mayor.party_name]}
                            className="absolute -bottom-2 -right-2 w-10 h-10 rounded-full border-2 border-white bg-white p-0.5"
                          />
                        )}
                      </div>
                      <h3 className="font-bold text-lg text-slate-900 group-hover:text-blue-600 transition-colors">
                        {mayor.full_name}
                      </h3>
                      <p className="text-blue-600 text-sm font-medium mb-2">
                        {mayor.title || 'Belediye Başkanı'}
                      </p>
                      <div className="inline-flex items-center gap-2 bg-slate-100 px-3 py-1 rounded-full text-xs text-slate-600 font-bold">
                        <MapPin size={10} /> {mayor.regions.name}
                      </div>
                      <div className="mt-4 flex justify-center gap-4 text-xs font-bold border-t pt-4 border-slate-100">
                        <div className="text-green-600">
                          {mayor.stats?.completed || 0}{' '}
                          <span className="block font-normal text-slate-400">
                            Yapıldı
                          </span>
                        </div>
                        <div className="text-blue-600">
                          {mayor.stats?.pending || 0}{' '}
                          <span className="block font-normal text-slate-400">
                            Devam
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </>
          )}

          {/* --- 3. PARTİLER --- */}
          {activeTab === 'parties' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {uniqueParties.map((party: any) => {
                const stats = partyStats[party] || {
                  completed: 0,
                  pending: 0,
                  failed: 0,
                  total: 0,
                };
                return (
                  <div
                    key={party}
                    onClick={() => handlePartyClick(party)}
                    className="bg-white rounded-2xl p-6 border border-slate-200 hover:border-blue-500 hover:shadow-lg cursor-pointer transition-all group flex flex-col items-center relative overflow-hidden"
                  >
                    <div className="h-20 w-20 mb-4 flex items-center justify-center z-10 bg-slate-50 rounded-full p-2">
                      {PARTY_LOGOS[party] ? (
                        <img
                          src={PARTY_LOGOS[party]}
                          alt={party}
                          className="max-h-full max-w-full drop-shadow-sm"
                        />
                      ) : (
                        <div className="h-16 w-16 bg-slate-200 rounded-full flex items-center justify-center font-bold text-slate-400">
                          LOG
                        </div>
                      )}
                    </div>
                    <h3 className="font-black text-2xl text-slate-800 group-hover:text-blue-600 z-10 transition-colors">
                      {party}
                    </h3>

                    <div className="mt-6 w-full grid grid-cols-3 gap-2 text-center text-xs z-10">
                      <div className="bg-green-50 p-2 rounded-lg border border-green-100">
                        <div className="font-black text-green-600 text-lg">
                          {stats.completed}
                        </div>
                        <div className="text-green-700 font-medium">
                          Yapıldı
                        </div>
                      </div>
                      <div className="bg-blue-50 p-2 rounded-lg border border-blue-100">
                        <div className="font-black text-blue-600 text-lg">
                          {stats.pending}
                        </div>
                        <div className="text-blue-700 font-medium">Devam</div>
                      </div>
                      <div className="bg-red-50 p-2 rounded-lg border border-red-100">
                        <div className="font-black text-red-600 text-lg">
                          {stats.failed}
                        </div>
                        <div className="text-red-700 font-medium">İptal</div>
                      </div>
                    </div>
                    <button className="text-xs font-medium mt-4 bg-slate-100 text-slate-600 px-4 py-2 rounded-lg group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors z-10 w-full border border-slate-200">
                      Başkanları Gör ({stats.total} Vaat)
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* FOOTER */}
      <footer className="relative bg-[#011D26] text-white pt-16 pb-10 mt-auto">
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.5)]"></div>
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
            {/* Sol: Logo */}
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight mb-4 text-white">
                Vaat<span className="text-cyan-400">Takip</span>
              </h2>
              <p className="text-slate-400 text-sm leading-relaxed mb-6">
                Türkiye'nin şeffaf belediyecilik platformu. Belediye
                başkanlarının vaatlerini takip ediyor, verilerle analiz ediyor
                ve halkın doğru bilgiye ulaşmasını sağlıyoruz.
              </p>
              <div className="flex gap-4">
                <a
                  href="#"
                  className="p-2 bg-slate-800/50 rounded-full hover:bg-cyan-500 hover:text-[#011D26] transition-all"
                >
                  <Twitter size={18} />
                </a>
                <a
                  href="#"
                  className="p-2 bg-slate-800/50 rounded-full hover:bg-cyan-500 hover:text-[#011D26] transition-all"
                >
                  <Instagram size={18} />
                </a>
              </div>
            </div>

            {/* Orta: Leaderboard */}
            <div>
              <h3 className="font-bold text-lg mb-4 text-slate-100 flex items-center gap-2">
                <Trophy size={18} className="text-yellow-400" /> En Çok Katkı
                Verenler
              </h3>
              <ul className="space-y-3">
                {leaderboard.map((profile, idx) => (
                  <li
                    key={idx}
                    className="flex items-center justify-between bg-slate-800/30 p-2 rounded-lg border border-slate-800"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold ${
                          idx === 0
                            ? 'bg-yellow-400 text-yellow-900'
                            : idx === 1
                            ? 'bg-slate-400 text-slate-900'
                            : idx === 2
                            ? 'bg-orange-400 text-orange-900'
                            : 'bg-slate-700 text-slate-400'
                        }`}
                      >
                        {idx + 1}
                      </div>
                      <span className="text-sm font-medium text-slate-200">
                        {profile.nickname}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-cyan-400">
                      {profile.points} P
                    </div>
                  </li>
                ))}
                {leaderboard.length === 0 && (
                  <div className="text-xs text-slate-500">Henüz veri yok.</div>
                )}
              </ul>
            </div>

            {/* Sağ: İstatistik */}
            <div>
              <h3 className="font-bold text-lg mb-4 text-slate-100">
                Veri İstatistiği
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <span className="text-slate-400 text-sm">Toplam Vaat</span>
                  <span className="font-bold text-cyan-400">
                    {promises.length}
                  </span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <span className="text-slate-400 text-sm">
                    Takip Edilen Başkan
                  </span>
                  <span className="font-bold text-cyan-400">
                    {uniqueMayors.length}
                  </span>
                </div>
                <button
                  onClick={() => setShowContributeModal(true)}
                  className="w-full mt-4 py-3 bg-cyan-500 text-[#011D26] font-bold rounded-xl hover:bg-cyan-400 transition-colors shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2"
                >
                  <Plus size={18} /> Katkıda Bulun
                </button>
              </div>
            </div>
          </div>
          <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-slate-500">
            <p>&copy; 2024 VaatTakip Sistemi. Tüm hakları saklıdır.</p>
            <div className="flex gap-6 mt-4 md:mt-0">
              <span className="flex items-center gap-1">
                <Globe size={12} /> Türkiye
              </span>
            </div>
          </div>
        </div>
      </footer>

      {/* FLOATING BUTTON: KATKIDA BULUN */}
      <button
        onClick={() => setShowContributeModal(true)}
        className="fixed bottom-8 right-8 bg-cyan-500 hover:bg-cyan-400 text-[#011D26] p-4 rounded-full shadow-2xl shadow-cyan-500/30 transition-all hover:scale-110 z-40 group"
      >
        <Plus size={24} strokeWidth={3} />
        <span className="absolute right-full mr-3 bg-slate-900 text-white px-3 py-1 rounded-lg text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
          +7 Puan Kazan
        </span>
      </button>

      {/* MODAL: GİRİŞ / KAYIT */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 relative">
            <button
              onClick={() => setShowAuthModal(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600"
            >
              <X size={20} />
            </button>
            <h2 className="text-2xl font-bold text-center mb-2 text-slate-800">
              {isLoginMode ? 'Giriş Yap' : 'Kayıt Ol'}
            </h2>
            <p className="text-center text-slate-500 text-sm mb-6">
              Topluluğa katıl, katkıda bulun ve puan kazan!
            </p>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-600 uppercase">
                  Kullanıcı Adı (Nickname)
                </label>
                <input
                  type="text"
                  value={authNickname}
                  onChange={(e) => setAuthNickname(e.target.value)}
                  className="w-full border p-3 rounded-xl mt-1 bg-slate-50 focus:ring-2 focus:ring-cyan-500 outline-none"
                  placeholder="Örn: vaatavcisi"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600 uppercase">
                  Şifre
                </label>
                <input
                  type="password"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full border p-3 rounded-xl mt-1 bg-slate-50 focus:ring-2 focus:ring-cyan-500 outline-none"
                  placeholder="******"
                />
              </div>
              {authError && (
                <div className="text-red-500 text-sm bg-red-50 p-2 rounded-lg">
                  {authError}
                </div>
              )}
              <button
                onClick={handleAuth}
                className="w-full bg-[#011D26] text-white py-3 rounded-xl font-bold hover:bg-slate-800 transition-colors"
              >
                {isLoginMode ? 'Giriş Yap' : 'Kayıt Ol'}
              </button>
              <div className="text-center text-sm text-slate-500 mt-4">
                {isLoginMode ? 'Hesabın yok mu?' : 'Zaten hesabın var mı?'}{' '}
                <button
                  onClick={() => setIsLoginMode(!isLoginMode)}
                  className="text-blue-600 font-bold ml-1 hover:underline"
                >
                  {isLoginMode ? 'Kayıt Ol' : 'Giriş Yap'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: KATKIDA BULUN (GÜNCELLENDİ) */}
      {showContributeModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-8 relative">
            <button
              onClick={() => setShowContributeModal(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600"
            >
              <X size={20} />
            </button>
            <div className="flex flex-col items-center mb-6">
              <div className="w-12 h-12 bg-cyan-100 text-cyan-600 rounded-full flex items-center justify-center mb-3">
                <Award size={24} />
              </div>
              <h2 className="text-2xl font-bold text-center text-slate-800">
                Katkıda Bulun
              </h2>
              <p className="text-center text-slate-500 text-sm">
                Eksik veya yanlış bir bilgi mi gördün? Bize bildir.
              </p>
            </div>

            <div className="space-y-4">
              {/* Metin Alanı */}
              <textarea
                value={contributionText}
                onChange={(e) => setContributionText(e.target.value)}
                className="w-full h-32 border p-3 rounded-xl bg-slate-50 focus:ring-2 focus:ring-cyan-500 outline-none resize-none text-slate-700 placeholder:text-slate-400"
                placeholder="Örn: Ankara'nın şu vaadi eksik... veya Şu bilgi yanlış..."
              />

              {/* Link Alanı */}
              <div className="relative">
                <input
                  type="text"
                  value={contributionLink}
                  onChange={(e) => setContributionLink(e.target.value)}
                  className="w-full border p-3 pl-10 rounded-xl bg-slate-50 focus:ring-2 focus:ring-cyan-500 outline-none text-slate-700"
                  placeholder="Kaynak Linki (URL) - İsteğe bağlı"
                />
                <LinkIcon
                  size={18}
                  className="absolute left-3 top-3.5 text-slate-400"
                />
              </div>

              {/* Dosya Yükleme (Görünüm) */}
              <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center hover:bg-slate-50 transition-colors cursor-pointer relative">
                <input
                  type="file"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  accept=".png,.jpg,.jpeg,.pdf"
                />
                <div className="flex flex-col items-center gap-2 text-slate-500">
                  {contributionFile ? (
                    <>
                      <FileIcon size={32} className="text-cyan-600" />
                      <span className="text-sm font-bold text-slate-700">
                        {contributionFile.name}
                      </span>
                    </>
                  ) : (
                    <>
                      <Upload size={32} className="text-slate-300" />
                      <span className="text-sm font-medium">
                        Görsel veya PDF Yükle
                      </span>
                      <span className="text-xs text-slate-400">
                        PNG, JPG, PDF (Max 5MB)
                      </span>
                    </>
                  )}
                </div>
              </div>

              <button
                onClick={handleContribute}
                className="w-full mt-2 bg-cyan-500 text-[#011D26] py-3 rounded-xl font-bold hover:bg-cyan-400 transition-colors shadow-lg shadow-cyan-500/20"
              >
                Gönder (+7 Puan)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: VAAT DETAYI */}
      {selectedPromise && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto flex flex-col">
            <div className="p-6 border-b border-slate-100 flex justify-between sticky top-0 bg-white z-10">
              <h2 className="text-xl font-bold text-slate-900">
                {selectedPromise.title}
              </h2>
              <button onClick={() => setSelectedPromise(null)}>
                <X size={24} className="text-slate-400 hover:text-slate-600" />
              </button>
            </div>
            <div className="p-6 space-y-6 overflow-y-auto text-slate-700">
              <div className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-100">
                <span className="font-medium text-slate-600">Durum</span>
                <StatusBadge status={selectedPromise.status} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                  <div className="text-xs font-bold text-blue-500 uppercase mb-1">
                    Vaat Tarihi
                  </div>
                  <div className="font-semibold text-blue-900 flex items-center gap-2">
                    <CalendarDays size={18} />{' '}
                    {formatDate(selectedPromise.promise_date)}
                  </div>
                </div>
                {selectedPromise.status === 'completed' && (
                  <div className="bg-green-50 p-4 rounded-xl border border-green-100">
                    <div className="text-xs font-bold text-green-500 uppercase mb-1">
                      Bitiş Tarihi
                    </div>
                    <div className="font-semibold text-green-900 flex items-center gap-2">
                      <CheckCircle2 size={18} />{' '}
                      {formatDate(selectedPromise.completion_date)}
                    </div>
                  </div>
                )}
              </div>
              <div>
                <h3 className="font-bold mb-2 text-slate-900">Detaylar</h3>
                <p className="text-slate-600 bg-slate-50 p-4 rounded-xl border border-slate-100">
                  {selectedPromise.description || 'Detay girilmemiş.'}
                </p>
              </div>
              {selectedPromise.evidence_url && (
                <div>
                  <h3 className="font-bold mb-2 flex items-center gap-2 text-slate-900">
                    <ExternalLink size={18} /> Kaynaklar
                  </h3>
                  <a
                    href={selectedPromise.evidence_url}
                    target="_blank"
                    rel="noreferrer"
                    className="block p-3 border border-slate-200 bg-white rounded-lg text-blue-600 hover:bg-blue-50 truncate transition-colors"
                  >
                    {selectedPromise.evidence_url}
                  </a>
                </div>
              )}
              <div className="pt-6 border-t border-slate-100">
                <h3 className="font-bold mb-4 text-slate-900">
                  Topluluk Notları
                </h3>
                <div className="flex gap-2 mb-4">
                  <input
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    className="flex-1 border border-slate-300 bg-white text-slate-900 p-2 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Not ekle..."
                  />
                  <button
                    onClick={handleSendNote}
                    disabled={noteLoading}
                    className="bg-blue-600 text-white px-4 rounded-lg hover:bg-blue-700"
                  >
                    <Send size={18} />
                  </button>
                </div>
                <div className="space-y-2">
                  {notes.map((n) => (
                    <div
                      key={n.id}
                      className="bg-slate-50 p-3 rounded-lg text-sm border border-slate-100 text-slate-700"
                    >
                      {n.content}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: BAŞKAN PROFİLİ */}
      {selectedMayor && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-200">
            <div className="relative bg-gradient-to-r from-slate-900 to-slate-800 h-32">
              <button
                onClick={() => setSelectedMayor(null)}
                className="absolute right-4 top-4 bg-white/10 hover:bg-white/20 text-white p-2 rounded-full transition-colors"
              >
                <X size={24} />
              </button>
              <div className="absolute -bottom-12 left-8">
                <div className="h-24 w-24 rounded-full border-4 border-white bg-white shadow-lg overflow-hidden">
                  {selectedMayor.image_url ? (
                    <img
                      src={selectedMayor.image_url}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="flex items-center justify-center h-full text-4xl text-slate-300">
                      👤
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="pt-16 px-8 pb-8 text-slate-700">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-3xl font-extrabold text-slate-900">
                    {selectedMayor.full_name}
                  </h2>
                  <p className="text-blue-600 font-medium text-lg">
                    {selectedMayor.title}
                  </p>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="bg-slate-100 px-3 py-1 rounded-full font-bold text-sm text-slate-600 border border-slate-200">
                      {selectedMayor.party_name}
                    </span>
                    <span className="flex items-center gap-1 text-slate-500 text-sm">
                      <MapPin size={14} /> {selectedMayor.regions?.name}
                    </span>
                  </div>
                </div>
                <div className="flex gap-4 text-center">
                  <div>
                    <div className="text-2xl font-black text-green-600">
                      {mayorStats[selectedMayor.id]?.completed || 0}
                    </div>
                    <div className="text-xs text-slate-400 font-bold uppercase">
                      Yapıldı
                    </div>
                  </div>
                  <div>
                    <div className="text-2xl font-black text-slate-800">
                      {mayorStats[selectedMayor.id]?.total || 0}
                    </div>
                    <div className="text-xs text-slate-400 font-bold uppercase">
                      Toplam
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-8">
                <h3 className="font-bold text-lg mb-3 flex items-center gap-2 text-slate-900">
                  <User size={20} /> Özgeçmiş
                </h3>
                <div className="bg-slate-50 p-6 rounded-2xl text-slate-600 leading-relaxed border border-slate-100">
                  {selectedMayor.biography
                    ? selectedMayor.biography
                    : 'Bu başkan için henüz biyografi eklenmemiş.'}
                </div>
              </div>
              <div className="mt-8">
                <h3 className="font-bold text-lg mb-3 flex items-center gap-2 text-slate-900">
                  <PieChartIcon size={20} /> Vaat Karnesi
                </h3>
                <div className="h-64 w-full border border-slate-100 rounded-2xl bg-white">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          {
                            name: 'Yapıldı',
                            value: mayorStats[selectedMayor.id]?.completed || 0,
                            color: '#10b981',
                          },
                          {
                            name: 'Devam',
                            value: mayorStats[selectedMayor.id]?.pending || 0,
                            color: '#3b82f6',
                          },
                          {
                            name: 'Yapılmadı',
                            value: mayorStats[selectedMayor.id]?.failed || 0,
                            color: '#ef4444',
                          },
                        ]}
                        dataKey="value"
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                      >
                        {[
                          { c: '#10b981' },
                          { c: '#3b82f6' },
                          { c: '#ef4444' },
                        ].map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={entry.c}
                            stroke="none"
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#fff',
                          border: '1px solid #e2e8f0',
                          color: '#1e293b',
                        }}
                      />
                      <Legend verticalAlign="bottom" height={36} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Alt Bileşenler
function TabButton({ active, onClick, icon, label }: any) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold transition-all ${
        active
          ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/20'
          : 'bg-white text-slate-500 hover:bg-slate-50 border border-slate-100'
      }`}
    >
      {icon} {label}
    </button>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === 'completed')
    return (
      <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-700 border border-green-200">
        <CheckCircle2 size={16} /> Yapıldı
      </span>
    );
  if (status === 'failed')
    return (
      <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-700 border border-red-200">
        <XCircle size={16} /> Yapılmadı
      </span>
    );
  if (status === 'in_progress')
    return (
      <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-700 border border-blue-200">
        <Clock size={16} /> Devam Ediyor
      </span>
    );
  return (
    <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-amber-100 text-amber-700 border border-amber-200">
      <AlertCircle size={16} /> Beklemede
    </span>
  );
}
