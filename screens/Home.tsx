
import React, { useState, useEffect } from 'react';
import { getCollection } from '../services/dbService';
import { CollectionItem } from '../types';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const Home: React.FC = () => {
  const [collection, setCollection] = useState<CollectionItem[]>([]);
  const [totalValue, setTotalValue] = useState(0);

  useEffect(() => {
    const items = getCollection();
    setCollection(items);
    const total = items.reduce((acc, item) => acc + (item.priceHistory.median * item.quantity), 0);
    setTotalValue(total);
  }, []);

  return (
    <div className="p-4 space-y-6">
      <header className="flex justify-between items-center">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-rose-500 to-amber-500 bg-clip-text text-transparent">
          One Piece Tracker
        </h1>
        <div className="bg-slate-800 px-3 py-1 rounded-full text-xs font-bold border border-slate-700">
          V1.0 MVP
        </div>
      </header>

      {/* Portfolio Card */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-6 rounded-3xl border border-slate-700 shadow-xl overflow-hidden relative">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <svg className="w-24 h-24 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.47 2 2 6.47 2 12s4.47 10 10 10 10-4.47 10-10S17.53 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.5-13h-1v6l5.25 3.15.75-1.23-4.5-2.67V7z"/></svg>
        </div>
        <p className="text-slate-400 text-sm mb-1 uppercase tracking-widest font-semibold">มูลค่ารวมพอร์ต (THB)</p>
        <h2 className="text-4xl font-black text-white mb-2 tracking-tight">
          ฿{totalValue.toLocaleString()}
        </h2>
        <div className="flex items-center space-x-2 text-emerald-400 text-sm font-bold">
          <span>▲ 12.5%</span>
          <span className="text-slate-500 font-normal">เดือนนี้</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <StatCard label="จำนวนใบ" value={collection.length.toString()} color="border-sky-500" />
        <StatCard label="แรร์สูงสุด" value="SEC" color="border-rose-500" />
      </div>

      {/* Mini Collection List */}
      <section>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold">สแกนล่าสุด</h3>
          <button className="text-rose-400 text-sm font-semibold">ดูทั้งหมด</button>
        </div>
        <div className="space-y-3">
          {collection.length === 0 ? (
            <div className="text-center py-10 bg-slate-800/50 rounded-2xl border-2 border-dashed border-slate-700">
              <p className="text-slate-500">ยังไม่มีประวัติการสแกน</p>
            </div>
          ) : (
            collection.slice(0, 3).map((item) => (
              <div key={item.id} className="bg-slate-800 p-3 rounded-2xl flex items-center space-x-3 border border-slate-700">
                <div className="w-12 h-16 bg-slate-700 rounded-md overflow-hidden flex-shrink-0">
                  {item.thumbnail ? <img src={item.thumbnail} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-500">NO IMG</div>}
                </div>
                <div className="flex-grow">
                  <h4 className="text-sm font-bold truncate">{item.card_name}</h4>
                  <p className="text-xs text-slate-400">{item.card_code} • {item.rarity}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-rose-400">฿{item.priceHistory.median.toLocaleString()}</p>
                  <p className="text-[10px] text-slate-500">{new Date(item.scannedAt).toLocaleDateString('th-TH')}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};

const StatCard = ({ label, value, color }: { label: string, value: string, color: string }) => (
  <div className={`bg-slate-800 p-4 rounded-2xl border-l-4 ${color} shadow-md`}>
    <p className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">{label}</p>
    <p className="text-xl font-bold">{value}</p>
  </div>
);

export default Home;
