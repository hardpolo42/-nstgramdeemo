import React from 'react';
import { Instagram } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="w-full py-6 px-4 flex flex-col items-center justify-center border-b border-dark-800 bg-black/50 backdrop-blur-md sticky top-0 z-50">
      <div className="flex items-center gap-3 mb-2">
        <div className="bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600 p-2 rounded-xl">
          <Instagram className="text-white" size={24} />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Konflix Viral Manager</h1>
      </div>
      <p className="text-gray-400 text-sm">@konflix.tv için AI Destekli Reels Analizi</p>
    </header>
  );
};

export default Header;