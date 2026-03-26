/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Leaf, 
  MessageSquare, 
  Calendar, 
  Settings, 
  Camera, 
  Wifi, 
  WifiOff,
  Languages,
  ChevronRight,
  Info,
  History,
  CloudSun,
  TrendingUp,
  TrendingDown,
  Minus,
  CheckCircle2,
  Circle,
  Plus,
  Mic,
  Trash2,
  Store
} from 'lucide-react';
import { cn } from './lib/utils';
import { OFFLINE_KNOWLEDGE_BASE } from './lib/constants';
import { diagnoseCropDisease, getAdvisoryResponse } from './lib/ai';
import Markdown from 'react-markdown';

type Tab = 'diagnose' | 'chat' | 'planting' | 'market' | 'tasks' | 'history' | 'settings';
type Language = 'en' | 'sw';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('diagnose');
  const [language, setLanguage] = useState<Language>('en');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [loading, setLoading] = useState(false);
  const [diagnosis, setDiagnosis] = useState<any>(null);
  const [chatMessages, setChatMessages] = useState<{role: 'user' | 'ai', text: string}[]>([]);
  const [userInput, setUserInput] = useState('');
  const [weather, setWeather] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [marketPrices, setMarketPrices] = useState<any[]>([]);
  const [tasks, setTasks] = useState<{id: string, text: string, completed: boolean}[]>([]);
  const [newTask, setNewTask] = useState('');
  const [isListening, setIsListening] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [weatherRes, marketRes] = await Promise.all([
          fetch('/api/weather'),
          fetch('/api/market-prices')
        ]);
        setWeather(await weatherRes.json());
        setMarketPrices(await marketRes.json());
      } catch (e) {
        console.error("Failed to fetch data", e);
      }
    };
    fetchData();

    const savedHistory = localStorage.getItem('kilimo_history');
    if (savedHistory) setHistory(JSON.parse(savedHistory));

    const savedTasks = localStorage.getItem('kilimo_tasks');
    if (savedTasks) setTasks(JSON.parse(savedTasks));

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const t = (en: string, sw: string) => language === 'en' ? en : sw;

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      try {
        if (isOnline) {
          const result = await diagnoseCropDisease(base64, language);
          setDiagnosis(result);
          
          const newHistory = [{
            ...result,
            date: new Date().toISOString(),
            image: base64
          }, ...history].slice(0, 10);
          setHistory(newHistory);
          localStorage.setItem('kilimo_history', JSON.stringify(newHistory));
        } else {
          // Simulate offline matching
          setDiagnosis({
            name: "Offline Mode: Limited Detection",
            swahiliName: "Hali ya Nje ya Mtandao: Utambuzi Mdogo",
            confidence: 0.5,
            treatment: "Please connect to internet for accurate AI diagnosis. Check common diseases in the knowledge base.",
            swahiliTreatment: "Tafadhali unganisha kwenye mtandao kwa utambuzi sahihi wa AI. Angalia magonjwa ya kawaida katika hifadhidata."
          });
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSendMessage = async (textOverride?: string) => {
    const textToSend = textOverride || userInput;
    if (!textToSend.trim()) return;

    const newMessages = [...chatMessages, { role: 'user' as const, text: textToSend }];
    setChatMessages(newMessages);
    setUserInput('');
    setLoading(true);

    try {
      if (isOnline) {
        const response = await getAdvisoryResponse(textToSend, language);
        setChatMessages([...newMessages, { role: 'ai', text: response }]);
      } else {
        // Simple offline keyword matching
        const lowerInput = textToSend.toLowerCase();
        let offlineResponse = t(
          "I am currently offline. I can only answer basic questions about Maize and Cassava. Please connect to the internet for full AI advice.",
          "Niko nje ya mtandao kwa sasa. Naweza tu kujibu maswali ya msingi kuhusu Mahindi na Muhogo. Tafadhali unganisha kwenye mtandao kwa ushauri kamili wa AI."
        );

        if (lowerInput.includes('maize') || lowerInput.includes('mahindi')) {
          offlineResponse = OFFLINE_KNOWLEDGE_BASE.diseases[0][language === 'en' ? 'symptoms' : 'swahiliName'];
        }

        setChatMessages([...newMessages, { role: 'ai', text: offlineResponse }]);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const toggleTask = (id: string) => {
    const newTasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    setTasks(newTasks);
    localStorage.setItem('kilimo_tasks', JSON.stringify(newTasks));
  };

  const addTask = () => {
    if (!newTask.trim()) return;
    const nt = { id: Date.now().toString(), text: newTask, completed: false };
    const newTasks = [...tasks, nt];
    setTasks(newTasks);
    setNewTask('');
    localStorage.setItem('kilimo_tasks', JSON.stringify(newTasks));
  };

  const deleteTask = (id: string) => {
    const newTasks = tasks.filter(t => t.id !== id);
    setTasks(newTasks);
    localStorage.setItem('kilimo_tasks', JSON.stringify(newTasks));
  };

  const startVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window)) {
      alert(t("Voice input not supported in this browser.", "Ingizo la sauti halitumiki kwenye kivinjari hiki."));
      return;
    }
    
    setIsListening(true);
    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.lang = language === 'en' ? 'en-US' : 'sw-KE';
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      handleSendMessage(transcript);
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-secondary shadow-2xl overflow-hidden relative">
      {/* Header */}
      <header className="p-4 bg-primary text-white flex justify-between items-center sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <Leaf className="w-6 h-6 text-accent" />
          <h1 className="text-xl font-bold tracking-tight">KilimoAI</h1>
        </div>
        <div className="flex items-center gap-3">
          {isOnline ? <Wifi className="w-4 h-4 text-green-400" /> : <WifiOff className="w-4 h-4 text-red-400" />}
          <button 
            onClick={() => setLanguage(l => l === 'en' ? 'sw' : 'en')}
            className="flex items-center gap-1 bg-white/10 px-2 py-1 rounded text-xs font-medium"
          >
            <Languages className="w-3 h-3" />
            {language.toUpperCase()}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 pb-24">
        <AnimatePresence mode="wait">
          {activeTab === 'diagnose' && (
            <motion.div 
              key="diagnose"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="glass-card p-6 rounded-3xl text-center space-y-4">
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                  <Camera className="w-10 h-10 text-primary" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-xl font-bold">{t('Diagnose Crop Disease', 'Tambua Ugonjwa wa Mazao')}</h2>
                  <p className="text-sm text-stone-500">
                    {t('Take a photo of the infected leaf to get instant advice.', 'Piga picha ya jani lililoambukizwa ili kupata ushauri wa papo hapo.')}
                  </p>
                </div>
                <label className="block">
                  <span className="sr-only">Choose photo</span>
                  <input 
                    type="file" 
                    accept="image/*" 
                    capture="environment"
                    onChange={handleImageUpload}
                    className="block w-full text-sm text-stone-500 file:mr-4 file:py-3 file:px-6 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white hover:file:bg-primary/90 cursor-pointer"
                  />
                </label>
              </div>

              {loading && (
                <div className="flex flex-col items-center gap-2 py-8">
                  <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                  <p className="text-sm font-medium text-primary animate-pulse">{t('Analyzing...', 'Inachambua...')}</p>
                </div>
              )}

              {diagnosis && !loading && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="glass-card p-6 rounded-3xl border-l-4 border-l-accent space-y-4"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-bold text-primary">{language === 'en' ? diagnosis.name : diagnosis.swahiliName}</h3>
                      <p className="text-xs font-mono text-accent uppercase tracking-wider">
                        {t('Confidence', 'Uhakika')}: {(diagnosis.confidence * 100).toFixed(0)}%
                      </p>
                    </div>
                    <div className="bg-accent/10 p-2 rounded-lg">
                      <Info className="w-5 h-5 text-accent" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-sm font-bold uppercase tracking-tight text-stone-400">{t('Suggested Treatment', 'Matibabu Yanayopendekezwa')}</h4>
                    <p className="text-sm leading-relaxed">
                      {language === 'en' ? diagnosis.treatment : diagnosis.swahiliTreatment}
                    </p>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}

          {activeTab === 'chat' && (
            <motion.div 
              key="chat"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col h-full space-y-4"
            >
              <div className="flex-1 space-y-4 overflow-y-auto min-h-[400px]">
                {chatMessages.length === 0 && (
                  <div className="text-center py-12 space-y-2">
                    <MessageSquare className="w-12 h-12 text-stone-300 mx-auto" />
                    <p className="text-stone-500 text-sm">{t('Ask me anything about farming!', 'Niulize chochote kuhusu ukulima!')}</p>
                  </div>
                )}
                {chatMessages.map((msg, i) => (
                  <div key={i} className={cn(
                    "max-w-[85%] p-4 rounded-2xl text-sm shadow-sm",
                    msg.role === 'user' 
                      ? "bg-primary text-white ml-auto rounded-tr-none" 
                      : "bg-white text-stone-800 mr-auto rounded-tl-none border border-stone-100"
                  )}>
                    <Markdown>{msg.text}</Markdown>
                  </div>
                ))}
                {loading && (
                  <div className="bg-white text-stone-800 mr-auto p-4 rounded-2xl rounded-tl-none border border-stone-100 animate-pulse">
                    ...
                  </div>
                )}
              </div>
              <div className="flex gap-2 sticky bottom-0 bg-secondary pt-2">
                <input 
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder={t('Type a message...', 'Andika ujumbe...')}
                  className="flex-1 bg-white border border-stone-200 rounded-full px-6 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <button 
                  onClick={() => handleSendMessage()}
                  disabled={loading}
                  className="bg-primary text-white w-12 h-12 rounded-full flex items-center justify-center shadow-lg active:scale-95 transition-transform"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
                <button 
                  onClick={startVoiceInput}
                  className={cn(
                    "w-12 h-12 rounded-full flex items-center justify-center shadow-lg active:scale-95 transition-transform",
                    isListening ? "bg-red-500 animate-pulse" : "bg-accent text-white"
                  )}
                >
                  <Mic className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          )}

          {activeTab === 'market' && (
            <motion.div 
              key="market"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="flex justify-between items-center px-2">
                <h2 className="text-xl font-bold">{t('Market Prices', 'Bei za Soko')}</h2>
                <Store className="w-5 h-5 text-accent" />
              </div>
              <div className="grid grid-cols-1 gap-4">
                {marketPrices.map((p, i) => (
                  <div key={i} className="glass-card p-5 rounded-3xl flex justify-between items-center">
                    <div className="space-y-1">
                      <h3 className="font-bold text-primary">{language === 'en' ? p.crop : p.swahiliCrop}</h3>
                      <p className="text-xs text-stone-500">{p.unit}</p>
                    </div>
                    <div className="text-right space-y-1">
                      <p className="text-lg font-bold text-stone-900">{p.price}</p>
                      <div className={cn(
                        "flex items-center gap-1 text-[10px] font-bold uppercase",
                        p.trend === 'up' ? "text-green-600" : p.trend === 'down' ? "text-red-600" : "text-stone-400"
                      )}>
                        {p.trend === 'up' ? <TrendingUp className="w-3 h-3" /> : p.trend === 'down' ? <TrendingDown className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                        {p.trend}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'tasks' && (
            <motion.div 
              key="tasks"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-6"
            >
              <h2 className="text-xl font-bold px-2">{t('Farm Tasks', 'Kazi za Shamba')}</h2>
              <div className="flex gap-2">
                <input 
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addTask()}
                  placeholder={t('Add a new task...', 'Ongeza kazi mpya...')}
                  className="flex-1 bg-white border border-stone-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <button 
                  onClick={addTask}
                  className="bg-primary text-white w-12 h-12 rounded-2xl flex items-center justify-center shadow-md"
                >
                  <Plus className="w-6 h-6" />
                </button>
              </div>
              <div className="space-y-3">
                {tasks.length === 0 && (
                  <p className="text-center py-12 text-stone-400 text-sm">{t('No tasks for today.', 'Hakuna kazi za leo.')}</p>
                )}
                {tasks.map((task) => (
                  <div key={task.id} className="glass-card p-4 rounded-2xl flex items-center gap-3">
                    <button onClick={() => toggleTask(task.id)}>
                      {task.completed ? <CheckCircle2 className="w-6 h-6 text-primary" /> : <Circle className="w-6 h-6 text-stone-300" />}
                    </button>
                    <span className={cn(
                      "flex-1 text-sm font-medium",
                      task.completed && "line-through text-stone-400"
                    )}>{task.text}</span>
                    <button onClick={() => deleteTask(task.id)} className="text-stone-300 hover:text-red-400">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'planting' && (
            <motion.div 
              key="planting"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <div className="flex justify-between items-center px-2">
                <h2 className="text-xl font-bold">{t('Planting Schedule', 'Ratiba ya Kupanda')}</h2>
                <CloudSun className="w-5 h-5 text-accent" />
              </div>

              {/* Weather Widget */}
              <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
                {weather.map((w, i) => (
                  <div key={i} className="glass-card p-4 rounded-2xl min-w-[140px] shrink-0 space-y-1">
                    <p className="text-[10px] font-bold uppercase text-stone-400">{w.name}</p>
                    <p className="text-lg font-bold text-primary">{w.temp}°C</p>
                    <p className="text-xs font-medium">{language === 'en' ? w.condition : w.swahiliCondition}</p>
                    <p className="text-[10px] text-accent">{t('Rain', 'Mvua')}: {w.rainChance}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                {OFFLINE_KNOWLEDGE_BASE.planting.map((item, i) => (
                  <div key={i} className="glass-card p-5 rounded-3xl space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold uppercase tracking-widest text-accent">{item.region}</span>
                      <Calendar className="w-4 h-4 text-stone-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-primary">{language === 'en' ? item.crop : item.swahiliCrop}</h3>
                      <p className="text-sm font-medium text-stone-600">{item.bestTime}</p>
                    </div>
                    <ul className="space-y-1">
                      {(language === 'en' ? item.tips : item.swahiliTips).map((tip, j) => (
                        <li key={j} className="text-xs text-stone-500 flex items-start gap-2">
                          <span className="w-1 h-1 bg-accent rounded-full mt-1.5 shrink-0" />
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div 
              key="history"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-6"
            >
              <h2 className="text-xl font-bold px-2">{t('Diagnosis History', 'Historia ya Utambuzi')}</h2>
              {history.length === 0 ? (
                <div className="text-center py-12 space-y-2">
                  <History className="w-12 h-12 text-stone-300 mx-auto" />
                  <p className="text-stone-500 text-sm">{t('No history yet.', 'Bado hakuna historia.')}</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {history.map((item, i) => (
                    <div key={i} className="glass-card p-4 rounded-3xl flex gap-4 items-center">
                      <img src={item.image} className="w-16 h-16 rounded-xl object-cover" alt="History" />
                      <div className="flex-1">
                        <h3 className="font-bold text-primary text-sm">{language === 'en' ? item.name : item.swahiliName}</h3>
                        <p className="text-[10px] text-stone-400">{new Date(item.date).toLocaleDateString()}</p>
                        <p className="text-[10px] text-accent font-bold uppercase">{(item.confidence * 100).toFixed(0)}% {t('Match', 'Uhakika')}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-stone-300" />
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'settings' && (
            <motion.div 
              key="settings"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-6"
            >
              <h2 className="text-xl font-bold px-2">{t('Settings', 'Mipangilio')}</h2>
              <div className="glass-card rounded-3xl overflow-hidden">
                <button 
                  onClick={() => setLanguage(l => l === 'en' ? 'sw' : 'en')}
                  className="w-full p-5 flex items-center justify-between hover:bg-stone-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Languages className="w-5 h-5 text-primary" />
                    <span className="font-medium">{t('Language', 'Lugha')}</span>
                  </div>
                  <span className="text-sm text-stone-500">{language === 'en' ? 'English' : 'Kiswahili'}</span>
                </button>
                <div className="h-px bg-stone-100 mx-5" />
                <div className="p-5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Wifi className="w-5 h-5 text-primary" />
                    <span className="font-medium">{t('Offline Mode', 'Hali ya Nje ya Mtandao')}</span>
                  </div>
                  <div className={cn(
                    "w-10 h-5 rounded-full relative transition-colors",
                    !isOnline ? "bg-accent" : "bg-stone-200"
                  )}>
                    <div className={cn(
                      "w-4 h-4 bg-white rounded-full absolute top-0.5 transition-all",
                      !isOnline ? "right-0.5" : "left-0.5"
                    )} />
                  </div>
                </div>
              </div>
              
              <div className="p-4 text-center">
                <p className="text-xs text-stone-400">KilimoAI Prototype v1.0.0</p>
                <p className="text-xs text-stone-400 mt-1">Designed for East African Smallholder Farmers</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-stone-100 px-6 py-3 flex justify-between items-center z-20">
        <NavButton 
          active={activeTab === 'diagnose'} 
          onClick={() => setActiveTab('diagnose')}
          icon={<Camera className="w-6 h-6" />}
          label={t('Diagnose', 'Tambua')}
        />
        <NavButton 
          active={activeTab === 'chat'} 
          onClick={() => setActiveTab('chat')}
          icon={<MessageSquare className="w-6 h-6" />}
          label={t('Chat', 'Soga')}
        />
        <NavButton 
          active={activeTab === 'market'} 
          onClick={() => setActiveTab('market')}
          icon={<Store className="w-6 h-6" />}
          label={t('Market', 'Soko')}
        />
        <NavButton 
          active={activeTab === 'tasks'} 
          onClick={() => setActiveTab('tasks')}
          icon={<CheckCircle2 className="w-6 h-6" />}
          label={t('Tasks', 'Kazi')}
        />
        <NavButton 
          active={activeTab === 'planting'} 
          onClick={() => setActiveTab('planting')}
          icon={<Calendar className="w-6 h-6" />}
          label={t('Planting', 'Kupanda')}
        />
        <NavButton 
          active={activeTab === 'history'} 
          onClick={() => setActiveTab('history')}
          icon={<History className="w-6 h-6" />}
          label={t('History', 'Historia')}
        />
        <NavButton 
          active={activeTab === 'settings'} 
          onClick={() => setActiveTab('settings')}
          icon={<Settings className="w-6 h-6" />}
          label={t('Settings', 'Mipangilio')}
        />
      </nav>
    </div>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-1 transition-all",
        active ? "text-primary scale-110" : "text-stone-400 hover:text-stone-600"
      )}
    >
      {icon}
      <span className="text-[10px] font-bold uppercase tracking-tighter">{label}</span>
      {active && <motion.div layoutId="nav-dot" className="w-1 h-1 bg-primary rounded-full mt-0.5" />}
    </button>
  );
}
