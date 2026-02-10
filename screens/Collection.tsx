
import React, { useState, useEffect } from 'react';
import { getCollection, removeFromCollection, addToCollection, updateCollectionItem } from '../services/dbService';
import { CollectionItem, CardScanResult } from '../types';
import { Link } from 'react-router-dom';
import { 
  MagnifyingGlassIcon, 
  FunnelIcon, 
  TrashIcon,
  XMarkIcon,
  DocumentDuplicateIcon,
  PhotoIcon,
  BellIcon as BellOutline
} from '@heroicons/react/24/outline';
import { CheckCircleIcon as CheckCircleIconSolid, BellIcon as BellSolid } from '@heroicons/react/24/solid';

const Collection: React.FC = () => {
  const [items, setItems] = useState<CollectionItem[]>([]);
  const [search, setSearch] = useState('');
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  
  // Alert Modal State
  const [alertTarget, setAlertTarget] = useState<CollectionItem | null>(null);
  const [thresholdInput, setThresholdInput] = useState('');

  useEffect(() => {
    setItems(getCollection());
  }, []);

  const refreshData = () => setItems(getCollection());

  const enterEditMode = () => {
    setSelectedIds(new Set());
    setIsEditMode(true);
  };

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setSelectedIds(next);
  };

  const handleBulkDelete = () => {
    if (selectedIds.size === 0) return;
    const confirmMsg = selectedIds.size === 1 
      ? "ลบการ์ดที่เลือก 1 ใบ?" 
      : `ลบการ์ดที่เลือกทั้งหมด ${selectedIds.size} ใบ?`;

    if (window.confirm(confirmMsg)) {
      selectedIds.forEach(id => removeFromCollection(id));
      refreshData();
      setSelectedIds(new Set());
      setIsEditMode(false);
    }
  };

  const handleBulkDuplicate = () => {
    if (selectedIds.size === 0) return;

    const selectedItems = items.filter(i => selectedIds.has(i.id));
    
    selectedItems.forEach(item => {
      // Bridge pattern to explicitly handle data transfer, similar to Details.tsx
      const baseResult: CardScanResult = {
        card_code: item.card_code,
        card_name: item.card_name,
        language: item.language,
        rarity: item.rarity,
        variant: item.variant,
        condition_estimate: item.condition_estimate,
        confidence: item.confidence,
        thumbnail: item.thumbnail, // Ensuring thumbnail is preserved
      };

      const newItem: CollectionItem = {
        ...baseResult,
        id: crypto.randomUUID(),
        scannedAt: new Date().toISOString(),
        quantity: 1, // New copy always starts at 1
        priceHistory: item.priceHistory,
        priceAlertThreshold: item.priceAlertThreshold,
      };
      
      addToCollection(newItem);
    });

    refreshData();
    setSelectedIds(new Set());
    setIsEditMode(false);
    alert(`คัดลอกการ์ด ${selectedItems.length} รายการสำเร็จ`);
  };

  const saveAlert = () => {
    if (!alertTarget) return;
    const threshold = parseFloat(thresholdInput);
    const updated = { ...alertTarget, priceAlertThreshold: isNaN(threshold) ? undefined : threshold };
    updateCollectionItem(updated);
    refreshData();
    setAlertTarget(null);
  };

  const cancelEdit = () => {
    setIsEditMode(false);
    setSelectedIds(new Set());
  };

  const filtered = items.filter(i => 
    i.card_name.toLowerCase().includes(search.toLowerCase()) || 
    i.card_code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-4 space-y-6 relative">
      <header className="flex justify-between items-center h-10">
        <h1 className="text-2xl font-bold">ของสะสม</h1>
        <div className="flex space-x-2">
           {isEditMode ? (
             <>
               <button 
                 onClick={handleBulkDuplicate}
                 disabled={selectedIds.size === 0}
                 className={`flex items-center space-x-1 px-3 py-2 rounded-lg text-xs font-bold transition-all ${selectedIds.size > 0 ? 'bg-sky-600 text-white shadow-lg shadow-sky-900/40 active:scale-95' : 'bg-slate-800 text-slate-600 cursor-not-allowed'}`}
                 title="คัดลอกรายการที่เลือก"
               >
                 <DocumentDuplicateIcon className="w-4 h-4" />
                 <span>คัดลอก ({selectedIds.size})</span>
               </button>
               <button 
                 onClick={handleBulkDelete}
                 disabled={selectedIds.size === 0}
                 className={`flex items-center space-x-1 px-3 py-2 rounded-lg text-xs font-bold transition-all ${selectedIds.size > 0 ? 'bg-rose-600 text-white shadow-lg shadow-rose-900/40 active:scale-95' : 'bg-slate-800 text-slate-600 cursor-not-allowed'}`}
                 title="ลบรายการที่เลือก"
               >
                 <TrashIcon className="w-4 h-4" />
                 <span>ลบ ({selectedIds.size})</span>
               </button>
               <button onClick={cancelEdit} className="p-2 bg-slate-800 text-slate-400 rounded-lg border border-slate-700 hover:text-white transition-all">
                 <XMarkIcon className="w-5 h-5" />
               </button>
             </>
           ) : (
             <>
               <button onClick={enterEditMode} className="px-4 py-2 bg-slate-800 text-slate-400 border border-slate-700 rounded-lg text-xs font-bold hover:text-white transition-colors">
                 จัดการ
               </button>
               <button className="p-2 bg-slate-800 rounded-lg border border-slate-700">
                 <FunnelIcon className="w-5 h-5 text-slate-400" />
               </button>
             </>
           )}
        </div>
      </header>

      <div className="relative">
        <MagnifyingGlassIcon className="absolute left-3 top-3 w-5 h-5 text-slate-500" />
        <input 
          type="text"
          placeholder="ค้นหาชื่อการ์ด หรือ รหัส..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-slate-800 border border-slate-700 rounded-2xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 transition-all"
        />
      </div>

      <div className="flex space-x-4 overflow-x-auto pb-2 scrollbar-hide">
        <Chip label="ทั้งหมด" value={items.length} active />
        <Chip label="SR ขึ้นไป" value={items.filter(i => ['SR', 'SEC', 'L'].includes(String(i.rarity))).length} />
        <Chip label="การ์ดไทย" value={items.filter(i => i.language === 'TH').length} />
      </div>

      <div className="grid grid-cols-2 gap-4 pb-20">
        {filtered.map((item) => {
          const isSelected = selectedIds.has(item.id);
          const isTriggered = item.priceAlertThreshold && item.priceHistory.high >= item.priceAlertThreshold;
          
          return (
            <div key={item.id} className="relative group animate-in fade-in zoom-in-95 duration-300">
              <div onClick={() => isEditMode ? toggleSelect(item.id) : null} className="cursor-pointer">
                {!isEditMode ? (
                  <div className="relative">
                    <Link to={`/details/${item.id}`} className="block bg-slate-800 rounded-2xl overflow-hidden border border-slate-700 shadow-lg active:scale-95 transition-all">
                      <CardContent item={item} />
                    </Link>
                    {/* Price Alert Quick Action */}
                    <button 
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setAlertTarget(item);
                        setThresholdInput(item.priceAlertThreshold?.toString() || '');
                      }}
                      className={`absolute bottom-[76px] left-2 p-1.5 rounded-full backdrop-blur-md shadow-lg transition-all border ${
                        item.priceAlertThreshold 
                        ? (isTriggered ? 'bg-amber-500/90 border-amber-300 text-white animate-bounce' : 'bg-sky-500/80 border-sky-300 text-white') 
                        : 'bg-black/40 border-white/20 text-slate-300 hover:bg-black/60'
                      }`}
                    >
                      {item.priceAlertThreshold ? <BellSolid className="w-3.5 h-3.5" /> : <BellOutline className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                ) : (
                  <div className={`bg-slate-800 rounded-2xl overflow-hidden border-2 transition-all transform ${isSelected ? 'border-rose-500 scale-95 ring-4 ring-rose-500/20' : 'border-slate-700'}`}>
                    <CardContent item={item} />
                    <div className="absolute top-2 right-2 z-10">
                      {isSelected ? <CheckCircleIconSolid className="w-7 h-7 text-rose-500 drop-shadow-md" /> : <div className="w-7 h-7 rounded-full border-2 border-slate-500 bg-black/40 backdrop-blur-sm" />}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Price Alert Modal */}
      {alertTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-800 w-full max-w-sm rounded-[32px] p-8 border border-slate-700 shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
              <BellSolid className="w-6 h-6 text-sky-400" />
              ตั้งแต้งเตือนราคา
            </h3>
            <p className="text-slate-400 text-xs mb-6">ระบบจะแจ้งเตือนเมื่อราคา <span className="text-emerald-400 font-bold">Market High</span> ของการ์ดใบนี้ถึงระดับที่กำหนด</p>
            
            <div className="space-y-4">
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-500 mb-1 block">ราคาเป้าหมาย (THB)</label>
                <input 
                  type="number" 
                  value={thresholdInput}
                  onChange={(e) => setThresholdInput(e.target.value)}
                  placeholder="เช่น 1500"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-lg font-black text-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>
              <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-700/50">
                <p className="text-[10px] text-slate-500 uppercase font-bold">ราคาสูงสุดปัจจุบัน</p>
                <p className="text-sm font-bold text-white">฿{alertTarget.priceHistory.high.toLocaleString()}</p>
              </div>
            </div>

            <div className="flex flex-col space-y-3 mt-8">
              <button onClick={saveAlert} className="w-full py-4 bg-sky-600 hover:bg-sky-500 active:scale-95 rounded-2xl text-sm font-bold text-white shadow-lg shadow-sky-900/20">บันทึกการแจ้งเตือน</button>
              <button 
                onClick={() => {
                  const updated = { ...alertTarget, priceAlertThreshold: undefined };
                  updateCollectionItem(updated);
                  refreshData();
                  setAlertTarget(null);
                }} 
                className="w-full py-2 text-rose-400 text-xs font-bold"
              >
                ลบการแจ้งเตือน
              </button>
              <button onClick={() => setAlertTarget(null)} className="w-full py-3 bg-slate-700 text-slate-300 rounded-xl text-sm font-bold">ยกเลิก</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const CardContent = ({ item }: { item: CollectionItem }) => {
  const isTriggered = item.priceAlertThreshold && item.priceHistory.high >= item.priceAlertThreshold;
  return (
    <>
      <div className="aspect-[3/4] relative overflow-hidden bg-slate-900 flex items-center justify-center">
        {item.thumbnail ? (
          <img src={item.thumbnail} className="w-full h-full object-cover" alt={item.card_name} loading="lazy" />
        ) : (
          <div className="flex flex-col items-center justify-center space-y-2 text-slate-700 opacity-50">
            <PhotoIcon className="w-10 h-10" />
            <span className="text-[10px] font-bold uppercase tracking-tighter">No Image</span>
          </div>
        )}
        <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-full text-[9px] font-black text-rose-500 border border-rose-500/30 uppercase z-10">
          {item.rarity}
        </div>
        <div className="absolute bottom-2 right-2 bg-slate-900/80 backdrop-blur-sm px-1.5 py-0.5 rounded text-[8px] font-bold text-slate-400 border border-slate-700 z-10">
          x{item.quantity}
        </div>
        
        {/* Visual Indicator for Alert Triggered */}
        {isTriggered && (
          <div className="absolute inset-0 border-2 border-amber-500 shadow-[inset_0_0_20px_rgba(245,158,11,0.3)] pointer-events-none animate-pulse z-20" />
        )}
      </div>
      <div className="p-3 space-y-1 bg-slate-800">
         <h4 className="text-xs font-bold truncate leading-tight text-slate-100">{item.card_name}</h4>
         <div className="flex justify-between items-end">
           <div>
             <p className="text-[9px] text-slate-500 font-mono leading-none">{item.card_code}</p>
             <p className="text-sm font-black text-rose-400 mt-1">฿{item.priceHistory.median.toLocaleString()}</p>
           </div>
           {isTriggered && <span className="text-[8px] bg-amber-500 text-white px-1 rounded-sm font-black uppercase mb-0.5 animate-bounce">Profit Alert!</span>}
         </div>
      </div>
    </>
  );
};

const Chip = ({ label, value, active }: { label: string, value: number, active?: boolean }) => (
  <button className={`flex items-center space-x-2 px-4 py-2 rounded-full border text-xs font-bold transition-all ${active ? 'bg-rose-500 border-rose-400 text-white shadow-lg shadow-rose-900/20' : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'}`}>
    <span>{label}</span>
    <span className={active ? 'bg-rose-600 px-1.5 rounded-md text-[10px]' : 'bg-slate-700 px-1.5 rounded-md text-slate-300 text-[10px]'}>{value}</span>
  </button>
);

export default Collection;
