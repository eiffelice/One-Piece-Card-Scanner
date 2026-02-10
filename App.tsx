
import React from 'react';
import { HashRouter, Routes, Route, Link } from 'react-router-dom';
import { 
  HomeIcon, 
  CameraIcon, 
  WalletIcon, 
  Cog6ToothIcon 
} from '@heroicons/react/24/outline';
import Home from './screens/Home';
import Scanner from './screens/Scanner';
import Collection from './screens/Collection';
import Settings from './screens/Settings';
import Details from './screens/Details';

const App: React.FC = () => {
  return (
    <HashRouter>
      <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 max-w-md mx-auto relative shadow-2xl overflow-hidden ring-1 ring-white/5">
        {/* Main Content Area */}
        <main className="flex-grow overflow-y-auto">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/scan" element={<Scanner />} />
            <Route path="/collection" element={<Collection />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/details/:id" element={<Details />} />
          </Routes>
        </main>

        {/* Bottom Navigation (PWA Optimized) */}
        <nav className="fixed bottom-0 left-0 right-0 bg-black/60 backdrop-blur-2xl border-t border-white/5 flex justify-around items-center h-[84px] safe-bottom max-w-md mx-auto z-50 px-2">
          <NavLink to="/" icon={<HomeIcon className="w-6 h-6" />} label="Home" />
          <NavLink to="/collection" icon={<WalletIcon className="w-6 h-6" />} label="Vault" />
          <NavLink to="/scan" icon={<CameraIcon className="w-7 h-7" />} label="Scan" highlight />
          <NavLink to="/settings" icon={<Cog6ToothIcon className="w-6 h-6" />} label="Tools" />
        </nav>
      </div>
    </HashRouter>
  );
};

interface NavLinkProps {
  to: string;
  icon: React.ReactNode;
  label: string;
  highlight?: boolean;
}

const NavLink: React.FC<NavLinkProps> = ({ to, icon, label, highlight }) => {
  return (
    <Link to={to} className={`flex flex-col items-center justify-center space-y-1.5 flex-1 transition-all ${highlight ? 'text-rose-500' : 'text-slate-500 active:text-white'}`}>
      <div className={highlight ? 'bg-rose-600 text-white p-4 rounded-full -mt-12 shadow-[0_15px_30px_rgba(225,29,72,0.4)] border-[6px] border-slate-950 scale-110 active:scale-95 transition-transform' : 'active:scale-90 transition-transform'}>
        {icon}
      </div>
      <span className={`text-[10px] font-black uppercase tracking-[0.15em] ${highlight ? 'opacity-100 mt-1' : 'opacity-60'}`}>{label}</span>
    </Link>
  );
};

export default App;
