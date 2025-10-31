
import React, { useState, useEffect, createContext, useContext } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import MainPage from './components/MainPage';
import PreviewPage from './components/PreviewPage';
import AdminPage from './components/AdminPage';
import { BackgroundSettings, BackgroundType } from './types';

// Context for background settings
const BackgroundContext = createContext<{
  settings: BackgroundSettings;
  setSettings: React.Dispatch<React.SetStateAction<BackgroundSettings>>;
}>({
  settings: { type: BackgroundType.NONE, src: null },
  setSettings: () => {},
});

export const useBackground = () => useContext(BackgroundContext);

const App: React.FC = () => {
  const [settings, setSettings] = useState<BackgroundSettings>({ type: BackgroundType.NONE, src: null });

  useEffect(() => {
    try {
      const storedSettings = localStorage.getItem('highsend-background');
      if (storedSettings) {
        setSettings(JSON.parse(storedSettings));
      }
    } catch (error) {
      console.error("Failed to parse background settings from localStorage", error);
      localStorage.removeItem('highsend-background');
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('highsend-background', JSON.stringify(settings));
    } catch (error) {
      console.error("Failed to save background settings to localStorage", error);
    }
  }, [settings]);

  const getYoutubeVideoId = (url: string): string | null => {
      const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
      const match = url.match(regExp);
      return (match && match[2].length === 11) ? match[2] : null;
  };

  const videoId = settings.type === BackgroundType.VIDEO && settings.src ? getYoutubeVideoId(settings.src) : null;
  
  return (
    <BackgroundContext.Provider value={{ settings, setSettings }}>
      <div className="relative min-h-screen w-full text-white bg-black overflow-x-hidden">
        {/* Background Layer */}
        <div className="absolute inset-0 z-0 animated-gradient"></div>
        
        {videoId && (
            <div className="absolute inset-0 z-0 w-full h-full overflow-hidden">
                <iframe
                    className="absolute top-1/2 left-1/2 w-full h-full min-w-full min-h-full object-cover transform -translate-x-1/2 -translate-y-1/2 blur-sm scale-110"
                    src={`https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=0&showinfo=0&autohide=1&modestbranding=1`}
                    frameBorder="0"
                    allow="autoplay; encrypted-media"
                    allowFullScreen
                    title="Background Video"
                ></iframe>
                 <div className="absolute inset-0 bg-black/50 z-10"></div>
            </div>
        )}
        
        {settings.type === BackgroundType.AUDIO && settings.src && (
          <audio src={settings.src} autoPlay loop volume={0.1}></audio>
        )}

        {/* Content Layer */}
        <div className="relative z-10">
          <HashRouter>
            <Routes>
              <Route path="/" element={<MainPage />} />
              <Route path="/preview/:fileId" element={<PreviewPage />} />
              <Route path="/admin" element={<AdminPage />} />
            </Routes>
          </HashRouter>
        </div>
      </div>
    </BackgroundContext.Provider>
  );
};

export default App;
