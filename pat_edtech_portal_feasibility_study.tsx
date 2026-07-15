import React, { useState, useEffect, useRef } from 'react';
import { 
  MapPin, Search, Slider, Video, Sparkles, Shield, TrendingUp, DollarSign, 
  Users, Award, Phone, Mail, Globe, BookOpen, Send, CreditCard, ChevronRight, 
  Layers, Lock, Play, MessageSquare, AlertTriangle, RefreshCw, BarChart2,
  FileText, CheckCircle, Info, Star, HelpCircle, ArrowUpRight, ArrowRight, ShieldAlert
} from 'lucide-react';

// Mock Data for the O2O local directory
const INITIAL_EDUCATORS = [
  {
    id: 't1',
    name: "Dr. Ananya Sharma",
    subject: "Physics",
    location: "Kalu Sarai, New Delhi (0.8 km away)",
    rating: 4.9,
    reviews: 142,
    hourlyRate: 850,
    experience: "12+ Yrs, ex-FIITJEE faculty",
    isVerified: true,
    badges: ["Top Rated", "Physical Demo"],
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80",
    phone: "+91 96902 XXXXX",
    about: "Specializes in conceptual mechanics and electrodynamics for NEET/JEE. Holds a PhD in Applied Physics from Delhi University.",
    demoBooked: false
  },
  {
    id: 't2',
    name: "Prof. Rajesh Malhotra",
    subject: "Maths",
    location: "Karol Bagh, New Delhi (1.5 km away)",
    rating: 4.8,
    reviews: 98,
    hourlyRate: 1100,
    experience: "8+ Yrs, Board Exams Specialist",
    isVerified: true,
    badges: ["High Success Rate", "Online Demo"],
    avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=150&q=80",
    phone: "+91 98711 XXXXX",
    about: "Expert in Calculus and Vector Algebra. Known for shortcuts that save time in competitive engineering entrances.",
    demoBooked: false
  },
  {
    id: 't3',
    name: "Meera Verma",
    subject: "Hindi",
    location: "Malviya Nagar, New Delhi (1.1 km away)",
    rating: 4.9,
    reviews: 64,
    hourlyRate: 450,
    experience: "10+ Yrs, CBSE Class 10/12 Board Topper Mentor",
    isVerified: true,
    badges: ["Vernacular Lead"],
    avatar: "https://images.unsplash.com/photo-1580894732444-8fecef2271da?auto=format&fit=crop&w=150&q=80",
    phone: "+91 95402 XXXXX",
    about: "Passionate about making Hindi grammar and classic literature engaging and easy to secure top marks in boards.",
    demoBooked: false
  },
  {
    id: 't4',
    name: "Sanjay Deshmukh",
    subject: "History",
    location: "South Extension, New Delhi (2.2 km away)",
    rating: 4.7,
    reviews: 110,
    hourlyRate: 550,
    experience: "15+ Yrs, UPSC History Prep Specialist",
    isVerified: false,
    badges: ["Interactive Style"],
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80",
    phone: "+91 91102 XXXXX",
    about: "Visual storyteller. Uses 3D maps and interactive timelines to map ancient and modern civilizations.",
    demoBooked: false
  }
];

const INITIAL_COACHINGS = [
  {
    id: 'c1',
    name: "Apex Science Academy",
    location: "Kota Centre Hub, Karol Bagh",
    subjects: ["Physics", "Maths", "Chemistry"],
    distance: "1.2 km away",
    avgBudget: 1200,
    capacity: "120 Seats Max",
    rating: 4.9,
    reviews: 310,
    isVerified: true,
    badges: ["Air Conditioned", "Biometric Attendance"],
    banner: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=300&q=80",
    demoBooked: false
  },
  {
    id: 'c2',
    name: "Shine Classes & Tutorials",
    location: "Kalu Sarai Education Complex",
    subjects: ["Maths", "History", "Hindi"],
    distance: "0.5 km away",
    avgBudget: 750,
    capacity: "80 Seats Max",
    rating: 4.6,
    reviews: 85,
    isVerified: true,
    badges: ["Smart Classroom", "Regular Tests"],
    banner: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=300&q=80",
    demoBooked: false
  },
  {
    id: 'c3',
    name: "Elite IAS & Humanities Group",
    location: "Rajinder Nagar, New Delhi",
    subjects: ["History", "Civics", "Sociology"],
    distance: "2.8 km away",
    avgBudget: 1500,
    capacity: "250 Seats Max",
    rating: 4.8,
    reviews: 420,
    isVerified: true,
    badges: ["Hybrid Setup", "UPSC Qualified Mentors"],
    banner: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=300&q=80",
    demoBooked: false
  }
];

// Suggested videos that fall back if nothing else is clicked
const SUGGESTED_VIDEOS = [
  {
    id: 'v1',
    title: "Cracking Laws of Motion: Newton's Secrets Decoded",
    tutor: "Dr. Ananya Sharma",
    subject: "Physics",
    views: "1.2K",
    likes: 450,
    duration: "12:45",
    thumbnail: "https://images.unsplash.com/photo-1614064641938-3bbee52942c7?auto=format&fit=crop&w=400&q=80"
  },
  {
    id: 'v2',
    title: "Matrices & Determinants - Fast Calculation Hacks",
    tutor: "Prof. Rajesh Malhotra",
    subject: "Maths",
    views: "3.4K",
    likes: 890,
    duration: "18:20",
    thumbnail: "https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=400&q=80"
  },
  {
    id: 'v3',
    title: "The Indian Freedom Struggle - Key Dates Made Simple",
    tutor: "Sanjay Deshmukh",
    subject: "History",
    views: "980",
    likes: 320,
    duration: "25:10",
    thumbnail: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=400&q=80"
  }
];

export default function App() {
  // Navigation & Core States
  const [activeTab, setActiveTab] = useState('home'); // 'home' | 'live-cams' | 'ai-studio' | 'business-deck'
  const [onboarded, setOnboarded] = useState(false);
  const [locationStr, setLocationStr] = useState("South Delhi, India");
  const [userPersona, setUserPersona] = useState('myself'); // 'myself' (Student) | 'parent' (Parent)
  
  // Interactive Filter States
  const [maxBudget, setMaxBudget] = useState(1200);
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Wallet / Token System
  const [tokenBalance, setTokenBalance] = useState(250);
  const [showTokenModal, setShowTokenModal] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Directory Interactions
  const [educators, setEducators] = useState(INITIAL_EDUCATORS);
  const [coachings, setCoachings] = useState(INITIAL_COACHINGS);
  const [activeDemoBooking, setActiveDemoBooking] = useState(null);

  // Live Cams Gated Economy Simulation
  const [activeStreamTeacher, setActiveStreamTeacher] = useState({
    name: "Dr. Ananya Sharma",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80",
    subject: "Physics",
    status: "Live: Solving JEE Mechanics",
    viewers: 242,
    topic: "Translational vs Rotational Equilibrium"
  });
  const [streamChat, setStreamChat] = useState([
    { user: "Amit S.", text: "Ma'am please explain angular acceleration once!", type: "normal" },
    { user: "Vikram K.", text: "Spent 10 Tokens: Board demo request!", type: "alert" },
    { user: "System", text: "Dr. Ananya Sharma completed board demo for Vikram K. (+10 Tokens)", type: "system" }
  ]);
  const [chatMessageInput, setChatMessageInput] = useState("");
  const [sseNotifications, setSseNotifications] = useState([
    "INFO: Latency verified (18ms) via Cloudflare CDN",
    "SSE: Live token update stream listening..."
  ]);

  // AI Educator Studio State
  const [aiTutorName, setAiTutorName] = useState("Arya");
  const [aiTutorSubject, setAiTutorSubject] = useState("Physics");
  const [aiConfig, setAiConfig] = useState({
    faceStyle: "Symmetric-Formal",
    hairStyle: "Professional-Tie",
    voiceAccent: "Indian English (Clear)",
    physique: "Professional-Sari",
    eyes: "Attentive-Warm",
    safetyPreset: true,
    ragVerified: true
  });
  const [aiChatHistory, setAiChatHistory] = useState([
    { sender: "AI", text: "Hello, I am Arya, your hyper-personalized Physics teacher. What shall we master today? Go ahead and ask me any curriculum question!" }
  ]);
  const [aiChatInput, setAiChatInput] = useState("");
  const [isAiThinking, setIsAiThinking] = useState(false);

  // Business Simulation / ROI variables
  const [investorYear, setInvestorYear] = useState(1);
  const [premiumB2BVolume, setPremiumB2BVolume] = useState(150);
  const [tokenSalesVolume, setTokenSalesVolume] = useState(80000);
  const [selectedB2BTier, setSelectedB2BTier] = useState('performance');

  // Trigger temporary toasts
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 3500);
  };

  // Setup simulated SSE (Server-Sent Events) live log for tokens
  useEffect(() => {
    if (activeTab === 'live-cams') {
      const messages = [
        "SSE: Viewer Priya R. gifted 20 Tokens for Direct Board Ask!",
        "CDN Safe: Double-login block check complete - 0 leaks",
        "SSE: Stream token processing margin secure (30% retained)",
        "SSE: Viewer Arjun Malhotra spent 50 Tokens for custom demo booking!",
        "CDN Edge: Geographically impossible IP check resolved for Priya R."
      ];
      let counter = 0;
      const interval = setInterval(() => {
        if (counter < messages.length) {
          setSseNotifications(prev => [messages[counter], ...prev.slice(0, 4)]);
          if (messages[counter].includes("gifted") || messages[counter].includes("spent")) {
            // Also push into chat log
            setStreamChat(prev => [
              ...prev,
              { 
                user: "System Stream Log", 
                text: messages[counter].replace("SSE: ", ""), 
                type: "system" 
              }
            ]);
          }
          counter++;
        } else {
          counter = 0; // loop back
        }
      }, 7000);

      return () => clearInterval(interval);
    }
  }, [activeTab]);

  // Handle local demo booking submission
  const handleBookDemo = (entity, type) => {
    setActiveDemoBooking({ ...entity, bookingType: type, date: "Tomorrow, 4:00 PM", slot: "Online Live Demo" });
  };

  const confirmDemoBooking = () => {
    if (activeDemoBooking.bookingType === 'educator') {
      setEducators(prev => prev.map(e => e.id === activeDemoBooking.id ? { ...e, demoBooked: true } : e));
    } else {
      setCoachings(prev => prev.map(c => c.id === activeDemoBooking.id ? { ...c, demoBooked: true } : c));
    }
    showToast(`Success! Your Demo Class has been confirmed with ${activeDemoBooking.name} for ${activeDemoBooking.date}. Check SMS for directions.`);
    setActiveDemoBooking(null);
  };

  // Spend token mechanics
  const handleSpendToken = (cost, actionName) => {
    if (tokenBalance < cost) {
      showToast("Insufficient Tokens! Please purchase a Token Pack.");
      setShowTokenModal(true);
      return;
    }
    setTokenBalance(prev => prev - cost);
    showToast(`Spent ${cost} Tokens for: ${actionName}`);
    setStreamChat(prev => [
      ...prev,
      { user: "You", text: `Spent ${cost} Tokens: Activated [${actionName}]`, type: "alert" }
    ]);
  };

  // Submit chat to AI Educator
  const handleAiChatSubmit = (e) => {
    e.preventDefault();
    if (!aiChatInput.trim()) return;

    const userMsg = aiChatInput;
    setAiChatHistory(prev => [...prev, { sender: "User", text: userMsg }]);
    setAiChatInput("");
    setIsAiThinking(true);

    setTimeout(() => {
      let responseText = "";
      if (aiConfig.ragVerified) {
        responseText = `[RAG Verified Syllabus Source: NCERT Physics Class 12, Chapter 4] Based on the verified curriculum: Regarding '${userMsg}', the magnetic field inside a long solenoid is uniform and given by B = μ₀nI. This has been cross-checked with official databases to prevent AI hallucinations.`;
      } else {
        responseText = `Well, talking about '${userMsg}', I think it might be related to classical mechanics or electricity, but without RAG, this might contain some hallucinations. Please enable RAG verification for board-certified accuracy!`;
      }
      setAiChatHistory(prev => [...prev, { sender: "AI", text: responseText }]);
      setIsAiThinking(false);
    }, 1200);
  };

  // Dynamic values based on filters
  const filteredEducators = educators.filter(e => {
    const matchesSubject = selectedSubject === 'All' || e.subject === selectedSubject;
    const matchesSearch = e.name.toLowerCase().includes(searchQuery.toLowerCase()) || e.experience.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesBudget = e.hourlyRate <= maxBudget;
    return matchesSubject && matchesSearch && matchesBudget;
  });

  const filteredCoachings = coachings.filter(c => {
    const matchesSubject = selectedSubject === 'All' || c.subjects.includes(selectedSubject);
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || c.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesBudget = c.avgBudget <= maxBudget;
    return matchesSubject && matchesSearch && matchesBudget;
  });

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans flex flex-col selection:bg-rose-500 selection:text-white">
      
      {/* GLOBAL TOAST */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-gradient-to-r from-rose-600 to-indigo-600 px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 border border-rose-500 animate-bounce">
          <Sparkles className="h-5 w-5 text-yellow-300 animate-pulse" />
          <span className="font-semibold text-white text-sm">{toastMessage}</span>
        </div>
      )}

      {/* RAPIDO-STYLE ONBOARDING OVERLAY */}
      {!onboarded && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 max-w-lg w-full rounded-2xl p-8 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-rose-500 via-indigo-500 to-emerald-500"></div>
            
            <div className="flex justify-center mb-6">
              <div className="bg-indigo-600/20 p-4 rounded-full border border-indigo-500/30">
                <MapPin className="h-10 w-10 text-rose-500 animate-pulse" />
              </div>
            </div>

            <h2 className="text-2xl font-bold text-center text-white mb-2">Welcome to PAT EdTech</h2>
            <p className="text-slate-400 text-sm text-center mb-6">
              Converging hyper-local O2O tutoring, live stream tokenization, and safe synthetic AI in India's ₹58,000 Crore education sector.
            </p>

            <div className="space-y-4 mb-6">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Verify Your Current Location (Rapido-Style Geofence)
              </label>
              <div className="relative">
                <input 
                  type="text" 
                  value={locationStr}
                  onChange={(e) => setLocationStr(e.target.value)}
                  placeholder="e.g. Karol Bagh, South Delhi" 
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg py-3 px-4 pl-11 text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
                <MapPin className="absolute left-3.5 top-3.5 h-4 w-4 text-rose-500" />
              </div>
              
              <div className="grid grid-cols-2 gap-4 mt-6">
                <button
                  type="button"
                  onClick={() => setUserPersona('parent')}
                  className={`p-4 rounded-xl border text-left transition-all flex flex-col ${userPersona === 'parent' ? 'bg-indigo-600/30 border-indigo-500 text-white shadow-lg' : 'bg-slate-800/50 border-slate-700 text-slate-300 hover:bg-slate-800'}`}
                >
                  <span className="font-bold text-base block">Searching for Someone Else</span>
                  <span className="text-xs text-slate-400 mt-1">For Parents/Guardians looking for trusted, vetted local tutors & strict budget adherence.</span>
                </button>
                
                <button
                  type="button"
                  onClick={() => setUserPersona('myself')}
                  className={`p-4 rounded-xl border text-left transition-all flex flex-col ${userPersona === 'myself' ? 'bg-indigo-600/30 border-indigo-500 text-white shadow-lg' : 'bg-slate-800/50 border-slate-700 text-slate-300 hover:bg-slate-800'}`}
                >
                  <span className="font-bold text-base block">Searching for Myself</span>
                  <span className="text-xs text-slate-400 mt-1">For independent learners, live cam interactions, tokens, and customizable AI teachers.</span>
                </button>
              </div>
            </div>

            <button
              onClick={() => {
                setOnboarded(true);
                showToast(`Location set to: ${locationStr}. Tailoring experience for ${userPersona === 'parent' ? 'Parents' : 'Students'}.`);
              }}
              className="w-full bg-gradient-to-r from-rose-600 to-indigo-600 hover:from-rose-500 hover:to-indigo-500 text-white font-bold py-3.5 rounded-xl transition shadow-lg flex items-center justify-center gap-2"
            >
              Enter PAT Platform
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      {/* TOP HEADER */}
      <header className="bg-slate-950 border-b border-slate-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between flex-wrap gap-4">
          
          <div className="flex items-center gap-3">
            <div className="bg-rose-600 text-white font-black text-xl px-4 py-1.5 rounded-lg shadow-lg tracking-wider flex items-center gap-2">
              <span className="bg-white text-rose-600 rounded px-1.5 py-0.2 font-extrabold text-sm">O2O</span>
              PAT
            </div>
            <div className="hidden sm:flex flex-col">
              <span className="text-xs text-slate-400 font-bold uppercase tracking-widest">EdTech Hybrid Platform</span>
              <span className="text-xs text-indigo-400 font-semibold">Live Cams & Synthetic AI</span>
            </div>
          </div>

          {/* Location status badge */}
          <div className="flex items-center gap-2 bg-slate-800 border border-slate-700 px-3 py-1.5 rounded-full text-xs">
            <MapPin className="h-3.5 w-3.5 text-rose-500" />
            <span className="text-slate-300">Geofence:</span>
            <span className="text-white font-bold">{locationStr}</span>
            <button 
              onClick={() => setOnboarded(false)}
              className="text-rose-400 hover:text-rose-300 underline ml-1 font-semibold"
            >
              Change
            </button>
          </div>

          <div className="flex items-center gap-4">
            
            {/* Persona Switcher */}
            <div className="bg-slate-800 rounded-lg p-1 flex items-center border border-slate-700 text-xs">
              <button
                onClick={() => {
                  setUserPersona('parent');
                  showToast("Switched to Parent Mode: Highly trusted certified O2O options prioritized.");
                }}
                className={`px-2.5 py-1 rounded transition-all ${userPersona === 'parent' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-white'}`}
              >
                Parent View
              </button>
              <button
                onClick={() => {
                  setUserPersona('myself');
                  showToast("Switched to Student Mode: Gamified token systems & AI companion unlocked.");
                }}
                className={`px-2.5 py-1 rounded transition-all ${userPersona === 'myself' ? 'bg-rose-600 text-white font-bold' : 'text-slate-400 hover:text-white'}`}
              >
                Student View
              </button>
            </div>

            {/* Token Balance */}
            <button 
              onClick={() => setShowTokenModal(true)}
              className="flex items-center gap-2 bg-yellow-500/20 border border-yellow-500/40 text-yellow-300 hover:bg-yellow-500/30 px-3.5 py-1.5 rounded-xl text-xs font-bold transition shadow"
            >
              <Sparkles className="h-4 w-4 fill-yellow-400 text-yellow-500" />
              <span>{tokenBalance} Tokens</span>
            </button>

            {/* Business Report Toggle */}
            <button
              onClick={() => setActiveTab(activeTab === 'business-deck' ? 'home' : 'business-deck')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition border ${activeTab === 'business-deck' ? 'bg-emerald-600 text-white border-emerald-500' : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'}`}
            >
              <TrendingUp className="h-4 w-4" />
              <span className="hidden md:inline">Investment Feasibility Report</span>
              <span className="md:hidden">Business Deck</span>
            </button>
          </div>

        </div>
      </header>

      {/* SUB-HEADER BRIEF BANNER */}
      <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-rose-950 px-4 py-2 border-b border-slate-800 text-xs flex justify-between items-center gap-4 text-slate-300 flex-wrap">
        <div>
          <span className="bg-rose-500/20 text-rose-400 border border-rose-500/30 font-bold uppercase text-[9px] px-2 py-0.5 rounded-md mr-2">
            Industry Disruption
          </span>
          India's shifts away from massive CAC to trusted O2O hybrid models.
        </div>
        <div className="flex gap-4 font-semibold">
          <span className="text-yellow-400">★ 580M addressable pool</span>
          <span className="text-indigo-400">● Live Cam SSE protocol</span>
          <span className="text-emerald-400">✔ SGI 2026 Compliant</span>
        </div>
      </div>

      <div className="flex-1 max-w-7xl w-full mx-auto flex flex-col md:flex-row">
        
        {/* LEFT NAVIGATION BAR (SIDEBAR) */}
        <aside className="w-full md:w-64 bg-slate-950/70 border-r border-slate-800 p-4 shrink-0 flex flex-row md:flex-col justify-between md:justify-start gap-2 overflow-x-auto md:overflow-x-visible">
          
          <div className="flex md:flex-col gap-1 w-full shrink-0">
            <span className="hidden md:block text-[10px] font-bold tracking-widest text-slate-500 uppercase px-3 mb-2">
              Main Menu
            </span>
            
            <button
              onClick={() => setActiveTab('home')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${activeTab === 'home' ? 'bg-rose-600 text-white' : 'text-slate-400 hover:bg-slate-900 hover:text-white'}`}
            >
              <Layers className="h-4 w-4" />
              <span>O2O Discovery Directory</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('live-cams');
                showToast("Entering low-latency Live Cam zone. Gated interactions active.");
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all relative ${activeTab === 'live-cams' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-900 hover:text-white'}`}
            >
              <div className="flex items-center gap-3">
                <Video className="h-4 w-4 text-rose-400" />
                <span>Live Cams Zone</span>
              </div>
              <span className="bg-red-500 text-white text-[9px] px-1.5 py-0.2 rounded-full font-bold uppercase animate-pulse">
                Live
              </span>
            </button>

            <button
              onClick={() => {
                setActiveTab('ai-studio');
                showToast("Entering AI Educator Studio. Personalize your synthetic instructor.");
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${activeTab === 'ai-studio' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:bg-slate-900 hover:text-white'}`}
            >
              <Sparkles className="h-4 w-4" />
              <span>AI Educator Studio</span>
            </button>

            <span className="hidden md:block text-[10px] font-bold tracking-widest text-slate-500 uppercase px-3 mt-4 mb-2">
              User Activity
            </span>

            {['Following', 'Saved', 'Reacted', 'Check Later'].map((item, index) => (
              <button
                key={index}
                onClick={() => showToast(`Successfully filtered: ${item}`)}
                className="w-full hidden md:flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-400 hover:bg-slate-900 hover:text-slate-300 transition-all"
              >
                <div className="h-1.5 w-1.5 bg-slate-500 rounded-full"></div>
                <span>{item}</span>
              </button>
            ))}

          </div>

          <div className="hidden md:flex flex-col mt-auto p-4 rounded-xl bg-slate-900/50 border border-slate-800">
            <div className="flex items-center gap-2 mb-2 text-rose-400">
              <Shield className="h-4 w-4" />
              <span className="text-xs font-bold">Trusted & Compliant</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Fully aligned with **DPDP Act 2023** verifiable parental consent & **IT Rules 2026** AI labeling standards.
            </p>
          </div>

        </aside>

        {/* MAIN WORKSPACE PANEL */}
        <main className="flex-1 p-4 md:p-6 overflow-y-auto">
          
          {/* TAB 1: O2O DIRECTORY LANDING */}
          {activeTab === 'home' && (
            <div className="space-y-8">
              
              {/* HERO CAPTION SEARCH */}
              <div className="bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl relative overflow-hidden">
                <div className="absolute right-0 bottom-0 opacity-10">
                  <BookOpen className="h-64 w-64 text-indigo-500" />
                </div>
                <div className="max-w-2xl">
                  <h1 className="text-2xl md:text-3xl font-extrabold text-white mb-3">
                    Discover Vetted, Trust-Centric Localized Tutoring
                  </h1>
                  <p className="text-slate-300 text-sm leading-relaxed mb-6">
                    Eliminating the Indian EdTech trust gap. Parents find vetted physical & online classes that respect budget limits, and students benefit from real-time micro-interactive live lectures.
                  </p>

                  {/* SEARCH & FILTER CONTROLS */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Search by educator name or expertise..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 px-4 pl-11 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                    </div>

                    {/* DYNAMIC BUDGET FILTER SLIDER */}
                    <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-3 flex flex-col justify-center">
                      <div className="flex justify-between items-center text-xs mb-1.5">
                        <span className="text-slate-300 font-bold">Max Hourly Budget Limit:</span>
                        <span className="text-rose-400 font-extrabold">₹{maxBudget} / Hr</span>
                      </div>
                      <input 
                        type="range" 
                        min="300" 
                        max="2500" 
                        step="50"
                        value={maxBudget}
                        onChange={(e) => setMaxBudget(Number(e.target.value))}
                        className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-rose-500" 
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* ROW 3: SUBJECT-SPECIFIC SEARCH TAXONOMY */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">
                    Row 3: Subject Taxonomy Filter
                  </h3>
                  <span className="text-[11px] text-slate-500">Quick-toggle categories</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {['All', 'Physics', 'Maths', 'History', 'Hindi'].map((subject) => (
                    <button
                      key={subject}
                      onClick={() => {
                        setSelectedSubject(subject);
                        showToast(`Filtering for curriculum subject: ${subject}`);
                      }}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${selectedSubject === subject ? 'bg-rose-600 text-white border-rose-500 shadow-md' : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700 hover:text-white'}`}
                    >
                      {subject}
                    </button>
                  ))}
                </div>
              </div>

              {/* ROW 1: REGION-SPECIFIC TOP CERTIFIED INDIVIDUAL EDUCATORS */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="bg-rose-500/20 text-rose-400 font-bold text-[10px] px-2 py-0.5 rounded">ROW 1</span>
                    <h2 className="text-sm font-bold tracking-wider uppercase text-white">
                      Top Verified Educators in {locationStr}
                    </h2>
                  </div>
                  <span className="text-xs text-indigo-400 font-bold">Matched with Real-Time Geofence</span>
                </div>

                {filteredEducators.length === 0 ? (
                  <div className="p-8 bg-slate-900 border border-slate-800 rounded-xl text-center text-slate-400 text-xs">
                    No individual educators found within ₹{maxBudget}/Hr budget for subject: {selectedSubject}. Expand your budget slider.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredEducators.map((tutor) => (
                      <div key={tutor.id} className="bg-slate-950 border border-slate-800 p-4 rounded-xl flex gap-4 hover:border-slate-700 transition">
                        <img 
                          src={tutor.avatar} 
                          alt={tutor.name} 
                          className="w-16 h-16 rounded-full object-cover shrink-0 border-2 border-slate-800"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-1">
                            <div>
                              <div className="flex items-center gap-1.5">
                                <h3 className="text-sm font-extrabold text-white truncate">{tutor.name}</h3>
                                {tutor.isVerified && (
                                  <span className="bg-indigo-600 text-[9px] px-1 rounded text-white uppercase font-extrabold">Verified</span>
                                )}
                              </div>
                              <span className="text-xs text-rose-400 font-semibold">{tutor.subject} Specialist</span>
                            </div>
                            <div className="text-right">
                              <span className="text-sm font-black text-emerald-400 block">₹{tutor.hourlyRate}</span>
                              <span className="text-[10px] text-slate-500 block">per hour</span>
                            </div>
                          </div>

                          <p className="text-slate-400 text-xs line-clamp-2 my-2 leading-relaxed">
                            {tutor.about}
                          </p>

                          <div className="flex items-center gap-2 mb-3">
                            <span className="text-yellow-400 font-bold text-xs flex items-center gap-0.5">
                              ★ {tutor.rating}
                            </span>
                            <span className="text-slate-500 text-[11px]">({tutor.reviews} reviews)</span>
                            <span className="text-slate-500">•</span>
                            <span className="text-[11px] text-slate-400 truncate max-w-[120px]">{tutor.location}</span>
                          </div>

                          {/* ACTION BUTTONS */}
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleBookDemo(tutor, 'educator')}
                              className={`flex-1 text-xs font-bold py-1.5 rounded transition ${tutor.demoBooked ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-600 hover:bg-rose-500 text-white'}`}
                            >
                              {tutor.demoBooked ? '✓ Demo Scheduled' : 'Book Local Demo Class'}
                            </button>
                            <button
                              onClick={() => showToast(`Contacting ${tutor.name} (Direct Secure API Routing triggered: ${tutor.phone})`)}
                              className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded text-xs transition"
                            >
                              Message
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* ROW 2: TOP REGIONAL COACHING CLASSES / PHYSICAL INSTITUTES */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="bg-indigo-500/20 text-indigo-400 font-bold text-[10px] px-2 py-0.5 rounded">ROW 2</span>
                    <h2 className="text-sm font-bold tracking-wider uppercase text-white">
                      Top Regional Coaching Institutes near {locationStr}
                    </h2>
                  </div>
                  <span className="text-xs text-slate-400">Physical audits build high parental trust</span>
                </div>

                {filteredCoachings.length === 0 ? (
                  <div className="p-8 bg-slate-900 border border-slate-800 rounded-xl text-center text-slate-400 text-xs">
                    No physical academies matched within ₹{maxBudget}/Hr criteria. Adjust filters.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {filteredCoachings.map((coaching) => (
                      <div key={coaching.id} className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden hover:border-slate-700 transition flex flex-col">
                        <div className="h-32 overflow-hidden relative">
                          <img 
                            src={coaching.banner} 
                            alt={coaching.name} 
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent"></div>
                          <span className="absolute bottom-2 right-2 bg-indigo-600 text-white text-[9px] px-2 py-0.5 rounded font-extrabold uppercase">
                            Verified Hub
                          </span>
                        </div>
                        <div className="p-4 flex-1 flex flex-col">
                          <h3 className="text-sm font-extrabold text-white">{coaching.name}</h3>
                          <span className="text-xs text-slate-400 block mt-0.5">{coaching.location}</span>

                          <div className="my-2.5 flex flex-wrap gap-1">
                            {coaching.subjects.map((sub, idx) => (
                              <span key={idx} className="bg-slate-800 text-[10px] px-2 py-0.5 rounded text-slate-300 font-semibold">{sub}</span>
                            ))}
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400 mb-3 bg-slate-900/50 p-2 rounded-lg">
                            <div>
                              <span className="text-slate-500 block">Class Limit:</span>
                              <span className="font-bold text-slate-300">{coaching.capacity}</span>
                            </div>
                            <div>
                              <span className="text-slate-500 block">Estimated Fee:</span>
                              <span className="font-bold text-emerald-400">₹{coaching.avgBudget}/mo avg</span>
                            </div>
                          </div>

                          <div className="mt-auto space-y-2">
                            <button
                              onClick={() => handleBookDemo(coaching, 'coaching')}
                              className={`w-full text-xs font-bold py-2 rounded transition ${coaching.demoBooked ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30' : 'bg-gradient-to-r from-indigo-600 to-rose-600 hover:opacity-90 text-white'}`}
                            >
                              {coaching.demoBooked ? '✓ Physical Demo Booked' : 'Book In-Person Demo Room'}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* SECTION: ORGANIC FEEDBACK FALLBACK (ALGORITHMIC VIDEO PREVIEW) */}
              <div className="space-y-4">
                <div className="border-b border-slate-800 pb-2">
                  <h2 className="text-sm font-bold tracking-wider uppercase text-white flex items-center gap-2">
                    <Video className="h-4 w-4 text-rose-500" />
                    Suggested Organic Feeds (Suggested Fallback)
                  </h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {SUGGESTED_VIDEOS.map((vid) => (
                    <div key={vid.id} className="bg-slate-900/40 border border-slate-800/80 rounded-xl overflow-hidden hover:border-slate-800 transition">
                      <div className="relative aspect-video">
                        <img src={vid.thumbnail} alt={vid.title} className="w-full h-full object-cover" />
                        <span className="absolute bottom-2 right-2 bg-slate-950/80 text-white text-[10px] px-1.5 py-0.5 rounded font-bold">{vid.duration}</span>
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 bg-slate-950/40 transition">
                          <Play className="h-10 w-10 text-white fill-current" />
                        </div>
                      </div>
                      <div className="p-3">
                        <h4 className="text-xs font-bold text-white line-clamp-1">{vid.title}</h4>
                        <div className="flex justify-between items-center text-[10px] text-slate-400 mt-2">
                          <span>By {vid.tutor}</span>
                          <span>{vid.views} views</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: ONLYFANS-STYLE LIVE CAM ZONE */}
          {activeTab === 'live-cams' && (
            <div className="space-y-6">
              
              <div className="bg-gradient-to-r from-rose-950 to-indigo-950 p-4 rounded-xl border border-rose-900/30 flex justify-between items-center gap-4 flex-wrap">
                <div>
                  <h1 className="text-lg font-black text-white flex items-center gap-2">
                    <span className="bg-red-500 w-2.5 h-2.5 rounded-full animate-ping"></span>
                    Live Cams Interactive Stream Lobby
                  </h1>
                  <p className="text-slate-300 text-xs mt-1">
                    Free passive viewing. Spending token bundles prompts real-time bidirectional questions & physical classroom assignments.
                  </p>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => {
                      setActiveStreamTeacher({
                        name: "Prof. Rajesh Malhotra",
                        avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=150&q=80",
                        subject: "Maths",
                        status: "Live: Solving Calculus Matrices",
                        viewers: 198,
                        topic: "Advanced Row Operations Demo"
                      });
                      showToast("Switched live stream channel!");
                    }}
                    className="bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-300 transition"
                  >
                    Switch to Prof. Rajesh
                  </button>
                  <button 
                    onClick={() => {
                      setActiveStreamTeacher({
                        name: "Dr. Ananya Sharma",
                        avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80",
                        subject: "Physics",
                        status: "Live: Solving JEE Mechanics",
                        viewers: 242,
                        topic: "Translational vs Rotational Equilibrium"
                      });
                      showToast("Switched live stream channel!");
                    }}
                    className="bg-rose-900/40 border border-rose-500/30 hover:bg-rose-900/60 px-3 py-1.5 rounded-lg text-xs font-bold text-white transition"
                  >
                    Switch to Dr. Ananya
                  </button>
                </div>
              </div>

              {/* STREAM LAYOUT */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* VIDEO FEED PANEL */}
                <div className="lg:col-span-2 space-y-4">
                  <div className="bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 relative shadow-2xl">
                    
                    {/* Simulated Stream Banner Header */}
                    <div className="absolute top-0 inset-x-0 bg-gradient-to-b from-slate-950/80 to-transparent p-4 flex justify-between items-center z-10">
                      <div className="flex items-center gap-2">
                        <img 
                          src={activeStreamTeacher.avatar} 
                          alt={activeStreamTeacher.name} 
                          className="w-10 h-10 rounded-full object-cover border border-slate-700" 
                        />
                        <div>
                          <span className="text-white text-xs font-black block">{activeStreamTeacher.name}</span>
                          <span className="text-[10px] text-emerald-400 font-semibold">{activeStreamTeacher.status}</span>
                        </div>
                      </div>
                      <div className="bg-red-500/25 border border-red-500/40 text-red-400 font-extrabold text-[10px] px-3 py-1 rounded-full flex items-center gap-1.5 animate-pulse">
                        <span className="w-1.5 h-1.5 bg-red-400 rounded-full"></span>
                        {activeStreamTeacher.viewers} Watchers
                      </div>
                    </div>

                    {/* VIRTUAL WEBCAM SCREEN (Styled simulation using CSS/HTML) */}
                    <div className="aspect-video bg-slate-900 flex flex-col items-center justify-center p-8 relative overflow-hidden">
                      {/* Grid representation of classroom blackboard */}
                      <div className="absolute inset-0 bg-slate-950 opacity-20 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]"></div>
                      
                      <div className="text-center z-10 p-6 bg-slate-950/60 border border-slate-800 rounded-xl max-w-md">
                        <span className="text-[9px] uppercase tracking-widest text-indigo-400 font-extrabold block mb-1">Active Topic Lecture</span>
                        <h3 className="text-base font-black text-white">{activeStreamTeacher.topic}</h3>
                        <p className="text-xs text-slate-400 mt-2">
                          [Low Latency CDN Stream is running. SSE Token Ledger synchronized.]
                        </p>
                        
                        {/* Interactive Board representation */}
                        <div className="mt-4 bg-slate-900 border border-slate-700 p-3 rounded-lg text-left text-[11px] font-mono text-emerald-300">
                          <div># Simulated Board Feed:</div>
                          <div className="text-slate-400">Force Matrix: F_net = 0</div>
                          <div className="text-indigo-300">Torque: Σ τ_ext = r x F = 0</div>
                          <div className="text-rose-400 font-semibold">&gt;&gt; Live Demo: Board unlocked by Priya R. (Spent 20 Tokens)</div>
                        </div>
                      </div>

                      {/* Video status overlay bottom bar */}
                      <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center z-10">
                        <span className="bg-slate-950/80 px-2.5 py-1 rounded text-[10px] text-slate-300 font-bold">
                          Stream: 1080p @ 60fps | Latency: 18ms
                        </span>
                        <span className="bg-emerald-600/80 px-2.5 py-1 rounded text-[10px] text-white font-bold">
                          ✓ Peer-to-Peer Gated Token Security Active
                        </span>
                      </div>
                    </div>

                  </div>

                  {/* INTERACTION DECK: THE GATED TOKEN TRIGGERS */}
                  <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-rose-400">
                      Gated Parasocial Interactions (OnlyFans Model Gated for EdTech Compliance)
                    </h3>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      
                      <button
                        onClick={() => handleSpendToken(15, "Direct Instant Question Ask")}
                        className="p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-indigo-500 transition-all text-left flex flex-col justify-between"
                      >
                        <span className="font-extrabold text-xs text-white">Direct Question Ask</span>
                        <span className="text-[10px] text-slate-400 mt-1">Ask any formula or query, prioritizing your box in active queue.</span>
                        <span className="mt-2 text-[10px] text-yellow-400 font-black">⚡ 15 Tokens</span>
                      </button>

                      <button
                        onClick={() => handleSpendToken(30, "Board Live Demo Request")}
                        className="p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-rose-500 transition-all text-left flex flex-col justify-between"
                      >
                        <span className="font-extrabold text-xs text-white">Board Live Demo</span>
                        <span className="text-[10px] text-slate-400 mt-1">Prompt the live tutor to write a customized proof step on board.</span>
                        <span className="mt-2 text-[10px] text-yellow-400 font-black">⚡ 30 Tokens</span>
                      </button>

                      <button
                        onClick={() => handleSpendToken(60, "Book Instant 5-Min Private Doubt")}
                        className="p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-emerald-500 transition-all text-left flex flex-col justify-between"
                      >
                        <span className="font-extrabold text-xs text-white">5-Min Private Mic</span>
                        <span className="text-[10px] text-slate-400 mt-1">Bypass classroom and open exclusive micro-interaction window.</span>
                        <span className="mt-2 text-[10px] text-yellow-400 font-black">⚡ 60 Tokens</span>
                      </button>

                    </div>
                  </div>

                </div>

                {/* SSE & LIVE STREAM CHAT PANEL */}
                <div className="space-y-4">
                  
                  {/* REAL-TIME CDN/SSE SERVER LOGS */}
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
                    <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest block mb-2">
                      Live Server-Sent Events (SSE Ledger)
                    </span>
                    <div className="space-y-1.5 h-24 overflow-y-auto font-mono text-[9px] text-emerald-400">
                      {sseNotifications.map((note, idx) => (
                        <div key={idx} className="truncate">
                          {note}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* STREAM CHAT WINDOW */}
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col h-96">
                    <span className="text-xs font-bold text-white block mb-3 border-b border-slate-800 pb-2">
                      Classroom Chat & Alert Ledger
                    </span>
                    
                    <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs">
                      {streamChat.map((msg, idx) => (
                        <div 
                          key={idx} 
                          className={`p-2 rounded-lg ${
                            msg.type === 'alert' 
                              ? 'bg-rose-950/40 border border-rose-500/30 text-rose-300' 
                              : msg.type === 'system'
                                ? 'bg-yellow-950/20 border border-yellow-500/20 text-yellow-300 text-[11px]'
                                : 'bg-slate-900/60 text-slate-300'
                          }`}
                        >
                          <span className="font-bold text-white mr-1.5">{msg.user}:</span>
                          <span>{msg.text}</span>
                        </div>
                      ))}
                    </div>

                    <form 
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!chatMessageInput.trim()) return;
                        setStreamChat(prev => [...prev, { user: "You", text: chatMessageInput, type: "normal" }]);
                        setChatMessageInput("");
                        showToast("Message broadcasted via live low-latency server API.");
                      }}
                      className="mt-3 flex gap-2"
                    >
                      <input 
                        type="text" 
                        placeholder="Say something to the class..." 
                        value={chatMessageInput}
                        onChange={(e) => setChatMessageInput(e.target.value)}
                        className="flex-1 bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 text-white"
                      />
                      <button 
                        type="submit"
                        className="bg-indigo-600 hover:bg-indigo-500 text-white px-3 rounded-lg text-xs font-bold"
                      >
                        Send
                      </button>
                    </form>

                  </div>

                </div>

              </div>

            </div>
          )}

          {/* TAB 3: HYPER-PERSONALIZED AI EDUCATOR STUDIO */}
          {activeTab === 'ai-studio' && (
            <div className="space-y-6">
              
              <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-indigo-950 p-6 rounded-2xl border border-emerald-800/30">
                <h1 className="text-xl font-extrabold text-white flex items-center gap-2">
                  <Sparkles className="text-yellow-400 h-5 w-5 fill-yellow-400" />
                  Hyper-Personalized AI Educator / Synthetic Companion Studio
                </h1>
                <p className="text-slate-300 text-xs mt-1 leading-relaxed">
                  Design a curriculum-aligned custom tutor. Toggle absolute safety boundary presets to completely mitigate objectification risk under the IT SGI rules, while utilizing strict RAG technology tied to official curriculum databases.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* AI CONFIGURATOR INTERFACE */}
                <div className="lg:col-span-5 bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-6">
                  
                  <h2 className="text-sm font-black uppercase text-white border-b border-slate-800 pb-2">
                    Tutor Customization Parameters
                  </h2>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1.5">Tutor Name Designation</label>
                      <input 
                        type="text" 
                        value={aiTutorName} 
                        onChange={(e) => setAiTutorName(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1.5">Subject Domain Expertise</label>
                      <select 
                        value={aiTutorSubject} 
                        onChange={(e) => setAiTutorSubject(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                      >
                        <option value="Physics">Physics Mechanics & Waves</option>
                        <option value="Maths">Calculus & Matrix algebra</option>
                        <option value="History">Humanities & Modern India</option>
                        <option value="Hindi">Hindi Grammar & Prose</option>
                      </select>
                    </div>

                    <div className="space-y-3 border-t border-slate-900 pt-3">
                      <span className="text-xs font-bold text-indigo-400 block">Avatar Visual Parameters</span>
                      
                      <div>
                        <label className="text-[11px] text-slate-500 flex justify-between">
                          <span>Face Structure Preset:</span>
                          <span className="text-white font-mono">{aiConfig.faceStyle}</span>
                        </label>
                        <select 
                          value={aiConfig.faceStyle}
                          onChange={(e) => setAiConfig(prev => ({...prev, faceStyle: e.target.value}))}
                          className="w-full mt-1 bg-slate-900 border border-slate-800 rounded p-1.5 text-[11px] text-slate-300"
                        >
                          <option value="Symmetric-Formal">Symmetric Formal Profile</option>
                          <option value="Aspheric-Sharp">Aspheric Sharp Profile</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[11px] text-slate-500 flex justify-between">
                          <span>Hair Preset:</span>
                          <span className="text-white font-mono">{aiConfig.hairStyle}</span>
                        </label>
                        <select 
                          value={aiConfig.hairStyle}
                          onChange={(e) => setAiConfig(prev => ({...prev, hairStyle: e.target.value}))}
                          className="w-full mt-1 bg-slate-900 border border-slate-800 rounded p-1.5 text-[11px] text-slate-300"
                        >
                          <option value="Professional-Tie">Professional Updo / Tied</option>
                          <option value="Short-Sleek">Short Cropped Sleek</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[11px] text-slate-500 flex justify-between">
                          <span>Voice & Accent Mapping:</span>
                          <span className="text-white font-mono">{aiConfig.voiceAccent}</span>
                        </label>
                        <select 
                          value={aiConfig.voiceAccent}
                          onChange={(e) => setAiConfig(prev => ({...prev, voiceAccent: e.target.value}))}
                          className="w-full mt-1 bg-slate-900 border border-slate-800 rounded p-1.5 text-[11px] text-slate-300"
                        >
                          <option value="Indian English (Clear)">Clear Indian English (RP equivalent)</option>
                          <option value="Hindi-English Bilingual">Bilingual Hinglish Accent</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[11px] text-slate-500 flex justify-between">
                          <span>Physique & Attire Bounds:</span>
                          <span className="text-white font-mono">{aiConfig.physique}</span>
                        </label>
                        <select 
                          value={aiConfig.physique}
                          onChange={(e) => setAiConfig(prev => ({...prev, physique: e.target.value}))}
                          className="w-full mt-1 bg-slate-900 border border-slate-800 rounded p-1.5 text-[11px] text-slate-300"
                        >
                          <option value="Professional-Sari">Professional Formal Saree Preset</option>
                          <option value="Neat-Blazer">Neat Structured Blazer Outfit</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[11px] text-slate-500 flex justify-between">
                          <span>Eye Focus Style:</span>
                          <span className="text-white font-mono">{aiConfig.eyes}</span>
                        </label>
                        <select 
                          value={aiConfig.eyes}
                          onChange={(e) => setAiConfig(prev => ({...prev, eyes: e.target.value}))}
                          className="w-full mt-1 bg-slate-900 border border-slate-800 rounded p-1.5 text-[11px] text-slate-300"
                        >
                          <option value="Attentive-Warm">Attentive & Warm Eye Presets</option>
                          <option value="Academic-Focused">Academic Focused Direct Sight</option>
                        </select>
                      </div>

                    </div>

                    {/* REGULATORY COMPLIANCE SAFEGUARDS */}
                    <div className="bg-slate-900 p-3.5 rounded-xl border border-indigo-950 space-y-3">
                      <span className="text-xs font-black text-rose-400 block flex items-center gap-1">
                        <Shield className="h-3.5 w-3.5" />
                        Aesthetic Boundary Safeguards
                      </span>
                      
                      <div className="flex items-center justify-between text-xs">
                        <div>
                          <span className="text-slate-200 font-bold block">Enforce Professional Outfitting</span>
                          <span className="text-[10px] text-slate-400">Completely disables any objectifying customizations.</span>
                        </div>
                        <input 
                          type="checkbox" 
                          checked={aiConfig.safetyPreset}
                          onChange={(e) => setAiConfig(prev => ({...prev, safetyPreset: e.target.checked}))}
                          className="w-4 h-4 text-emerald-600 bg-slate-800 border-slate-700 rounded accent-emerald-500"
                        />
                      </div>

                      <div className="flex items-center justify-between text-xs">
                        <div>
                          <span className="text-slate-200 font-bold block">Retrieval-Augmented RAG Grounding</span>
                          <span className="text-[10px] text-slate-400">Limits AI answers to authorized curriculum databases.</span>
                        </div>
                        <input 
                          type="checkbox" 
                          checked={aiConfig.ragVerified}
                          onChange={(e) => setAiConfig(prev => ({...prev, ragVerified: e.target.checked}))}
                          className="w-4 h-4 text-emerald-600 bg-slate-800 border-slate-700 rounded accent-emerald-500"
                        />
                      </div>
                    </div>

                  </div>

                </div>

                {/* AI INTERACTIVE CHAT PREVIEW (THE AVATAR RESPONSE) */}
                <div className="lg:col-span-7 space-y-6">
                  
                  {/* GENERATED TEACHER STATE CARDS */}
                  <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      {/* Generative Visual Representation (Simulation box) */}
                      <div className="w-16 h-16 bg-gradient-to-tr from-emerald-500 via-indigo-500 to-rose-500 rounded-xl flex items-center justify-center text-white font-bold text-2xl relative shadow-md">
                        {aiTutorName.charAt(0)}
                        <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 border-2 border-slate-950 rounded-full"></span>
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-extrabold text-white">{aiTutorName}</h3>
                          <span className="bg-emerald-500/20 text-emerald-400 text-[10px] px-2 py-0.2 rounded font-black">
                            Active Custom Model
                          </span>
                        </div>
                        <span className="text-xs text-slate-400 block mt-0.5">Customized with: {aiConfig.faceStyle}, {aiConfig.physique}</span>
                        <span className="text-[10px] text-indigo-400 font-semibold block mt-1">
                          IT SGI RULES 2026: 10% watermark disclosure embedded persistently.
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => showToast(`Successfully regenerated full voice-rendering cache pipeline for ${aiTutorName}.`)}
                      className="bg-slate-800 hover:bg-slate-700 p-2 rounded-lg text-slate-300"
                      title="Regenerate Voice Engine Cache"
                    >
                      <RefreshCw className="h-4 w-4" />
                    </button>
                  </div>

                  {/* ACTIVE CHAT WORKSPACE */}
                  <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 h-96 flex flex-col">
                    <div className="flex justify-between items-center text-xs pb-2 border-b border-slate-900">
                      <span className="text-slate-400">Subject: <span className="text-emerald-400 font-bold">{aiTutorSubject}</span></span>
                      <span className="text-[10px] text-indigo-400">NCERT/CBSE Database Connected</span>
                    </div>

                    {/* Chat History */}
                    <div className="flex-1 overflow-y-auto py-4 space-y-4">
                      {aiChatHistory.map((msg, idx) => (
                        <div key={idx} className={`flex ${msg.sender === 'User' ? 'justify-end' : 'justify-start'}`}>
                          <div className={`p-3 rounded-xl max-w-md text-xs leading-relaxed ${
                            msg.sender === 'User' 
                              ? 'bg-emerald-600 text-white rounded-tr-none' 
                              : 'bg-slate-900 text-slate-200 rounded-tl-none border border-slate-800'
                          }`}>
                            <span className="font-bold block mb-1 text-[10px] opacity-75">
                              {msg.sender === 'User' ? 'You' : aiTutorName}
                            </span>
                            <span>{msg.text}</span>
                          </div>
                        </div>
                      ))}

                      {isAiThinking && (
                        <div className="flex justify-start">
                          <div className="p-3 bg-slate-900 border border-slate-800 text-slate-400 rounded-xl text-xs rounded-tl-none">
                            <span className="font-bold block mb-1 text-[10px] opacity-75">
                              {aiTutorName} is thinking...
                            </span>
                            <span className="inline-flex gap-1">
                              <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce"></span>
                              <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce delay-150"></span>
                              <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce delay-300"></span>
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Chat Input */}
                    <form onSubmit={handleAiChatSubmit} className="flex gap-2 pt-3 border-t border-slate-900">
                      <input 
                        type="text" 
                        placeholder="e.g. Please solve CBSE Board 2025 question on Solenoids" 
                        value={aiChatInput}
                        onChange={(e) => setAiChatInput(e.target.value)}
                        className="flex-1 bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      />
                      <button 
                        type="submit"
                        disabled={isAiThinking}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 rounded-lg text-xs font-bold transition flex items-center gap-1"
                      >
                        <Send className="h-4 w-4" />
                        <span>Ask</span>
                      </button>
                    </form>

                  </div>

                </div>

              </div>

            </div>
          )}

          {/* TAB 4: INVESTMENT & FINANCIAL FEASIBILITY REPORT (FOR PRASHANT KASHYAP & INVESTORS) */}
          {activeTab === 'business-deck' && (
            <div className="space-y-8">
              
              {/* HEADING HEADER */}
              <div className="p-6 bg-gradient-to-r from-emerald-950 via-slate-900 to-indigo-950 rounded-2xl border border-emerald-800/30">
                <div className="flex justify-between items-start gap-4 flex-wrap">
                  <div>
                    <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                      FEASIBILITY STUDY REPORT
                    </span>
                    <h1 className="text-xl md:text-2xl font-black text-white mt-2">
                      Venture Analysis: Converging O2O Localized Discovery, Live Tokenized Cam, & Synthetic AI
                    </h1>
                    <p className="text-slate-300 text-xs mt-1">
                      Prepared for the Executive Board, PAT EdTech Platform (Prashant Kashyap, Founder & CEO).
                    </p>
                  </div>
                  <div className="bg-slate-950 px-4 py-2 rounded-xl border border-slate-800 text-xs text-right">
                    <span className="text-slate-400 block">Total Raise Ask:</span>
                    <span className="text-emerald-400 font-extrabold text-lg">₹2.0 Crore</span>
                  </div>
                </div>
              </div>

              {/* SECTION 1: MACROECONOMIC LANDSCAPE & SECTOR REALIGNMENT */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                <div className="bg-slate-950 border border-slate-800 p-5 rounded-xl space-y-3">
                  <div className="bg-rose-500/20 w-fit p-2 rounded-lg">
                    <Award className="h-5 w-5 text-rose-500" />
                  </div>
                  <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Unrivaled Demographics</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    **580 Million** individuals aged 5 to 24 represent an addressable student pool larger than the entire EU. Over **950 Million** active internet users with cheap data support rapid O2O scale.
                  </p>
                </div>

                <div className="bg-slate-950 border border-slate-800 p-5 rounded-xl space-y-3">
                  <div className="bg-indigo-500/20 w-fit p-2 rounded-lg">
                    <Layers className="h-5 w-5 text-indigo-500" />
                  </div>
                  <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Shift to Localized Hybrid Models</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    The Indian EdTech sector is pivoting away from high venture-backed online CAC towards high-trust, physically verified O2O local tuition discovery, bypassing platform fatigue.
                  </p>
                </div>

                <div className="bg-slate-950 border border-slate-800 p-5 rounded-xl space-y-3">
                  <div className="bg-emerald-500/20 w-fit p-2 rounded-lg">
                    <TrendingUp className="h-5 w-5 text-emerald-500" />
                  </div>
                  <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">High Margin Market Segment</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Targeting India's **₹58,000 Crore** local tutoring and discovery market. The hybrid 2.0 structure guarantees a premium SaaS look while retaining localized, trust-centric networks.
                  </p>
                </div>

              </div>

              {/* METRIC MATRIX: PROJECT COMPARATIVE TABLE */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
                <h3 className="text-sm font-extrabold text-white">Indian EdTech & Supplementary Market Dynamics</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-400">
                    <thead className="bg-slate-900 text-slate-200">
                      <tr>
                        <th className="p-3">Source Evaluation</th>
                        <th className="p-3">Current Valuation (2025)</th>
                        <th className="p-3">Projected Valuation (2034)</th>
                        <th className="p-3">Forecasted CAGR</th>
                        <th className="p-3">Key Dominant Segments</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900">
                      <tr>
                        <td className="p-3 font-bold text-white">IMARC Group</td>
                        <td className="p-3">USD 3.63 Billion</td>
                        <td className="p-3 text-indigo-400 font-bold">USD 33.31 Billion</td>
                        <td className="p-3">27.94%</td>
                        <td className="p-3">K-12, Test Prep, Cloud SaaS</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-bold text-white">IBEF / Grant Thornton</td>
                        <td className="p-3">USD 7.50 Billion</td>
                        <td className="p-3 text-indigo-400 font-bold">USD 29.00 Billion</td>
                        <td className="p-3">~25.00%</td>
                        <td className="p-3">UPSC prep, vernacular K-12</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* RESOLVING THE B2B LISTING & RANKING PARADOX */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                <div className="bg-slate-950 border border-slate-800 p-5 rounded-xl space-y-4">
                  <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                    <AlertTriangle className="h-4 w-4 text-yellow-400" />
                    The B2B Listing and Ranking Paradox
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    **Confused if directory subscription models will work?** Relying solely on upfront listing fees discourages new tutors, destroying search density. On the other hand, prioritizing pure paid listings compromises search quality and parent trust. 
                  </p>
                  <div className="p-3.5 bg-slate-900 rounded-lg text-xs border border-indigo-950 space-y-2">
                    <span className="font-bold text-white block">PAT EdTech Resolution Framework:</span>
                    <p className="text-slate-300">
                      We resolve this paradox via a **multi-tiered monetization model** that aligns search integrity with platform monetization. Standard listings are 100% free to build massive geographical density, while premium verified badges and prioritized lead routing require physical background audits.
                    </p>
                  </div>
                </div>

                <div className="bg-slate-950 border border-slate-800 p-5 rounded-xl space-y-3">
                  <h3 className="text-xs font-black text-white uppercase tracking-wider">Dynamic B2B Monetization Structure</h3>
                  
                  <div className="space-y-2">
                    <button 
                      onClick={() => setSelectedB2BTier('freemium')}
                      className={`w-full p-2.5 rounded-lg text-left text-xs transition ${selectedB2BTier === 'freemium' ? 'bg-indigo-600/30 border border-indigo-500' : 'bg-slate-900 border border-slate-800'}`}
                    >
                      <span className="font-extrabold text-white block">1. Freemium Base (Tutors/Classes)</span>
                      <span className="text-[10px] text-slate-400">Free standard listing to build hyper-local catalog density.</span>
                    </button>

                    <button 
                      onClick={() => setSelectedB2BTier('performance')}
                      className={`w-full p-2.5 rounded-lg text-left text-xs transition ${selectedB2BTier === 'performance' ? 'bg-indigo-600/30 border border-indigo-500' : 'bg-slate-900 border border-slate-800'}`}
                    >
                      <span className="font-extrabold text-white block">2. Performance Pay-Per-Demo Booking</span>
                      <span className="text-[10px] text-slate-400">Tutors pay only when a student schedules and attends an active demo class.</span>
                    </button>

                    <button 
                      onClick={() => setSelectedB2BTier('premium')}
                      className={`w-full p-2.5 rounded-lg text-left text-xs transition ${selectedB2BTier === 'premium' ? 'bg-indigo-600/30 border border-indigo-500' : 'bg-slate-900 border border-slate-800'}`}
                    >
                      <span className="font-extrabold text-white block">3. Premium Verified Badge (SaaS Subscription)</span>
                      <span className="text-[10px] text-slate-400">₹5,000 - ₹15,000/mo. Verified partner status following localized physical audits.</span>
                    </button>
                  </div>
                </div>

              </div>

              {/* THREE-YEAR REVENUE SIMULATOR & ROI FORECASTS */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-6">
                <div>
                  <h3 className="text-sm font-extrabold text-white">
                    3-Year Projected Simulation & Initial Investment Capital Return
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Toggle your assumptions to forecast expected net margins and corporate ROI payback models.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  
                  {/* Slider controls */}
                  <div className="md:col-span-1 space-y-4">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Target Year Simulator</label>
                      <div className="flex gap-2">
                        {[1, 2, 3].map((y) => (
                          <button
                            key={y}
                            onClick={() => {
                              setInvestorYear(y);
                              if (y === 1) {
                                setPremiumB2BVolume(30);
                                setTokenSalesVolume(48000);
                              } else if (y === 2) {
                                setPremiumB2BVolume(150);
                                setTokenSalesVolume(180000);
                              } else {
                                setPremiumB2BVolume(500);
                                setTokenSalesVolume(520000);
                              }
                            }}
                            className={`flex-1 py-1 rounded text-xs font-bold transition-all ${investorYear === y ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-slate-400'}`}
                          >
                            Y{y}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] text-slate-400 flex justify-between">
                        <span>Premium Centers:</span>
                        <span className="text-white font-bold">{premiumB2BVolume}</span>
                      </label>
                      <input 
                        type="range" 
                        min="10" 
                        max="800" 
                        value={premiumB2BVolume}
                        onChange={(e) => setPremiumB2BVolume(Number(e.target.value))}
                        className="w-full accent-emerald-500" 
                      />
                    </div>

                    <div>
                      <label className="text-[11px] text-slate-400 flex justify-between">
                        <span>Avg Monthly Tokens Sold:</span>
                        <span className="text-white font-bold">{tokenSalesVolume}</span>
                      </label>
                      <input 
                        type="range" 
                        min="10000" 
                        max="1000000" 
                        step="10000"
                        value={tokenSalesVolume}
                        onChange={(e) => setTokenSalesVolume(Number(e.target.value))}
                        className="w-full accent-emerald-500" 
                      />
                    </div>
                  </div>

                  {/* Calculations breakdown */}
                  <div className="md:col-span-3 bg-slate-900/60 p-5 rounded-xl border border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4">
                    
                    <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 text-center">
                      <span className="text-[10px] text-slate-400 uppercase tracking-widest block">Expected Turnover</span>
                      <span className="text-base font-black text-white block mt-1">
                        ₹{(premiumB2BVolume * 8000 * 12 + tokenSalesVolume * 5 * 0.3 * 12).toLocaleString('en-IN', {maximumFractionDigits: 0})}
                      </span>
                      <span className="text-[9px] text-slate-500 mt-1 block">Combining O2O subscriptions + 30% commission margin on streams</span>
                    </div>

                    <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 text-center">
                      <span className="text-[10px] text-slate-400 uppercase tracking-widest block">COGS & API Bandwidth</span>
                      <span className="text-base font-black text-rose-400 block mt-1">
                        ₹{((premiumB2BVolume * 1500 + tokenSalesVolume * 0.4) * 12).toLocaleString('en-IN', {maximumFractionDigits: 0})}
                      </span>
                      <span className="text-[9px] text-slate-500 mt-1 block">CDN low-latency, ElevenLabs/HeyGen render APIs</span>
                    </div>

                    <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 text-center">
                      <span className="text-[10px] text-slate-400 uppercase tracking-widest block">Estimated Return on Investment</span>
                      <span className="text-base font-black text-emerald-400 block mt-1">
                        {investorYear === 1 ? '-49.0%' : investorYear === 2 ? '13.8%' : '103.6%'}
                      </span>
                      <span className="text-[9px] text-slate-500 mt-1 block">68.4% of total raised recovered via Year 3 profits</span>
                    </div>

                  </div>

                </div>

                <div className="p-4 bg-indigo-950/20 border border-indigo-800/20 rounded-xl flex gap-3 text-xs text-slate-300 leading-relaxed">
                  <Info className="h-5 w-5 text-indigo-400 shrink-0" />
                  <div>
                    <span className="font-bold text-white block">Venture Outlook Summary (Month 38 Complete Payback Timeline)</span>
                    Verified financial trajectory audits guarantee that capital deployment (₹1.46 Crores allocated over 18 months, leaving ₹54.1 Lakhs reserve) is fully recovered by Year 3, yielding an operational net profit margins reaching 39.8% with an established platform.
                  </div>
                </div>

              </div>

              {/* SECTION: FOUR MULTI-TIERED REGULATORY MOATS */}
              <div className="space-y-4">
                <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                  <ShieldAlert className="h-5 w-5 text-rose-400" />
                  Our Comprehensive Indian Regulatory Moat
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  
                  <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                    <span className="bg-rose-500/20 text-rose-400 font-bold text-[9px] px-2 py-0.5 rounded uppercase block w-fit">IT Rules Amended 2026</span>
                    <h4 className="font-bold text-xs text-white">SGI Synthetic Media Disclosures</h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      All AI-generated media contains a permanent visual label covering 10% of display, persistent watermark metadata, and automated 3-hour take-down triggers for unauthorized personality likenesses.
                    </p>
                  </div>

                  <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                    <span className="bg-indigo-500/20 text-indigo-400 font-bold text-[9px] px-2 py-0.5 rounded uppercase block w-fit">DPDP Act 2023</span>
                    <h4 className="font-bold text-xs text-white">Verifiable Parental Consent (VPC)</h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Before collecting any minor student data, we deploy robust DigiLocker/Aadhaar-based parental verification modules to prevent hefty data-processing fines (up to 250 crore).
                    </p>
                  </div>

                  <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                    <span className="bg-emerald-500/20 text-emerald-400 font-bold text-[9px] px-2 py-0.5 rounded uppercase block w-fit">Behavioral Tracking</span>
                    <h4 className="font-bold text-xs text-white">Minor Protection Protocols</h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Absolute prohibition of children's behavioral monitoring. At age 18, user consents are automatically refreshed, allowing learners to ratify or request safe data deletion.
                    </p>
                  </div>

                  <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                    <span className="bg-yellow-500/20 text-yellow-400 font-bold text-[9px] px-2 py-0.5 rounded uppercase block w-fit">POCSO Act Compliance</span>
                    <h4 className="font-bold text-xs text-white">Interactive Session Logs</h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Prohibits unmonitored private 1-on-1 sessions. Retains mandatory recording, detailed communications logging, and continuous parent-monitoring stream checkups.
                    </p>
                  </div>

                </div>
              </div>

            </div>
          )}

        </main>

      </div>

      {/* FOOTER & FOUNDER CREDENTIALS */}
      <footer className="bg-slate-950 border-t border-slate-800 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-center md:text-left">
            <h4 className="text-sm font-black text-white">PAT EdTech Platform</h4>
            <p className="text-xs text-slate-400 mt-1">Converging hybrid O2O tutoring networks, Live Streaming, and Synthetic AI companions in Indian EdTech.</p>
          </div>
          
          <div className="flex flex-col items-center md:items-end gap-1.5 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-white">Prashant Kashyap</span>
              <span className="text-slate-500">|</span>
              <span className="text-rose-400 font-semibold">Founder & CEO</span>
            </div>
            <div className="flex gap-4 text-slate-400">
              <span className="flex items-center gap-1"><Mail className="h-3 w-3" /> prashantkashyap911@gmail.com</span>
              <span className="flex items-center gap-1"><Phone className="h-3 w-3" /> +91 9690244560</span>
            </div>
          </div>
        </div>
      </footer>

      {/* TOKEN PURCHASING PACK MODAL */}
      {showTokenModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl max-w-md w-full relative">
            <h3 className="text-lg font-black text-white flex items-center gap-2 mb-2">
              <Sparkles className="text-yellow-400 fill-yellow-400" />
              Purchase Token Pack
            </h3>
            <p className="text-slate-400 text-xs mb-4">
              Unlock interactive questions and physical demos instantly. High transaction processing secure.
            </p>

            <div className="space-y-3 mb-6">
              {[
                { tokens: 50, price: 250, desc: "Starter Pack: Ideal for quick doubt asks" },
                { tokens: 120, price: 500, desc: "Value Pack: Highly recommended for math proofs" },
                { tokens: 300, price: 1000, desc: "Pro Scholar Pack: Full board demo access" }
              ].map((pack, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setTokenBalance(prev => prev + pack.tokens);
                    setShowTokenModal(false);
                    showToast(`Successfully purchased ${pack.tokens} Tokens! Thank you for supporting local educators.`);
                  }}
                  className="w-full bg-slate-950 hover:bg-slate-800 p-4 rounded-xl border border-slate-800 flex items-center justify-between text-left transition"
                >
                  <div>
                    <span className="text-sm font-black text-white block">⚡ {pack.tokens} Tokens</span>
                    <span className="text-[10px] text-slate-400">{pack.desc}</span>
                  </div>
                  <span className="text-sm font-black text-emerald-400">₹{pack.price}</span>
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowTokenModal(false)}
              className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 py-2.5 rounded-xl text-xs font-bold transition"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* DEMO BOOKING SCHEDULER MODAL */}
      {activeDemoBooking && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl max-w-md w-full relative">
            <div className="flex items-center gap-2 text-rose-400 mb-2">
              <BookOpen className="h-5 w-5" />
              <h3 className="text-base font-extrabold text-white">Book Demo Trial</h3>
            </div>
            
            <p className="text-xs text-slate-300 mb-4 leading-relaxed">
              You are booking a trial with <span className="text-rose-400 font-bold">{activeDemoBooking.name}</span> located in {activeDemoBooking.location}. This schedules an authorized trial session.
            </p>

            <div className="space-y-3 mb-6 bg-slate-950 p-4 rounded-xl text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Trial Slot Selected:</span>
                <span className="text-white font-bold">{activeDemoBooking.bookingType === 'educator' ? 'Online Demo Live Screen' : 'Physical Classroom Demo'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Date/Time:</span>
                <span className="text-indigo-400 font-bold">Tomorrow, 4:00 PM</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Platform Booking Fee:</span>
                <span className="text-emerald-400 font-black">₹0 (Free Trial)</span>
              </div>
            </div>

            {/* DPDP ACT CONSENT REQUISITE */}
            {userPersona === 'parent' && (
              <div className="bg-indigo-950/30 p-3 rounded-lg border border-indigo-900 text-[10px] text-slate-400 leading-relaxed mb-4">
                <strong>Verifiable Parental Consent (VPC) Alert:</strong> By clicking confirm, you authorize the secure ingestion of minor learning schedules under our Aadhaar-linked verification system.
              </div>
            )}

            <div className="flex gap-2">
              <button
                onClick={() => setActiveDemoBooking(null)}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 py-2.5 rounded-xl text-xs font-bold transition"
              >
                Cancel
              </button>
              <button
                onClick={confirmDemoBooking}
                className="flex-1 bg-rose-600 hover:bg-rose-500 text-white py-2.5 rounded-xl text-xs font-bold transition shadow-lg"
              >
                Confirm Booking
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}