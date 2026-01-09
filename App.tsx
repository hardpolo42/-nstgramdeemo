import React, { useState } from 'react';
import Header from './components/Header';
import AnalysisDisplay from './components/AnalysisDisplay';
import { analyzeReel } from './services/geminiService';
import { AnalysisResult, AnalysisState } from './types';
import { Upload, Link as LinkIcon, AlertCircle, Loader2, Video, FileVideo } from 'lucide-react';

const App: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [urlContext, setUrlContext] = useState<string>("");
  const [status, setStatus] = useState<AnalysisState>(AnalysisState.IDLE);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      // Basic validation
      if (!selectedFile.type.startsWith('video/')) {
        setErrorMsg("Lütfen geçerli bir video dosyası yükleyin.");
        return;
      }
      if (selectedFile.size > 50 * 1024 * 1024) { // 50MB limit warning
         setErrorMsg("Dosya boyutu büyük (Max 50MB önerilir). İşlem uzun sürebilir.");
      } else {
        setErrorMsg(null);
      }
      setFile(selectedFile);
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;

    setStatus(AnalysisState.ANALYZING);
    setErrorMsg(null);

    try {
      const data = await analyzeReel(file, urlContext);
      setResult(data);
      setStatus(AnalysisState.COMPLETE);
    } catch (err: any) {
      console.error(err);
      setStatus(AnalysisState.ERROR);
      setErrorMsg("Analiz sırasında bir hata oluştu. Lütfen tekrar deneyin veya dosya boyutunu kontrol edin.");
    }
  };

  return (
    <div className="min-h-screen bg-dark-900 text-white font-sans selection:bg-pink-500 selection:text-white pb-20">
      <Header />

      <main className="container mx-auto px-4 pt-8 flex flex-col items-center">
        
        {/* Intro Text */}
        {status === AnalysisState.IDLE && (
          <div className="text-center max-w-2xl mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="gradient-text">Keşfet'e Düşür</span>
            </h2>
            <p className="text-gray-400 text-lg">
              Videonuzu yükleyin, yapay zeka saniye saniye analiz etsin. 
              En doğru hashtagleri, viral kancaları ve açıklamaları otomatik oluştursun.
            </p>
          </div>
        )}

        {/* Upload Section */}
        <div className={`w-full max-w-2xl transition-all duration-500 ${status === AnalysisState.COMPLETE ? 'hidden' : 'block'}`}>
          <div className="bg-dark-800 rounded-2xl p-1 border border-dark-600">
            <div className="bg-dark-900 rounded-xl p-8 border border-dark-700/50 dashed-border relative overflow-hidden group">
              
              <input 
                type="file" 
                accept="video/*" 
                onChange={handleFileChange} 
                className="absolute inset-0 w-full h-full opacity-0 z-20 cursor-pointer"
              />
              
              <div className="flex flex-col items-center justify-center text-center space-y-4">
                <div className={`p-4 rounded-full transition-colors ${file ? 'bg-green-500/20 text-green-500' : 'bg-dark-700 text-gray-400 group-hover:text-pink-500 group-hover:bg-dark-600'}`}>
                  {file ? <FileVideo size={48} /> : <Upload size={48} />}
                </div>
                
                <div>
                  <h3 className="text-xl font-semibold text-white">
                    {file ? file.name : "Reels Videosunu Buraya Sürükle"}
                  </h3>
                  <p className="text-gray-500 mt-2 text-sm">
                    {file ? `${(file.size / (1024 * 1024)).toFixed(2)} MB` : "veya dosya seçmek için tıklayın"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* URL / Context Input */}
          <div className="mt-6 bg-dark-800 rounded-xl p-6 border border-dark-600">
            <label className="block text-sm font-medium text-gray-400 mb-2 flex items-center gap-2">
              <LinkIcon size={16} />
              Instagram Linki / Ek Notlar (Opsiyonel)
            </label>
            <input
              type="text"
              placeholder="https://www.instagram.com/reel/..."
              value={urlContext}
              onChange={(e) => setUrlContext(e.target.value)}
              className="w-full bg-dark-900 border border-dark-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition-all placeholder-gray-600"
            />
            <p className="text-xs text-gray-500 mt-2">
              *Linkteki videoyu analiz edebilmek için lütfen videonun kendisini yukarıya yükleyin. Buraya eklediğiniz link sadece referans olarak kullanılır.
            </p>
          </div>

          {/* Action Button */}
          <div className="mt-8">
             {errorMsg && (
              <div className="mb-4 p-4 bg-red-900/20 border border-red-900/50 rounded-lg flex items-center gap-3 text-red-400">
                <AlertCircle size={20} />
                <p>{errorMsg}</p>
              </div>
            )}

            <button
              onClick={handleAnalyze}
              disabled={!file || status === AnalysisState.ANALYZING}
              className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-3 transition-all transform hover:scale-[1.02] active:scale-[0.98]
                ${!file 
                  ? 'bg-dark-700 text-gray-500 cursor-not-allowed' 
                  : 'bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 text-white shadow-lg shadow-pink-500/25'
                }`}
            >
              {status === AnalysisState.ANALYZING ? (
                <>
                  <Loader2 className="animate-spin" />
                  Video İnceleniyor...
                </>
              ) : (
                <>
                  <Video size={24} />
                  Analiz Et ve Strateji Üret
                </>
              )}
            </button>
          </div>
        </div>

        {/* Results Section */}
        {status === AnalysisState.COMPLETE && result && (
          <div className="w-full flex flex-col items-center animate-slide-up">
            <AnalysisDisplay result={result} />
            <button 
              onClick={() => {
                setStatus(AnalysisState.IDLE);
                setFile(null);
                setResult(null);
              }}
              className="mt-12 text-gray-500 hover:text-white underline"
            >
              Yeni Video Analiz Et
            </button>
          </div>
        )}

      </main>
    </div>
  );
};

export default App;