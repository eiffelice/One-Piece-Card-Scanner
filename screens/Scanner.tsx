
import React, { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { identifyCard } from '../services/geminiService';
import { calculatePriceRanges } from '../services/pricingService';
import { addToCollection } from '../services/dbService';
import { CollectionItem, CardScanResult, CompEntry } from '../types';
import { XMarkIcon, BoltIcon, PhotoIcon } from '@heroicons/react/24/solid';

const Scanner: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      setError("ไม่สามารถเข้าถึงกล้องได้ กรุณาอนุญาตสิทธิ์");
    }
  };

  const stopCamera = () => {
    const stream = videoRef.current?.srcObject as MediaStream;
    stream?.getTracks().forEach(track => track.stop());
  };

  const createOptimizedThumbnail = (sourceCanvas: HTMLCanvasElement): string => {
    const thumbCanvas = document.createElement('canvas');
    const MAX_WIDTH = 320;
    const scale = MAX_WIDTH / sourceCanvas.width;
    thumbCanvas.width = MAX_WIDTH;
    thumbCanvas.height = sourceCanvas.height * scale;
    const ctx = thumbCanvas.getContext('2d');
    ctx?.drawImage(sourceCanvas, 0, 0, thumbCanvas.width, thumbCanvas.height);
    return thumbCanvas.toDataURL('image/jpeg', 0.7);
  };

  const processImage = async (base64Full: string, thumbnailDataUrl: string) => {
    setIsScanning(true);
    setStatusMsg('กำลังวิเคราะห์การ์ด...');
    
    try {
      const scanResult: CardScanResult = await identifyCard(base64Full);
      scanResult.thumbnail = thumbnailDataUrl;

      setStatusMsg('กำลังเปรียบเทียบราคาตลาด...');
      
      // Real-world simulated comps including some outliers to test the new logic
      const comps: CompEntry[] = [
        { source: 'กลุ่ม Card Game Thailand', price: 1100, currency: 'THB' },
        { source: 'กลุ่ม Card Game Thailand', price: 1250, currency: 'THB' },
        { source: 'eBay Recent Sales', price: 34, currency: 'USD' },
        { source: 'Mercari JP', price: 4200, currency: 'JPY' },
        { source: 'Outlier (ปั่นราคา)', price: 9999, currency: 'THB' }, // Should be removed by IQR
        { source: 'Outlier (ราคาผิด)', price: 10, currency: 'THB' }    // Should be removed by IQR
      ];

      const prices = calculatePriceRanges(comps);

      const newItem: CollectionItem = {
        ...scanResult, 
        id: crypto.randomUUID(),
        scannedAt: new Date().toISOString(),
        quantity: 1,
        priceHistory: prices,
      };

      addToCollection(newItem);
      navigate(`/details/${newItem.id}`);
      
    } catch (err) {
      console.error(err);
      setError("เกิดข้อผิดพลาดในการประมวลผล กรุณาลองใหม่");
      setIsScanning(false);
    }
  };

  const handleCapture = async () => {
    if (!videoRef.current || !canvasRef.current || isScanning) return;
    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0);
    const base64Full = canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
    const optimizedThumb = createOptimizedThumbnail(canvas);
    await processImage(base64Full, optimizedThumb);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        const img = new Image();
        img.onload = async () => {
          const tempCanvas = document.createElement('canvas');
          tempCanvas.width = img.width;
          tempCanvas.height = img.height;
          tempCanvas.getContext('2d')?.drawImage(img, 0, 0);
          const base64Full = tempCanvas.toDataURL('image/jpeg', 0.8).split(',')[1];
          const optimizedThumb = createOptimizedThumbnail(tempCanvas);
          await processImage(base64Full, optimizedThumb);
        };
        img.src = result;
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="relative h-screen bg-black overflow-hidden flex flex-col">
      <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
      <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-10 bg-gradient-to-b from-black/80 to-transparent">
        <button onClick={() => navigate(-1)} className="p-2 bg-slate-800/50 rounded-full text-white">
          <XMarkIcon className="w-6 h-6" />
        </button>
        <div className="flex items-center space-x-1 bg-rose-500 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest text-white shadow-lg">
          <BoltIcon className="w-3 h-3" />
          <span>Real-time Scan</span>
        </div>
        <div className="w-10"></div>
      </div>
      <div className="flex-grow flex items-center justify-center relative">
        <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
        <div className="absolute inset-0 border-[40px] border-black/60 pointer-events-none flex items-center justify-center">
          <div className="w-64 h-96 border-2 border-white/20 rounded-3xl relative overflow-hidden">
             <div className="absolute inset-0 bg-gradient-to-t from-rose-500/10 to-transparent"></div>
             {isScanning && (
               <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm z-20">
                  <div className="w-10 h-10 border-4 border-rose-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                  <span className="text-white text-xs font-bold uppercase tracking-widest">{statusMsg}</span>
               </div>
             )}
          </div>
        </div>
      </div>
      <div className="p-10 bg-black flex flex-col items-center space-y-8">
        <div className="flex items-center justify-center space-x-12">
          <button onClick={() => fileInputRef.current?.click()} disabled={isScanning} className="p-4 bg-slate-900 rounded-full text-slate-400 active:scale-90 transition-all border border-slate-800">
            <PhotoIcon className="w-6 h-6" />
          </button>
          <button onClick={handleCapture} disabled={isScanning} className="w-24 h-24 rounded-full border-8 border-slate-900 bg-rose-600 active:scale-95 transition-all flex items-center justify-center shadow-[0_0_30px_rgba(225,29,72,0.4)]">
            <div className="w-16 h-16 rounded-full bg-white shadow-inner"></div>
          </button>
          <div className="w-14"></div>
        </div>
        <p className="text-slate-600 text-[10px] font-black uppercase tracking-[0.3em]">Position card within frame</p>
      </div>
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default Scanner;
