
import React from 'react';
import { clearCollection } from '../services/dbService';
import { ExclamationTriangleIcon, ArrowPathIcon, QuestionMarkCircleIcon } from '@heroicons/react/24/outline';

const Settings: React.FC = () => {
  const handleReset = () => {
    if (confirm("ลบข้อมูลทั้งหมด? การกระทำนี้ไม่สามารถย้อนคืนได้")) {
      clearCollection();
      window.location.href = '#/';
    }
  };

  return (
    <div className="p-4 space-y-6">
      <h1 className="text-2xl font-bold">ตั้งค่า</h1>

      <section className="space-y-2">
        <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-2">ข้อมูลทั่วไป</h2>
        <div className="bg-slate-800 rounded-2xl overflow-hidden border border-slate-700">
           <SettingItem label="หน่วยเงินหลัก" value="THB (฿)" />
           <SettingItem label="โหมดการสแกน" value="AI Identification" />
           <SettingItem label="ธีมแอป" value="ระบบ (มืด)" last />
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-2">ข้อมูลและการจัดการ</h2>
        <div className="bg-slate-800 rounded-2xl overflow-hidden border border-slate-700">
           <button onClick={() => alert("Coming Soon!")} className="w-full flex items-center justify-between p-4 hover:bg-slate-700 transition-colors border-b border-slate-700">
             <div className="flex items-center space-x-3 text-sky-400">
               <ArrowPathIcon className="w-5 h-5" />
               <span className="text-sm font-medium text-slate-200">สำรองข้อมูล (iCloud/Drive)</span>
             </div>
           </button>
           <button onClick={handleReset} className="w-full flex items-center justify-between p-4 hover:bg-slate-700 transition-colors">
             <div className="flex items-center space-x-3 text-rose-500">
               <ExclamationTriangleIcon className="w-5 h-5" />
               <span className="text-sm font-medium">ล้างข้อมูลทั้งหมดในเครื่อง</span>
             </div>
           </button>
        </div>
      </section>

      <div className="text-center pt-10 text-slate-600">
         <p className="text-xs">OP Tracker TH v1.0.0 (Beta)</p>
         <p className="text-[10px] mt-1">Power by Gemini 3 Flash & React</p>
      </div>
    </div>
  );
};

const SettingItem = ({ label, value, last }: { label: string, value: string, last?: boolean }) => (
  <div className={`flex items-center justify-between p-4 ${!last ? 'border-b border-slate-700' : ''}`}>
    <span className="text-sm font-medium text-slate-200">{label}</span>
    <span className="text-sm text-slate-500">{value}</span>
  </div>
);

export default Settings;
