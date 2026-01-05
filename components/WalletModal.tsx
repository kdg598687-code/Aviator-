
import React, { useState } from 'react';
// Added Wallet to the imports from lucide-react
import { X, Copy, Check, Download, Info, ArrowUpRight, Landmark, User, CreditCard, ShieldCheck, QrCode, Zap, Sparkles, ChevronRight, Smartphone, Wallet } from 'lucide-react';
import { MIN_DEPOSIT, UPI_ID, FIRST_DEPOSIT_BONUS } from '../constants';

interface WalletModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab: 'DEPOSIT' | 'WITHDRAW';
  onBalanceUpdate: (amount: number) => void;
  currentBalance: number;
  isFirstTime: boolean;
}

const WalletModal: React.FC<WalletModalProps> = ({ onClose, initialTab, onBalanceUpdate, currentBalance, isFirstTime }) => {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [amount, setAmount] = useState(MIN_DEPOSIT);
  const [utr, setUtr] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [step, setStep] = useState(1);
  const [copied, setCopied] = useState(false);

  const copyUPI = () => {
    navigator.clipboard.writeText(UPI_ID);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDepositSubmit = () => {
    if (amount < MIN_DEPOSIT) { alert(`Minimum deposit is ₹${MIN_DEPOSIT}`); return; }
    if (utr.trim().length < 10) { alert("Please enter valid 12-digit UTR Ref Number"); return; }
    setIsProcessing(true);
    setTimeout(() => {
      onBalanceUpdate(amount);
      setIsProcessing(false);
      setStep(3);
    }, 2500);
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
      <div className="bg-[#1b1e22] w-full max-w-md rounded-[2.5rem] border border-white/5 shadow-2xl overflow-hidden flex flex-col max-h-[90vh] relative animate-in zoom-in duration-200">
        
        {/* Header with Balance */}
        <div className="p-6 border-b border-white/5 bg-[#1b1e22]">
           <div className="flex items-center justify-between mb-4">
             <div className="flex items-center gap-2">
               <Wallet className="w-5 h-5 text-red-500" />
               <h2 className="text-xl font-black italic tracking-tighter uppercase">Wallet</h2>
             </div>
             <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-all text-gray-500"><X className="w-5 h-5" /></button>
           </div>
           
           <div className="bg-black/40 rounded-2xl p-4 border border-white/5 flex items-center justify-between">
              <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Available Balance</span>
              <span className="text-2xl font-black text-green-400 tabular-nums">₹{currentBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
           </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex p-1.5 bg-[#0b0e11] mx-6 mt-6 rounded-xl border border-gray-800">
          <button onClick={() => { setActiveTab('DEPOSIT'); setStep(1); }} className={`flex-1 py-2.5 rounded-lg font-black text-[10px] uppercase transition-all ${activeTab === 'DEPOSIT' ? 'bg-red-600 text-white' : 'text-gray-500'}`}>Deposit</button>
          <button onClick={() => setActiveTab('WITHDRAW')} className={`flex-1 py-2.5 rounded-lg font-black text-[10px] uppercase transition-all ${activeTab === 'WITHDRAW' ? 'bg-red-600 text-white' : 'text-gray-500'}`}>Withdraw</button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
          {activeTab === 'DEPOSIT' ? (
            <div className="space-y-6">
              {step === 1 ? (
                <>
                  <div className="bg-[#252a30] p-6 rounded-2xl border border-white/5 space-y-4">
                    <div className="text-center">
                      <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Payment Method</p>
                      <h3 className="text-lg font-black italic text-white uppercase tracking-tight">UPI Express</h3>
                    </div>
                    
                    <div className="bg-[#0b0e11] p-4 rounded-xl border border-gray-800 flex items-center justify-between">
                       <span className="text-sm font-black italic text-red-500">{UPI_ID}</span>
                       <button onClick={copyUPI} className={`p-2 rounded-lg transition-all ${copied ? 'bg-green-600' : 'bg-[#252a30]'}`}>
                         {copied ? <Check className="w-4 h-4 text-white" /> : <Copy className="w-4 h-4 text-gray-400" />}
                       </button>
                    </div>
                    
                    <div className="bg-blue-500/10 p-3 rounded-lg border border-blue-500/20 text-center">
                       <p className="text-[9px] font-bold text-blue-100/70 leading-relaxed uppercase italic">Copy the ID above, pay in your UPI app, and return here.</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="relative">
                      <input type="number" value={amount} onChange={(e) => setAmount(parseFloat(e.target.value) || 0)} className="w-full bg-[#0b0e11] border border-gray-800 rounded-xl px-5 py-4 text-2xl font-black italic text-center" />
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-700 font-black italic text-lg">₹</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {[200, 500, 1000].map(v => <button key={v} onClick={() => setAmount(v)} className="bg-[#252a30] py-2 rounded-lg text-[9px] font-black border border-white/5">₹{v}</button>)}
                    </div>
                    <button onClick={() => setStep(2)} className="w-full bg-red-600 py-4 rounded-xl font-black italic shadow-lg shadow-red-900/20 flex items-center justify-center gap-2">I HAVE PAID <ChevronRight className="w-4 h-4" /></button>
                  </div>
                </>
              ) : step === 2 ? (
                <div className="space-y-6">
                   <div className="bg-[#252a30] p-6 rounded-2xl border border-white/5">
                      <p className="text-[10px] text-gray-400 font-black uppercase mb-4 text-center">Enter 12-Digit UTR Ref Number</p>
                      <input type="text" placeholder="Paste UTR Here" value={utr} onChange={(e) => setUtr(e.target.value)} className="w-full bg-[#0b0e11] border border-gray-800 rounded-xl px-4 py-4 text-xl font-black tracking-widest mb-6 text-center" />
                      <button onClick={handleDepositSubmit} disabled={isProcessing} className="w-full bg-red-600 py-4 rounded-xl font-black italic text-sm flex items-center justify-center gap-3">
                        {isProcessing ? <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div> : 'CONFIRM DEPOSIT'}
                      </button>
                   </div>
                   <button onClick={() => setStep(1)} className="w-full text-[9px] font-black text-gray-600 uppercase tracking-widest">Back to Payment Details</button>
                </div>
              ) : (
                <div className="text-center py-8 space-y-6 animate-in zoom-in">
                   <div className="w-20 h-20 bg-green-600/10 rounded-full flex items-center justify-center mx-auto border-2 border-green-600 shadow-xl">
                      <Check className="w-10 h-10 text-green-600" />
                   </div>
                   <div>
                     <h3 className="text-xl font-black italic tracking-tighter uppercase">Success!</h3>
                     <p className="text-[10px] text-gray-500 font-bold">Your balance has been updated.</p>
                   </div>
                   <button onClick={onClose} className="w-full bg-white text-black py-4 rounded-xl font-black italic">LET'S FLY!</button>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <div className="bg-red-500/5 border border-red-500/10 p-6 rounded-2xl flex flex-col items-center gap-2 text-center">
                 <Landmark className="w-8 h-8 text-red-500" />
                 <h3 className="text-lg font-black italic tracking-tighter uppercase">Bank Payout</h3>
                 <p className="text-[9px] font-black text-gray-600 uppercase tracking-widest">Withdrawals processed within 24h</p>
              </div>
              <div className="space-y-3">
                 <input type="text" placeholder="Bank Name" className="w-full bg-[#0b0e11] border border-gray-800 rounded-xl px-4 py-3.5 text-xs font-bold" />
                 <input type="text" placeholder="Account Number" className="w-full bg-[#0b0e11] border border-gray-800 rounded-xl px-4 py-3.5 text-xs font-bold" />
                 <input type="text" placeholder="IFSC Code" className="w-full bg-[#0b0e11] border border-gray-800 rounded-xl px-4 py-3.5 text-xs font-bold" />
                 <input type="number" placeholder="Amount (Min ₹500)" className="w-full bg-[#0b0e11] border border-gray-800 rounded-xl px-4 py-3.5 text-xs font-bold" />
                 <button className="w-full bg-red-600 py-4 rounded-xl font-black italic shadow-lg shadow-red-900/20 mt-4">SUBMIT WITHDRAWAL</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WalletModal;
