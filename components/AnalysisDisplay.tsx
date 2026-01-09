import React, { useState } from 'react';
import { AnalysisResult } from '../types';
import { generateCoverImage } from '../services/geminiService';
import { 
  Hash, Copy, Check, Sparkles, Target, Type, Eye, 
  Music, MessageCircle, Share2, Image as ImageIcon, Loader2 
} from 'lucide-react';

interface AnalysisDisplayProps {
  result: AnalysisResult;
}

const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ result }) => {
  const [copied, setCopied] = React.useState<string | null>(null);
  const [generatingImage, setGeneratingImage] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleGenerateImage = async () => {
    setGeneratingImage(true);
    try {
      const imageUrl = await generateCoverImage(result.coverArtDescription);
      setGeneratedImage(imageUrl);
    } catch (e) {
      console.error(e);
      alert("Görsel oluşturulurken bir hata oluştu.");
    } finally {
      setGeneratingImage(false);
    }
  };

  const HashtagGroup = ({ title, tags }: { title: string; tags: string[] }) => (
    <div className="mb-4">
      <h4 className="text-sm font-semibold text-gray-400 mb-2 uppercase tracking-wider">{title}</h4>
      <div className="flex flex-wrap gap-2">
        {tags.map((tag, idx) => (
          <span key={idx} className="bg-dark-700 text-blue-400 px-2 py-1 rounded text-sm border border-dark-600">
            #{tag.replace('#', '')}
          </span>
        ))}
      </div>
      <button 
        onClick={() => handleCopy(tags.map(t => `#${t.replace('#', '')}`).join(' '), `tags-${title}`)}
        className="mt-2 text-xs flex items-center gap-1 text-gray-500 hover:text-white transition-colors"
      >
        {copied === `tags-${title}` ? <Check size={12} /> : <Copy size={12} />}
        Grubu Kopyala
      </button>
    </div>
  );

  return (
    <div className="space-y-6 w-full max-w-4xl animate-fade-in pb-12">
      
      {/* Top Section Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        
        {/* Video Analysis */}
        <div className="bg-dark-800 p-6 rounded-xl border border-dark-600 flex flex-col h-full">
          <div className="flex items-center gap-2 mb-4">
            <Eye className="text-purple-400" size={20} />
            <h3 className="text-lg font-bold text-white">Video Analizi</h3>
          </div>
          <p className="text-gray-300 text-sm leading-relaxed mb-4 flex-grow">{result.videoAnalysis}</p>
          <div className="p-3 bg-dark-700 rounded-lg flex items-center gap-3 border border-dark-600">
            <Target size={18} className="text-red-400" />
            <div className="text-xs">
              <span className="block text-gray-400 uppercase tracking-wider mb-1">Hedef Kitle</span>
              <span className="text-white font-medium">{result.targetAudience}</span>
            </div>
          </div>
        </div>

        {/* Viral Hook */}
        <div className="gradient-border p-6 flex flex-col justify-center text-center">
           <div className="relative z-10 h-full flex flex-col justify-center">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Sparkles className="text-yellow-500" size={20} />
              <h3 className="text-lg font-bold text-white">Viral Kanca</h3>
            </div>
            <div className="bg-black/50 p-6 rounded-lg border border-white/10 backdrop-blur-sm shadow-xl">
              <p className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">
                "{result.viralHook}"
              </p>
            </div>
            <p className="text-xs text-gray-500 mt-4">İlk 3 saniye içinde ekranda belirmeli.</p>
          </div>
        </div>
      </div>

      {/* Cover Art Generator */}
      <div className="bg-dark-800 p-6 rounded-xl border border-dark-600 relative overflow-hidden">
        <div className="flex items-center gap-2 mb-4 relative z-10">
          <ImageIcon className="text-green-400" size={20} />
          <h3 className="text-lg font-bold text-white">AI Kapak Tasarımı</h3>
        </div>
        
        <div className="flex flex-col md:flex-row gap-6 relative z-10">
          <div className="flex-1 space-y-4">
            <p className="text-gray-300 text-sm">
              <span className="text-green-400 font-semibold">Öneri:</span> {result.coverArtDescription}
            </p>
            <button
              onClick={handleGenerateImage}
              disabled={generatingImage}
              className="px-6 py-2 bg-green-600 hover:bg-green-500 text-white rounded-lg font-medium transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {generatingImage ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
              {generatedImage ? 'Tekrar Oluştur' : 'Görseli Oluştur'}
            </button>
          </div>
          
          <div className="flex-1 bg-black/40 rounded-lg h-64 flex items-center justify-center border border-dark-600 overflow-hidden">
             {generatingImage ? (
               <div className="flex flex-col items-center gap-3">
                 <Loader2 className="animate-spin text-green-500" size={32} />
                 <p className="text-xs text-gray-500 animate-pulse">AI görseli çiziyor...</p>
               </div>
             ) : generatedImage ? (
               <img src={generatedImage} alt="AI Generated Cover" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
             ) : (
               <div className="text-center text-gray-600">
                 <ImageIcon size={32} className="mx-auto mb-2 opacity-50" />
                 <p className="text-xs">Görsel oluşturmak için butona basın</p>
               </div>
             )}
          </div>
        </div>
      </div>

      {/* Hashtags Strategy */}
      <div className="bg-dark-800 p-6 rounded-xl border border-dark-600">
        <div className="flex items-center gap-2 mb-6">
          <Hash className="text-pink-500" size={20} />
          <h3 className="text-lg font-bold text-white">Keşfet Stratejisi & Hashtagler</h3>
        </div>
        
        <div className="grid md:grid-cols-3 gap-6">
          <HashtagGroup title="Popüler (Kitle)" tags={result.hashtags.popular} />
          <HashtagGroup title="Niş (Topluluk)" tags={result.hashtags.niche} />
          <HashtagGroup title="Bölüm Odaklı" tags={result.hashtags.specific} />
        </div>
        
        <div className="mt-6 pt-6 border-t border-dark-600">
           <button 
            onClick={() => {
              const allTags = [...result.hashtags.popular, ...result.hashtags.niche, ...result.hashtags.specific]
                .map(t => `#${t.replace('#', '')}`).join(' ');
              handleCopy(allTags, 'all-tags');
            }}
            className="w-full py-3 bg-dark-700 hover:bg-dark-600 rounded-lg font-medium text-white transition-all flex items-center justify-center gap-2"
          >
            {copied === 'all-tags' ? <Check size={18} /> : <Copy size={18} />}
            Tüm Hashtagleri Kopyala
          </button>
        </div>
      </div>

      {/* Engagement & Comments */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-dark-800 p-6 rounded-xl border border-dark-600">
          <div className="flex items-center gap-2 mb-4">
             <MessageCircle className="text-blue-400" size={20} />
             <h3 className="text-lg font-bold text-white">Etkileşim Yönetimi</h3>
          </div>
          <div className="space-y-4">
            {result.simulatedComments.map((item, idx) => (
              <div key={idx} className="bg-dark-700/50 p-3 rounded-lg border border-dark-600">
                 <div className="flex items-center gap-2 mb-2">
                   <span className={`text-xs px-2 py-0.5 rounded-full uppercase font-bold tracking-wider 
                     ${item.type === 'hater' ? 'bg-red-500/20 text-red-400' : 
                       item.type === 'fan' ? 'bg-green-500/20 text-green-400' : 'bg-blue-500/20 text-blue-400'}`}>
                     {item.type}
                   </span>
                   <span className="text-gray-400 text-xs">Simülasyon</span>
                 </div>
                 <p className="text-white text-sm mb-2">"{item.comment}"</p>
                 <div className="pl-3 border-l-2 border-dark-500">
                   <p className="text-blue-300 text-sm italic">↪ {item.reply}</p>
                 </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-6">
           {/* Music */}
           <div className="bg-dark-800 p-6 rounded-xl border border-dark-600 flex-1">
             <div className="flex items-center gap-2 mb-4">
               <Music className="text-rose-400" size={20} />
               <h3 className="text-lg font-bold text-white">Müzik Önerileri</h3>
             </div>
             <ul className="space-y-3">
               {result.musicRecommendations.map((music, idx) => (
                 <li key={idx} className="flex items-center gap-3 text-gray-300 bg-dark-700/30 p-2 rounded-lg">
                   <div className="w-6 h-6 rounded-full bg-rose-500/20 flex items-center justify-center text-rose-500 text-xs font-bold">{idx + 1}</div>
                   {music}
                 </li>
               ))}
             </ul>
           </div>

           {/* Story Strategy */}
           <div className="bg-dark-800 p-6 rounded-xl border border-dark-600 flex-1">
             <div className="flex items-center gap-2 mb-4">
               <Share2 className="text-orange-400" size={20} />
               <h3 className="text-lg font-bold text-white">Story Taktiği</h3>
             </div>
             <p className="text-gray-300 text-sm leading-relaxed bg-orange-500/10 p-4 rounded-lg border border-orange-500/20">
               {result.storyStrategy}
             </p>
           </div>
        </div>
      </div>

      {/* Captions */}
      <div className="bg-dark-800 p-6 rounded-xl border border-dark-600">
        <div className="flex items-center gap-2 mb-6">
          <Type className="text-blue-500" size={20} />
          <h3 className="text-lg font-bold text-white">Açıklama (Caption) Önerileri</h3>
        </div>

        <div className="space-y-4">
          {result.captions.map((caption, idx) => (
            <div key={idx} className="group relative bg-dark-700 p-4 rounded-lg border border-dark-600 hover:border-gray-500 transition-colors">
              <p className="text-gray-200 whitespace-pre-wrap">{caption}</p>
              <button 
                onClick={() => handleCopy(caption, `caption-${idx}`)}
                className="absolute top-2 right-2 p-2 bg-dark-600 rounded-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-dark-500 text-white"
              >
                {copied === `caption-${idx}` ? <Check size={16} /> : <Copy size={16} />}
              </button>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default AnalysisDisplay;