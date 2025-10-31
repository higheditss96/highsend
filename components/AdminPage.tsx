
import React, { useState, useEffect } from 'react';
import { useBackground } from '../App';
import { BackgroundType } from '../types';

const ADMIN_PASSWORD = 'admin'; // In a real app, this would be handled securely.

const AdminPage: React.FC = () => {
    const { settings, setSettings } = useBackground();
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    
    const [youtubeLink, setYoutubeLink] = useState('');
    const [audioFile, setAudioFile] = useState<File | null>(null);
    const [audioFileName, setAudioFileName] = useState<string | null>(null);
    const [statusMessage, setStatusMessage] = useState('');

    useEffect(() => {
        if (settings.type === BackgroundType.VIDEO && settings.src) {
            setYoutubeLink(settings.src);
        } else {
            setYoutubeLink('');
        }
        if (settings.type === BackgroundType.AUDIO && settings.src) {
            setAudioFileName('Current Audio Background');
        }
    }, [settings]);

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (password === ADMIN_PASSWORD) {
            setIsAuthenticated(true);
            setError('');
        } else {
            setError('Incorrect password.');
        }
    };

    const handleSetBackground = () => {
        if (youtubeLink) {
            setSettings({ type: BackgroundType.VIDEO, src: youtubeLink });
            setStatusMessage('Background updated to YouTube video.');
        } else if (audioFile) {
            const audioUrl = URL.createObjectURL(audioFile);
            setSettings({ type: BackgroundType.AUDIO, src: audioUrl });
            setStatusMessage('Background updated to MP3 audio.');
        } else if (!youtubeLink && !audioFile) {
          setStatusMessage('Please provide a link or a file.');
        }
        setTimeout(() => setStatusMessage(''), 3000);
    };

    const handleClearBackground = () => {
        setSettings({ type: BackgroundType.NONE, src: null });
        setYoutubeLink('');
        setAudioFile(null);
        setAudioFileName(null);
        setStatusMessage('Background cleared.');
        setTimeout(() => setStatusMessage(''), 3000);
    };

    const handleAudioFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setAudioFile(e.target.files[0]);
            setAudioFileName(e.target.files[0].name);
            setYoutubeLink('');
        }
    };

    const getYoutubeVideoId = (url: string): string | null => {
      if(!url) return null;
      const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
      const match = url.match(regExp);
      return (match && match[2].length === 11) ? match[2] : null;
    };

    if (!isAuthenticated) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <form onSubmit={handleLogin} className="p-8 bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl shadow-lg w-full max-w-sm">
                    <h1 className="text-2xl font-bold text-center mb-6">Admin Login</h1>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter password"
                        className="w-full bg-black/30 border border-gray-600 rounded-lg px-4 py-2 mb-4 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                    <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                        Login
                    </button>
                    {error && <p className="text-red-500 text-center mt-4">{error}</p>}
                </form>
            </div>
        );
    }

    return (
        <div className="flex items-center justify-center min-h-screen p-4">
            <div className="p-8 bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl shadow-lg w-full max-w-2xl">
                <h1 className="text-3xl font-bold text-center mb-6">Background Settings</h1>
                
                {statusMessage && <div className="bg-green-500/20 border border-green-500 text-white text-center p-2 rounded-lg mb-4">{statusMessage}</div>}

                <div className="space-y-6">
                    <div>
                        <label className="block text-gray-300 mb-2">1. Paste YouTube Link (for video background)</label>
                        <input
                            type="text"
                            value={youtubeLink}
                            onChange={(e) => {
                                setYoutubeLink(e.target.value);
                                setAudioFile(null);
                                setAudioFileName(null);
                            }}
                            placeholder="https://www.youtube.com/watch?v=..."
                            className="w-full bg-black/30 border border-gray-600 rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500"
                        />
                    </div>
                    
                    <div className="text-center text-gray-400">OR</div>

                    <div>
                        <label className="block text-gray-300 mb-2">2. Upload MP3 File (for audio background)</label>
                        <label className="w-full flex items-center justify-center bg-black/30 border border-gray-600 rounded-lg px-4 py-2 text-gray-400 cursor-pointer hover:border-gray-400">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path d="M13 10a1 1 0 011-1h1a1 1 0 110 2h-1a1 1 0 01-1-1zM5 11a1 1 0 100-2H4a1 1 0 100 2h1zM6 7a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zM2 10a1 1 0 011-1h1a1 1 0 110 2H3a1 1 0 01-1-1z" /><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-6a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0110 4zm0 10a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0110 14z" clipRule="evenodd" /></svg>
                            <span className="truncate">{audioFileName || 'Choose an MP3 file'}</span>
                            <input type="file" accept="audio/mpeg" onChange={handleAudioFileChange} className="hidden" />
                        </label>
                    </div>
                </div>

                <div className="mt-8 flex flex-col sm:flex-row gap-4">
                    <button onClick={handleSetBackground} className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-lg transition-colors">
                        Set Background
                    </button>
                    <button onClick={handleClearBackground} className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-4 rounded-lg transition-colors">
                        Clear Background
                    </button>
                </div>

                 <div className="mt-6 border-t border-gray-700 pt-4">
                    <h3 className="text-lg font-semibold mb-2">Current Active Background</h3>
                    <p className="text-gray-300">
                        Type: <span className="font-bold text-red-400">{settings.type.toUpperCase()}</span>
                    </p>
                    {settings.src && (
                        <div className="mt-2">
                            {settings.type === 'video' && getYoutubeVideoId(settings.src) && (
                                <iframe className="w-full aspect-video rounded-lg" src={`https://www.youtube.com/embed/${getYoutubeVideoId(settings.src)}`} title="YouTube video player" frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen></iframe>
                            )}
                            {settings.type === 'audio' && (
                                <audio controls src={settings.src} className="w-full"></audio>
                            )}
                        </div>
                    )}
                 </div>
            </div>
        </div>
    );
};

export default AdminPage;
