
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { UploadedFile } from '../types';
import { fileStore } from './MainPage';
import VideoPlayer from './VideoPlayer';

const PreviewPage: React.FC = () => {
    const { fileId } = useParams<{ fileId: string }>();
    const [file, setFile] = useState<UploadedFile | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (fileId && fileStore[fileId]) {
            const fileData = fileStore[fileId];
            if(Date.now() > fileData.expiryTimestamp) {
                setError("This link has expired.");
                setFile(null);
                delete fileStore[fileId];
            } else {
                setFile(fileData);
            }
        } else {
            setError("File not found or link is invalid.");
        }
    }, [fileId]);

    const handleDownload = () => {
        if (!file) return;
        const a = document.createElement('a');
        a.href = file.url;
        a.download = file.name;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-black/50">
             <Link to="/" className="absolute top-6 left-6 text-2xl font-bold tracking-tighter text-white">HIGHSEND</Link>
            {error && <div className="text-red-500 text-2xl font-semibold">{error}</div>}
            {file && (
                <div className="flex flex-col items-center w-full max-w-lg md:max-w-xl lg:max-w-2xl">
                     <p className="mb-4 text-gray-300">Preview in cinematic mode</p>
                    <div className="w-full max-w-[405px] shadow-2xl shadow-red-500/10 rounded-2xl overflow-hidden" style={{ aspectRatio: '9 / 16' }}>
                       <div className="w-full h-full bg-black">
                         {file.type.startsWith('video/') || file.type.startsWith('audio/') ? (
                             <VideoPlayer src={file.url} />
                         ) : file.type.startsWith('image/') ? (
                            <img src={file.url} alt={file.name} className="w-full h-full object-contain" />
                         ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center bg-gray-900 text-white p-8">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-24 w-24 text-gray-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                </svg>
                                <p className="text-xl font-semibold break-all">{file.name}</p>
                                <p className="text-gray-400 mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                                <p className="mt-4 text-center text-gray-500">Preview not available for this file type.</p>
                            </div>
                         )}
                       </div>
                    </div>

                    <div className="mt-8 w-full max-w-sm">
                        <button 
                            onClick={handleDownload}
                            className="relative w-full text-white font-bold py-4 px-6 rounded-xl overflow-hidden
                            bg-white/10 backdrop-blur-lg border border-white/20
                            hover:shadow-lg hover:shadow-red-500/20 active:scale-95 transition-all duration-300 group">
                            <span className="absolute inset-0 download-button-gradient opacity-50 group-hover:opacity-100 transition-opacity"></span>
                            <span className="relative z-10">Download File</span>
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PreviewPage;
