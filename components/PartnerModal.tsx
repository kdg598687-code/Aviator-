
import React, { useState } from 'react';
import { X, Users, Globe, Award, Copy, Check, TrendingUp, DollarSign, Zap, Crown } from 'lucide-react';

interface PartnerModalProps {
  isOpen: boolean;
  onClose: () => void;
  refCode: string;
}

const PartnerModal: React.FC<PartnerModalProps> = ({ onClose, refCode }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(`https://aviator-pro-web.com/ref?id=${refCode}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/98 backdrop-blur-2xl">
      <div className="bg-[#1b1e22] w-full max-w-xl rounded-[3.5rem] border border-white/5 shadow-[0_0_100px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col max-h-[92vh] animate-in slide-in-from-top duration-500">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between p-10 border-b border-white/5 bg-[#1b1e22]">
           <div>
             <h2 className="text-3xl font-black italic text-white uppercase tracking-tighter">PARTNER HUB</h2>
             <span className="text-[10px] font-black text-yellow-500 tracking-[0.5em] uppercase flex items-center gap-2">
               <Crown className="w-3 h-3" /> Certified Agent Program
             </span>
           </div>
           <button onClick={onClose} className="p-4 bg-[#0b0e11] hover:bg-yellow-500/10 rounded-2xl transition-all group border border-gray-800">
             <X className="w-6 h-6 text-gray-500 group-hover:text-yellow-500" />
           </button>
        </div>

        <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
          <div className="space-y-10">
            {/* Real-time Earnings Dashboard */}
            <div className="grid grid-cols-2 gap-5">
              <div className="bg-[#252a30] p-8 rounded-[2rem] border border-gray-800 text-center space-y-2 shadow-xl group hover:border-blue-500/30 transition-all">
                 <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Active Referrals</p>
                 <p className="text-4xl font-black text-white italic group-hover:scale-110 transition-transform">124</p>
                 <div className="flex justify-center pt-2">
                   <div className="px-2 py-0.5 bg-blue-500/10 rounded-full text-[8px] font-black text-blue-500 uppercase tracking-tighter">Level: Bronze</div>
                 </div>
              </div>
              <div className="bg-[#252a30] p-8 rounded-[2rem] border border-gray-800 text-center space-y-2 shadow-xl group hover:border-green-500/30 transition-all">
                 <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Commissions</p>
                 <p className="text-4xl font-black text-green-500 italic group-hover:scale-110 transition-transform">₹8.4k</p>
                 <div className="flex justify-center pt-2">
                   <div className="px-2 py-0.5 bg-green-500/10 rounded-full text-[8px] font-black text-green-500 uppercase tracking-tighter">Payout: Pending</div>
                 </div>
              </div>
            </div>

            {/* Sharing Tools */}
            <div className="space-y-5">
              <label className="text-[11px] font-black text-gray-500 uppercase tracking-[0.3em] block text-center">Your Exclusive Agent Link</label>
              <div className="flex flex-col gap-3">
                <div className="bg-[#0b0e11] border border-gray-800 rounded-2xl px-6 py-5 text-sm font-bold text-gray-400 italic text-center select-all">
                  aviator-pro.com/ref?agent_id={refCode}
                </div>
                <button 
                  onClick={handleCopy}
                  className={`w-full py-5 rounded-[1.5rem] font-black italic text-lg flex items-center justify-center gap-3 transition-all active:scale-95 shadow-xl ${copied ? 'bg-green-600 text-white' : 'bg-yellow-600 text-black shadow-yellow-900/20'}`}
                >
                  {copied ? <Check className="w-6 h-6" /> : <Copy className="w-6 h-6" />}
                  {copied ? 'LINK COPIED' : 'COPY RECRUITMENT LINK'}
                </button>
              </div>
            </div>

            {/* Program Tiers */}
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <Award className="w-5 h-5 text-yellow-500" />
                <h4 className="text-[11px] font-black text-gray-300 uppercase tracking-[0.2em]">Agent Rank Rewards</h4>
              </div>
              <div className="space-y-4">
                 {[
                   { name: 'Rookie Agent', req: '5 Invites', bonus: '5% Comm.', color: 'text-orange-400', bg: 'bg-orange-900/10' },
                   { name: 'Elite Partner', req: '25 Invites', bonus: '12% Comm.', color: 'text-gray-300', bg: 'bg-gray-400/10' },
                   { name: 'Global Director', req: '100 Invites', bonus: '25% RevShare', color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
                 ].map((lvl, i) => (
                   <div key={i} className={`flex items-center justify-between p-6 ${lvl.bg} rounded-[2rem] border border-white/5 hover:border-white/10 transition-all`}>
                      <div className="flex items-center gap-4">
                        <div className={`w-3 h-3 rounded-full ${lvl.color.replace('text', 'bg')}`}></div>
                        <div>
                          <p className={`text-base font-black italic tracking-tight ${lvl.color}`}>{lvl.name}</p>
                          <p className="text-[9px] font-bold text-gray-600 uppercase tracking-widest">{lvl.req} required</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-black text-white italic leading-none">{lvl.bonus}</p>
                        <p className="text-[8px] font-black text-gray-500 uppercase tracking-tighter">Lifetime Passive</p>
                      </div>
                   </div>
                 ))}
              </div>
            </div>

            {/* Partnership Info */}
            <div className="bg-blue-600/10 border border-blue-500/20 p-6 rounded-[2rem] flex gap-5">
              <Zap className="w-8 h-8 text-blue-500 shrink-0" />
              <div>
                <h5 className="text-xs font-black text-blue-400 uppercase tracking-widest mb-1">Instant Payouts</h5>
                <p className="text-[10px] text-blue-100/60 leading-relaxed font-medium">
                  Commissions are settled in real-time. Invite your network and earn every time they play. Withdrawal for partners is processed every Sunday at 00:00 UTC.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer Paging */}
        <div className="p-8 bg-[#1b1e22] text-center">
           <p className="text-[9px] font-black text-gray-700 uppercase tracking-[0.5em]">Aviator Pro Certified Partnership v4.2</p>
        </div>
      </div>
    </div>
  );
};

export default PartnerModal;
