
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Wallet, Plane, History, Download, Upload, X, ChevronRight, Menu, Bell, Lock, Users, ShieldCheck, Mail, Globe, Award, Copy, Check, UserPlus, LogIn, Smartphone, Zap, Trophy, MessageSquare, Phone, User as UserIcon, Settings, Headphones, Info, ChevronDown, MessageCircle } from 'lucide-react';
import { GameState, HistoryItem, Bet } from './types';
import { MIN_DEPOSIT, MIN_BET, MAX_BET, START_DELAY, TICK_RATE, FIRST_DEPOSIT_BONUS } from './constants';
import GameCanvas from './components/GameCanvas';
import WalletModal from './components/WalletModal';
import PartnerModal from './components/PartnerModal';

interface User {
  phone: string;
  name: string;
  isFirstDeposit: boolean;
  refCode: string;
}

interface SimulatedBet {
  user: string;
  amount: number;
  multiplier?: number;
  cashedOut: boolean;
  timestamp: number;
}

const App: React.FC = () => {
  // --- User & Auth State ---
  const [user, setUser] = useState<User | null>(null);
  const [balance, setBalance] = useState<number>(0.00); // Initial balance is 0 as requested
  const [isAuthOpen, setIsAuthOpen] = useState(true);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [isLoadingAuth, setIsLoadingAuth] = useState(false);
  
  // --- Game Mechanics ---
  const [gameState, setGameState] = useState<GameState>('IDLE');
  const [multiplier, setMultiplier] = useState<number>(1.00);
  const [crashPoint, setCrashPoint] = useState<number>(0);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [countdown, setCountdown] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<'ALL' | 'MINE' | 'TOP'>('ALL');
  const [simulatedBets, setSimulatedBets] = useState<SimulatedBet[]>([]);

  // --- UI State ---
  const [isWalletOpen, setIsWalletOpen] = useState(false);
  const [isPartnerOpen, setIsPartnerOpen] = useState(false);
  const [walletTab, setWalletTab] = useState<'DEPOSIT' | 'WITHDRAW'>('DEPOSIT');
  const [showChat, setShowChat] = useState(false);

  // --- Betting Slots ---
  const [bet1, setBet1] = useState<Bet>({ amount: 10, isPlaced: false, cashedOut: false, autoCashOut: 2.0 });
  const [bet2, setBet2] = useState<Bet>({ amount: 10, isPlaced: false, cashedOut: false, autoCashOut: 2.0 });

  const timerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  // --- Auth Logic ---
  const handleAuth = () => {
    if (phoneNumber.length < 10) {
      alert("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (password.length < 4) {
      alert("Password must be at least 4 characters.");
      return;
    }
    
    setIsLoadingAuth(true);
    setTimeout(() => {
      setUser({ 
        phone: phoneNumber, 
        name: `User_${phoneNumber.slice(-4)}`, 
        isFirstDeposit: true, 
        refCode: 'AVI' + Math.floor(10000 + Math.random() * 90000)
      });
      setIsAuthOpen(false);
      setIsLoadingAuth(false);
    }, 1000);
  };

  // --- Game Mechanics ---
  const generateCrashPoint = () => {
    const random = Math.random();
    // Spribe algorithm feel: occasional instant crashes, mostly 1.2-2.0x
    const point = Math.max(1.00, 0.98 / (1 - random));
    return parseFloat(point.toFixed(2));
  };

  const startNextRound = useCallback(() => {
    const newCrashPoint = generateCrashPoint();
    setCrashPoint(newCrashPoint);
    setGameState('FLYING');
    setMultiplier(1.00);
    startTimeRef.current = Date.now();
    
    const names = ['Amit', 'Rajesh', 'Soniya', 'Vijay', 'Rahul', 'Priya', 'Arjun', 'Vikram', 'Anjali', 'Deepak', 'Sanjay', 'Karan', 'Pooja', 'Neha'];
    const newSimBets = names.sort(() => Math.random() - 0.5).slice(0, 12).map(name => ({
      user: name + "_" + Math.floor(Math.random() * 99),
      amount: [10, 50, 100, 200, 500, 1000][Math.floor(Math.random() * 6)],
      cashedOut: false,
      timestamp: Date.now()
    }));
    setSimulatedBets(newSimBets);
  }, []);

  const prepareRound = useCallback(() => {
    setGameState('STARTING');
    setCountdown(START_DELAY / 1000);
    let count = START_DELAY / 1000;
    const interval = setInterval(() => {
      count -= 1;
      setCountdown(count);
      if (count <= 0) {
        clearInterval(interval);
        startNextRound();
      }
    }, 1000);
  }, [startNextRound]);

  useEffect(() => {
    if (gameState === 'FLYING') {
      timerRef.current = setInterval(() => {
        const elapsed = (Date.now() - startTimeRef.current) / 1000;
        const currentMult = Math.pow(1.065, elapsed * 10);
        const formattedMult = parseFloat(currentMult.toFixed(2));

        if (formattedMult >= crashPoint) {
          setGameState('CRASHED');
          setMultiplier(crashPoint);
          setHistory(prev => [{ id: Math.random().toString(36).substr(2, 9), multiplier: crashPoint, time: Date.now() }, ...prev].slice(0, 15));
          
          setBet1(prev => ({ ...prev, isPlaced: false, cashedOut: false }));
          setBet2(prev => ({ ...prev, isPlaced: false, cashedOut: false }));
          
          if (timerRef.current) clearInterval(timerRef.current);
          setTimeout(prepareRound, 3000);
        } else {
          setMultiplier(formattedMult);
          
          if (bet1.isPlaced && !bet1.cashedOut && bet1.autoCashOut && formattedMult >= bet1.autoCashOut) {
            handleCashOut(1, formattedMult);
          }
          if (bet2.isPlaced && !bet2.cashedOut && bet2.autoCashOut && formattedMult >= bet2.autoCashOut) {
            handleCashOut(2, formattedMult);
          }

          setSimulatedBets(prev => prev.map(sb => {
            if (!sb.cashedOut && Math.random() < 0.03 && formattedMult > 1.2) {
              return { ...sb, cashedOut: true, multiplier: formattedMult };
            }
            return sb;
          }));
        }
      }, TICK_RATE) as unknown as number;
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [gameState, crashPoint, prepareRound, bet1, bet2]);

  useEffect(() => { prepareRound(); }, []);

  const handlePlaceBet = (slot: 1 | 2) => {
    const bet = slot === 1 ? bet1 : bet2;
    if (balance < bet.amount) {
      setWalletTab('DEPOSIT');
      setIsWalletOpen(true);
      return;
    }
    setBalance(prev => prev - bet.amount);
    if (slot === 1) setBet1(prev => ({ ...prev, isPlaced: true, cashedOut: false }));
    else setBet2(prev => ({ ...prev, isPlaced: true, cashedOut: false }));
  };

  const handleCashOut = (slot: 1 | 2, forceMultiplier?: number) => {
    const currentBet = slot === 1 ? bet1 : bet2;
    const targetMult = forceMultiplier || multiplier;
    if (gameState !== 'FLYING' || !currentBet.isPlaced || currentBet.cashedOut) return;

    const winAmount = currentBet.amount * targetMult;
    setBalance(prev => prev + winAmount);
    
    if (slot === 1) setBet1(prev => ({ ...prev, cashedOut: true, cashOutMultiplier: targetMult }));
    else setBet2(prev => ({ ...prev, cashedOut: true, cashOutMultiplier: targetMult }));
  };

  const updateBet = (slot: 1 | 2, updates: Partial<Bet>) => {
    if (slot === 1) setBet1(prev => ({ ...prev, ...updates }));
    else setBet2(prev => ({ ...prev, ...updates }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0b0e11] text-white selection:bg-red-500/30 font-inter">
      
      {/* --- Spribe Spyle Login --- */}
      {isAuthOpen && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-[#0b0e11] p-4">
          <div className="w-full max-w-[380px] bg-[#1b1e22] rounded-[2rem] p-8 border border-white/5 shadow-2xl">
             <div className="flex flex-col items-center">
                <div className="bg-red-600 p-4 rounded-2xl mb-4 shadow-xl shadow-red-900/40">
                  <Plane className="w-10 h-10 rotate-45 text-white" />
                </div>
                <h1 className="text-2xl font-black italic tracking-tighter mb-1 uppercase">AVIATOR</h1>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-8">Official Spribe Game</p>

                <div className="w-full space-y-4">
                   <div className="space-y-1">
                      <div className="relative">
                         <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">+91</div>
                         <input 
                           type="tel" 
                           maxLength={10}
                           placeholder="Enter Phone Number" 
                           value={phoneNumber}
                           onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
                           className="w-full bg-[#0b0e11] border border-gray-800 rounded-xl pl-14 pr-4 py-4 text-sm font-bold focus:border-red-500 transition-all outline-none" 
                         />
                      </div>
                   </div>

                   <input 
                     type="password" 
                     placeholder="Enter Password" 
                     value={password}
                     onChange={(e) => setPassword(e.target.value)}
                     className="w-full bg-[#0b0e11] border border-gray-800 rounded-xl px-5 py-4 text-sm font-bold focus:border-red-500 transition-all outline-none" 
                   />

                   <button 
                     onClick={handleAuth} 
                     disabled={isLoadingAuth}
                     className="w-full bg-red-600 hover:bg-red-700 py-4 rounded-xl font-black uppercase text-sm shadow-xl shadow-red-900/20 transition-all active:scale-95 disabled:opacity-50"
                   >
                     {isLoadingAuth ? "Logging in..." : "LOG IN"}
                   </button>
                   
                   <button className="w-full bg-[#252a30] hover:bg-gray-700 py-4 rounded-xl font-black uppercase text-sm border border-white/5 transition-all active:scale-95">
                     REGISTER
                   </button>
                </div>
                
                <p className="mt-8 text-[9px] text-gray-600 text-center font-bold uppercase leading-relaxed">
                  Provably Fair System • Secure Transactions
                </p>
             </div>
          </div>
        </div>
      )}

      {/* --- Premium Header --- */}
      <header className="flex items-center justify-between px-3 md:px-6 py-2 bg-[#1b1e22] border-b border-white/5 z-[100] sticky top-0">
        <div className="flex items-center gap-2">
          <button className="lg:hidden p-2 hover:bg-white/5 rounded-lg"><Menu className="w-5 h-5 text-gray-400" /></button>
          <div className="flex items-center gap-1.5">
            <div className="bg-red-600 p-1 rounded-md"><Plane className="w-4 h-4 rotate-45 text-white" /></div>
            <span className="text-lg font-black italic tracking-tighter hidden sm:inline">AVIATOR</span>
          </div>
          <div className="ml-4 flex items-center gap-2 px-2 py-1 bg-black/40 rounded-lg border border-white/5 cursor-pointer hover:bg-black/60 transition-all">
             <ShieldCheck className="w-3 h-3 text-green-500" />
             <span className="text-[10px] font-black uppercase text-gray-500 tracking-tighter">Provably Fair</span>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-full border border-white/5">
             <span className="text-green-400 font-black tabular-nums text-sm">₹{balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
             <div className="w-px h-3 bg-gray-800 mx-1"></div>
             <ChevronDown className="w-3 h-3 text-gray-500" />
          </div>
          
          <button 
            onClick={() => { setWalletTab('DEPOSIT'); setIsWalletOpen(true); }}
            className="bg-green-600 hover:bg-green-700 px-4 py-1.5 rounded-lg font-black text-[10px] uppercase shadow-lg shadow-green-900/20 flex items-center gap-2 transition-all"
          >
            <Download className="w-3 h-3" /> RECHARGE
          </button>
          
          <div className="w-px h-5 bg-gray-800 mx-1 hidden md:block"></div>
          <button onClick={() => setShowChat(!showChat)} className="p-2 text-gray-400 hover:text-white relative">
            <MessageCircle className="w-5 h-5" />
            <div className="absolute top-1 right-1 w-2 h-2 bg-red-600 rounded-full border-2 border-[#1b1e22]"></div>
          </button>
        </div>
      </header>

      {/* --- Main Game Arena --- */}
      <main className="flex-1 flex flex-col lg:flex-row p-2 md:p-4 gap-4 max-w-[1920px] mx-auto w-full relative overflow-hidden">
        
        {/* Statistics Panel (Spribe Spyle) */}
        <aside className="hidden lg:flex flex-col w-72 bg-[#1b1e22] rounded-2xl border border-white/5 overflow-hidden shadow-xl">
           <div className="flex border-b border-white/5">
             {['ALL', 'MINE', 'TOP'].map(t => (
               <button 
                 key={t} 
                 onClick={() => setActiveTab(t as any)} 
                 className={`flex-1 py-3 text-[9px] font-black tracking-widest transition-all ${activeTab === t ? 'text-white border-b-2 border-red-600 bg-red-600/5' : 'text-gray-500 hover:bg-white/5'}`}
               >
                 {t} BETS
               </button>
             ))}
           </div>
           
           <div className="flex-1 overflow-y-auto custom-scrollbar">
              <div className="flex justify-between px-3 py-2 text-[8px] font-black text-gray-600 uppercase border-b border-white/5 bg-[#1b1e22] sticky top-0 z-10">
                 <span>User</span><span>Bet</span><span>X</span><span>Payout</span>
              </div>
              <div className="space-y-0.5 p-1">
                 {simulatedBets.map((sb, i) => (
                   <div key={i} className={`flex items-center justify-between px-2 py-2 rounded-md text-[10px] font-bold ${sb.cashedOut ? 'bg-green-500/10' : 'bg-transparent'}`}>
                      <span className="w-20 truncate text-gray-400">{sb.user}</span>
                      <span className="text-gray-300">₹{sb.amount}</span>
                      <span className={`${sb.cashedOut ? 'text-green-400' : 'text-gray-700'}`}>{sb.multiplier ? `${sb.multiplier.toFixed(2)}x` : '-'}</span>
                      <span className="w-16 text-right text-green-400 font-black">{sb.cashedOut ? `₹${(sb.amount * (sb.multiplier || 1)).toFixed(0)}` : ''}</span>
                   </div>
                 ))}
              </div>
           </div>
           
           <div className="p-3 bg-black/20 border-t border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                <span className="text-[9px] font-black uppercase text-gray-500 tracking-tighter">2.4k Online</span>
              </div>
              <Info className="w-3 h-3 text-gray-600" />
           </div>
        </aside>

        {/* Game Canvas & Controls */}
        <div className="flex-1 flex flex-col gap-3 overflow-y-auto no-scrollbar">
          
          {/* Multiplier History Bar */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 shrink-0 px-1">
            {history.map(item => (
              <div key={item.id} className={`px-3 py-1 rounded-full text-[10px] font-bold border transition-all hover:scale-105 active:scale-95 cursor-pointer whitespace-nowrap ${
                item.multiplier >= 10 ? 'bg-pink-900/20 border-pink-500 text-pink-500' : 
                item.multiplier >= 2 ? 'bg-purple-900/20 border-purple-500 text-purple-400' : 
                'bg-blue-900/20 border-blue-500 text-blue-400'
              }`}>
                {item.multiplier.toFixed(2)}x
              </div>
            ))}
            {history.length === 0 && <div className="text-[10px] text-gray-700 font-black uppercase italic">Awaiting Flight...</div>}
          </div>

          {/* Game Window */}
          <div className="relative bg-[#121417] rounded-3xl border border-white/5 overflow-hidden min-h-[300px] flex-1 shadow-2xl">
            <GameCanvas gameState={gameState} multiplier={multiplier} countdown={countdown} />
            
            {/* Center Multiplier */}
            {(gameState === 'FLYING' || gameState === 'CRASHED') && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                <div className="flex flex-col items-center">
                   <h1 className={`text-7xl md:text-[9rem] font-black italic tracking-tighter leading-none select-none transition-transform duration-300 ${gameState === 'CRASHED' ? 'text-red-600 scale-110' : 'text-white'}`}>
                     {multiplier.toFixed(2)}x
                   </h1>
                </div>
              </div>
            )}

            {/* Flew Away Visual */}
            {gameState === 'CRASHED' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 backdrop-blur-sm z-20">
                <h2 className="text-red-600 text-2xl md:text-3xl font-black italic uppercase tracking-[0.3em] mb-2 drop-shadow-[0_0_15px_rgba(220,38,38,0.4)]">FLEW AWAY!</h2>
                <span className="text-gray-500 text-[9px] font-black uppercase tracking-widest animate-pulse">Wait for next round</span>
              </div>
            )}

            {/* Provably Fair Settings Button */}
            <button className="absolute bottom-4 right-4 p-2 bg-black/40 hover:bg-black/60 rounded-full border border-white/5 transition-all">
              <Settings className="w-4 h-4 text-gray-500" />
            </button>
          </div>

          {/* Dual Bet Controls */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pb-4">
             <BetPanel 
               slot={1} bet={bet1} gameState={gameState} multiplier={multiplier} balance={balance}
               onPlace={() => handlePlaceBet(1)} onCashOut={() => handleCashOut(1)}
               onUpdate={(u) => updateBet(1, u)}
             />
             <BetPanel 
               slot={2} bet={bet2} gameState={gameState} multiplier={multiplier} balance={balance}
               onPlace={() => handlePlaceBet(2)} onCashOut={() => handleCashOut(2)}
               onUpdate={(u) => updateBet(2, u)}
             />
          </div>
        </div>
      </main>

      {/* --- App Modals --- */}
      {isWalletOpen && (
        <WalletModal 
          isOpen={isWalletOpen} 
          onClose={() => setIsWalletOpen(false)} 
          initialTab={walletTab} 
          onBalanceUpdate={(amt) => setBalance(prev => prev + amt)} 
          currentBalance={balance}
          isFirstTime={user?.isFirstDeposit || false} 
        />
      )}
      {isPartnerOpen && (
        <PartnerModal 
          isOpen={isPartnerOpen} 
          onClose={() => setIsPartnerOpen(false)} 
          refCode={user?.refCode || 'AVIPRO'} 
        />
      )}
      
      {/* Mobile Footer Bar */}
      <footer className="md:hidden bg-[#1b1e22] border-t border-white/5 p-2 flex items-center justify-around fixed bottom-0 left-0 right-0 z-[200]">
         <button className="flex flex-col items-center gap-0.5 text-red-500">
           <Plane className="w-5 h-5 rotate-45" />
           <span className="text-[8px] font-black uppercase">Flight</span>
         </button>
         <button onClick={() => { setWalletTab('DEPOSIT'); setIsWalletOpen(true); }} className="flex flex-col items-center gap-0.5 text-gray-500">
           <Wallet className="w-5 h-5" />
           <span className="text-[8px] font-black uppercase tracking-tighter">Wallet</span>
         </button>
         <button onClick={() => setIsPartnerOpen(true)} className="flex flex-col items-center gap-0.5 text-gray-500">
           <Users className="w-5 h-5" />
           <span className="text-[8px] font-black uppercase tracking-tighter">Invite</span>
         </button>
         <button className="flex flex-col items-center gap-0.5 text-gray-500">
           <Headphones className="w-5 h-5" />
           <span className="text-[8px] font-black uppercase tracking-tighter">Support</span>
         </button>
      </footer>
    </div>
  );
};

// --- Bet Panel Subcomponent ---
interface BetPanelProps {
  slot: 1 | 2; bet: Bet; gameState: GameState; multiplier: number; balance: number;
  onPlace: () => void; onCashOut: () => void; onUpdate: (u: Partial<Bet>) => void;
}

const BetPanel: React.FC<BetPanelProps> = ({ slot, bet, gameState, multiplier, onPlace, onCashOut, onUpdate, balance }) => {
  const isFlying = gameState === 'FLYING';
  const isCrashed = gameState === 'CRASHED';
  const canPlace = gameState === 'STARTING' || gameState === 'IDLE' || isCrashed;
  const [activeMode, setActiveMode] = useState<'BET' | 'AUTO'>('BET');

  return (
    <div className="bg-[#1b1e22] p-4 rounded-2xl border border-white/5 flex flex-col gap-3 shadow-lg">
       <div className="flex items-center justify-center bg-[#0b0e11] p-0.5 rounded-lg w-fit mx-auto border border-white/5">
          <button onClick={() => setActiveMode('BET')} className={`px-4 py-1.5 rounded-md text-[9px] font-black transition-all ${activeMode === 'BET' ? 'bg-[#252a30] text-white shadow-sm' : 'text-gray-600'}`}>BET</button>
          <button onClick={() => setActiveMode('AUTO')} className={`px-4 py-1.5 rounded-md text-[9px] font-black transition-all ${activeMode === 'AUTO' ? 'bg-red-600 text-white shadow-sm' : 'text-gray-600'}`}>AUTO</button>
       </div>

       <div className="flex gap-3 h-24 md:h-32">
          <div className="flex-1 flex flex-col gap-2">
             <div className="relative flex-1">
                <input 
                  type="number" 
                  value={bet.amount} 
                  onChange={(e) => onUpdate({ amount: Math.max(0, parseInt(e.target.value) || 0) })}
                  disabled={bet.isPlaced}
                  className="w-full h-full bg-[#0b0e11] border border-white/5 rounded-xl px-4 text-xl font-black italic focus:border-red-500 outline-none text-center" 
                />
             </div>
             <div className="grid grid-cols-4 gap-1">
                {[10, 100, 500, 1000].map(v => (
                  <button key={v} disabled={bet.isPlaced} onClick={() => onUpdate({ amount: v })} className="bg-[#252a30] py-1.5 rounded-md text-[8px] font-black border border-white/5 hover:bg-gray-700 transition-all">₹{v}</button>
                ))}
             </div>
             {activeMode === 'AUTO' && (
               <div className="absolute -top-1 right-2 bg-red-600/10 border border-red-500/20 px-2 py-1 rounded-full flex items-center gap-1">
                 <span className="text-[7px] font-black uppercase text-red-500">Auto X:</span>
                 <input type="number" step="0.1" value={bet.autoCashOut} onChange={(e) => onUpdate({ autoCashOut: parseFloat(e.target.value) || 1.1 })} className="bg-transparent w-8 text-[7px] font-black outline-none text-center text-white" />
               </div>
             )}
          </div>

          <div className="flex-[1.2]">
            {!bet.isPlaced ? (
              <button 
                onClick={onPlace} 
                disabled={!canPlace || balance < bet.amount}
                className="w-full h-full bg-gradient-to-b from-green-500 to-green-700 hover:from-green-400 hover:to-green-600 rounded-2xl flex flex-col items-center justify-center shadow-lg shadow-green-900/30 disabled:grayscale disabled:opacity-30 transition-all active:scale-95"
              >
                <span className="text-xl md:text-2xl font-black italic">BET</span>
                <span className="text-[10px] font-black opacity-60 uppercase">₹{bet.amount}</span>
              </button>
            ) : bet.cashedOut ? (
              <div className="w-full h-full bg-[#0b0e11] rounded-2xl flex flex-col items-center justify-center border border-green-500/20 shadow-inner">
                 <span className="text-[9px] font-black text-gray-600 uppercase tracking-widest mb-1">WINNER</span>
                 <span className="text-xl md:text-2xl font-black text-green-400 italic">₹{(bet.amount * (bet.cashOutMultiplier || 1)).toFixed(1)}</span>
              </div>
            ) : isFlying ? (
              <button 
                onClick={() => onCashOut()}
                className="w-full h-full bg-gradient-to-b from-red-500 to-red-700 hover:from-red-400 hover:to-red-600 rounded-2xl flex flex-col items-center justify-center shadow-lg shadow-red-900/40 animate-pulse active:scale-95 transition-all"
              >
                <span className="text-lg md:text-xl font-black italic leading-none">CASH OUT</span>
                <span className="text-[9px] font-black opacity-90 uppercase mt-1 tracking-tight">₹{(bet.amount * multiplier).toFixed(1)}</span>
              </button>
            ) : (
              <button 
                onClick={() => onUpdate({ isPlaced: false })}
                className="w-full h-full bg-gradient-to-b from-red-600 to-red-800 rounded-2xl flex flex-col items-center justify-center shadow-lg animate-pulse active:scale-95 transition-all"
              >
                <span className="text-lg md:text-xl font-black italic leading-none">CANCEL</span>
                <span className="text-[9px] font-black opacity-70 uppercase mt-1 tracking-widest">Waiting...</span>
              </button>
            )}
          </div>
       </div>
    </div>
  );
};

export default App;
