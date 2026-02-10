
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getCollection, removeFromCollection, updateCollectionItem, addToCollection } from '../services/dbService';
import { CollectionItem } from '../types';
import { 
  ChevronLeftIcon, 
  TrashIcon, 
  ArrowTopRightOnSquareIcon, 
  MagnifyingGlassPlusIcon,
  XMarkIcon,
  PencilSquareIcon,
  GlobeAltIcon,
  ShieldCheckIcon,
  InformationCircleIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';
import { OFFICIAL_SITE_SEARCH } from '../constants.tsx';

const Details: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState<CollectionItem | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isImageExpanded, setIsImageExpanded] = useState(false);

  useEffect(() => {
    const found = getCollection().find(i => i.id === id);
    if (found) {
      setItem(found);
    }
  }, [id]);

  if (!item) return <div className="p-10 text-center text-slate-500 font-bold uppercase tracking-widest pt-20">Loading Card...</div>;

  const confirmDelete = () => {
    removeFromCollection(item.id);
    navigate('/collection');
  };

  const updateQuantity = (delta: number) => {
    if (!item) return;
    const updated = { ...item, quantity: Math.max(1, item.quantity + delta) };
    setItem(updated);
    updateCollectionItem(updated);
  };

  const getColorClasses = (colors?: string[]) => {
    if (!colors || colors.length === 0) return 'bg-slate-700 text-slate-300';
    const mainColor = colors[0].toLowerCase();
    if (mainColor.includes('red')) return 'bg-red-600 text-white shadow-red-900/40';
    if (mainColor.includes('green')) return 'bg-emerald-600 text-white shadow-emerald-900/40';
    if (mainColor.includes('blue')) return 'bg-blue-600 text-white shadow-blue-900/40';
    if (mainColor.includes('purple')) return 'bg-purple-600 text-white shadow-purple-900/40';
    if (mainColor.includes('black')) return 'bg-zinc-900 text-white border border-white/10 shadow-black';
    if (mainColor.includes('yellow')) return 'bg-amber-400 text-slate-950 shadow-amber-900/40';
    return 'bg-slate-700 text-white';
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 relative selection:bg-rose-500 selection:text-white">
      {/* Mobile-Native Top Bar */}
      <header className="px-5 py-4 safe-top flex justify-between items-center bg-black/40 backdrop-blur-xl border-b border-white/5 sticky top-0 z-50">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-slate-400 hover:text-white active:scale-90 transition-all">
          <ChevronLeftIcon className="w-6 h-6 stroke-[2.5]" />
        </button>
        <div className="text-center">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-0.5 leading-none">ID #{item.card_code}</p>
          <h2 className="font-bold text-xs text-white opacity-80 uppercase tracking-tighter">Collection Database</h2>
        </div>
        <button onClick={() => setShowDeleteModal(true)} className="p-2 -mr-2 text-rose-500/50 hover:text-rose-500 active:scale-90 transition-all">
          <TrashIcon className="w-5 h-5" />
        </button>
      </header>

      <div className="flex-grow animate-in fade-in slide-in-from-bottom-8 duration-700">
        {/* Card Visual Hero Section */}
        <div className="relative pt-8 pb-14 px-6 bg-gradient-to-b from-slate-900/50 to-slate-950 flex flex-col items-center">
          <div 
            onClick={() => setIsImageExpanded(true)}
            className="relative w-full max-w-[220px] aspect-[3/4] group cursor-zoom-in z-10"
          >
            <div className="absolute -inset-12 bg-rose-500/5 blur-[100px] rounded-full opacity-60 group-hover:opacity-100 transition-all"></div>
            <div className="relative h-full bg-slate-900 rounded-[14px] overflow-hidden border border-white/10 shadow-[0_35px_70px_-15px_rgba(0,0,0,0.95)] transform transition-all group-hover:-translate-y-2">
              {item.thumbnail ? (
                <img src={item.thumbnail} className="w-full h-full object-cover" alt={item.card_name} />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-slate-800">
                   <ShieldCheckIcon className="w-16 h-16 opacity-5" />
                </div>
              )}
              <div className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-md p-2.5 rounded-full border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity">
                <MagnifyingGlassPlusIcon className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>
          <div className="mt-8 px-4 py-1.5 rounded-full bg-slate-900/80 border border-white/5 shadow-inner">
             <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.4em] flex items-center gap-2">
               Tap to enlarge view
             </p>
          </div>
        </div>

        {/* Official Style Card Details */}
        <div className="px-6 pb-40 space-y-12">
          
          {/* Main Titles */}
          <div className="space-y-4">
             <div className="flex flex-wrap items-center gap-2">
                <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase shadow-lg ${getColorClasses(item.color)}`}>
                   {item.color?.join(' / ') || 'N/A'}
                </span>
                <span className="bg-slate-900 text-slate-400 px-4 py-1.5 rounded-full text-[10px] font-black border border-white/5 uppercase">
                   {item.rarity}
                </span>
             </div>
             <h1 className="text-4xl font-black text-white leading-[1.1] tracking-tight">{item.card_name}</h1>
             <div className="flex items-center gap-2 text-slate-500 font-bold text-xs uppercase tracking-wide">
                <ShieldCheckIcon className="w-4 h-4 text-emerald-500" />
                <span>{item.features || 'Standard Edition'}</span>
             </div>
          </div>

          {/* Core Stats Panel (Official-like Grid) */}
          <div className="grid grid-cols-2 gap-3">
             <StatCard label="Cost / Life" value={item.cost_life || '--'} />
             <StatCard label="Attribute" value={item.attribute || '--'} />
             <StatCard label="Power" value={item.power || '--'} highlight />
             <StatCard label="Counter" value={item.counter || '--'} />
          </div>

          {/* Effect Text (Official Layout) */}
          <div className="space-y-4">
             <div className="flex items-center gap-2 px-1">
                <InformationCircleIcon className="w-5 h-5 text-rose-500" />
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em]">Ability & Effects</h4>
             </div>
             <div className="bg-slate-900/60 p-7 rounded-[32px] border border-white/5 shadow-inner relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-1 h-full bg-rose-600/30 group-hover:bg-rose-500 transition-colors"></div>
                <p className="text-slate-300 text-sm font-medium leading-[1.7] italic whitespace-pre-wrap">
                  {item.effect || "This card version has no special abilities or text."}
                </p>
             </div>
          </div>

          {/* Market Intelligence (Outlier-Free Pricing) */}
          <div className="space-y-5">
            <div className="flex items-center justify-between px-1">
               <div className="flex items-center gap-2">
                  <ChartBarIcon className="w-5 h-5 text-emerald-500" />
                  <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em]">Market Performance</h4>
               </div>
               <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500/10 rounded-full border border-emerald-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="text-[8px] text-emerald-500 font-black uppercase">Outliers Removed</span>
               </div>
            </div>
            
            <div className="bg-gradient-to-br from-slate-900 to-slate-950 rounded-[40px] border border-white/10 p-8 space-y-8 shadow-2xl overflow-hidden relative">
              <div className="text-center relative z-10">
                 <p className="text-slate-500 text-[10px] uppercase font-black tracking-[0.5em] mb-3 opacity-60">Realistic Median (THB)</p>
                 <h3 className="text-7xl font-black text-white tracking-tighter">฿{item.priceHistory.median.toLocaleString()}</h3>
                 <p className="mt-3 text-[10px] text-emerald-400 font-bold uppercase tracking-widest opacity-80">Calculated from {item.priceHistory.sources.length} sources</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4 relative z-10">
                <div className="bg-white/5 p-5 rounded-3xl border border-white/5 text-center">
                  <span className="text-[9px] text-slate-500 uppercase font-black tracking-widest block mb-1">Market High</span>
                  <span className="text-2xl font-black text-white">฿{item.priceHistory.high.toLocaleString()}</span>
                  <span className="text-[8px] text-slate-600 block mt-1 uppercase font-bold">Top Realistic Bid</span>
                </div>
                <div className="bg-white/5 p-5 rounded-3xl border border-white/5 text-center">
                  <span className="text-[9px] text-slate-500 uppercase font-black tracking-widest block mb-1">Fast Sale</span>
                  <span className="text-2xl font-black text-amber-500">฿{item.priceHistory.quickSale.toLocaleString()}</span>
                  <span className="text-[8px] text-slate-600 block mt-1 uppercase font-bold">Recommended Lqd.</span>
                </div>
              </div>

              {/* Verified Sources Labeling */}
              <div className="pt-6 border-t border-white/5 text-center relative z-10">
                <p className="text-[9px] font-black text-slate-600 uppercase tracking-[0.2em] mb-4">Integrated Market Sources</p>
                <div className="flex flex-wrap justify-center gap-2">
                   {item.priceHistory.sources.map((s, idx) => (
                     <span key={idx} className="bg-black/50 text-[10px] font-bold text-slate-400 px-3.5 py-1.5 rounded-full border border-white/5">
                       {s}
                     </span>
                   ))}
                </div>
              </div>
            </div>
            <p className="text-[9px] text-slate-600 font-medium px-2 italic text-center">
               * Our AI algorithm automatically filters out anomalous pricing (outliers) to ensure data accuracy.
            </p>
          </div>

          {/* Action Footer */}
          <div className="pt-4 flex flex-col gap-4">
             <div className="flex items-center justify-between bg-slate-900/40 p-6 rounded-[32px] border border-white/5">
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-600 uppercase font-black tracking-widest mb-1">In Inventory</span>
                  <span className="text-3xl font-black text-white leading-none">{item.quantity} units</span>
                </div>
                <div className="flex items-center bg-black/60 p-2 rounded-2xl border border-white/5 shadow-xl">
                  <button onClick={() => updateQuantity(-1)} className="w-12 h-12 flex items-center justify-center bg-slate-800 rounded-xl text-2xl font-black hover:bg-slate-700 active:scale-90 transition-all text-white">-</button>
                  <div className="w-12 text-center font-black text-lg text-rose-500">{item.quantity}</div>
                  <button onClick={() => updateQuantity(1)} className="w-12 h-12 flex items-center justify-center bg-slate-800 rounded-xl text-2xl font-black hover:bg-slate-700 active:scale-90 transition-all text-white">+</button>
                </div>
             </div>

             <a 
              href={`${OFFICIAL_SITE_SEARCH}${item.card_code}`} 
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center space-x-3 w-full py-6 bg-white text-black rounded-[32px] font-black text-sm shadow-2xl active:scale-95 transition-all uppercase tracking-[0.2em]"
            >
              <GlobeAltIcon className="w-6 h-6" />
              <span>Official Database Link</span>
              <ArrowTopRightOnSquareIcon className="w-4 h-4 opacity-40" />
            </a>
          </div>
        </div>
      </div>

      {/* Overlays */}
      {isImageExpanded && (
        <div className="fixed inset-0 z-[100] bg-black/98 backdrop-blur-3xl flex flex-col animate-in fade-in duration-300">
           <header className="p-8 flex justify-end items-center safe-top">
              <button onClick={() => setIsImageExpanded(false)} className="p-3 bg-white/10 rounded-full text-white border border-white/10 active:scale-90 transition-all">
                <XMarkIcon className="w-7 h-7" />
              </button>
           </header>
           <div className="flex-grow flex items-center justify-center p-8">
              <div className="w-full max-w-xl aspect-[3/4] shadow-[0_0_120px_rgba(255,255,255,0.08)] rounded-2xl overflow-hidden ring-1 ring-white/10">
                {item.thumbnail && <img src={item.thumbnail} className="w-full h-full object-contain" alt={item.card_name} />}
              </div>
           </div>
           <footer className="p-14 text-center pb-20">
              <h3 className="font-black text-white text-2xl tracking-tight mb-2">{item.card_name}</h3>
              <p className="text-slate-500 text-xs font-black uppercase tracking-[0.5em]">{item.card_code} • ASIA-TH MARKET</p>
           </footer>
        </div>
      )}

      {/* Delete Confirmation */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/95 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-slate-900 w-full max-w-sm rounded-[44px] p-10 border border-white/10 shadow-3xl text-center">
             <div className="w-20 h-20 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-8">
                <TrashIcon className="w-10 h-10 text-rose-500" />
             </div>
             <h3 className="text-3xl font-black text-white mb-3 tracking-tight">Delete entry?</h3>
             <p className="text-slate-500 text-sm mb-12 font-medium leading-relaxed">This will permanently erase <span className="text-white font-bold">{item.card_name}</span> from your local database.</p>
             <div className="flex flex-col space-y-4">
                <button onClick={confirmDelete} className="w-full py-5 bg-rose-600 hover:bg-rose-500 active:scale-95 rounded-[26px] text-base font-black text-white shadow-2xl shadow-rose-900/30">Confirm Delete</button>
                <button onClick={() => setShowDeleteModal(false)} className="w-full py-5 bg-slate-800 text-slate-400 font-bold rounded-[26px] active:scale-95 transition-all">Go Back</button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ label, value, highlight }: { label: string, value: string, highlight?: boolean }) => (
  <div className="bg-slate-900/80 border border-white/5 p-6 rounded-[28px] flex flex-col items-center justify-center space-y-1.5 shadow-inner">
    <span className="text-[9px] text-slate-600 uppercase font-black tracking-[0.2em]">{label}</span>
    <span className={`text-2xl font-black ${highlight ? 'text-white underline decoration-rose-500 decoration-[3px] underline-offset-[6px]' : 'text-slate-300'}`}>{value}</span>
  </div>
);

export default Details;
