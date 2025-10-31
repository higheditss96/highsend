
import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadedFile } from '../types';
import Footer from './Footer';

// A mock file store since we don't have a backend
export const fileStore: { [key: string]: UploadedFile } = {};

const MainPage: React.FC = () => {
    const [isUploading, setIsUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [uploadSpeed, setUploadSpeed] = useState(0);
    const [fileInfo, setFileInfo] = useState<UploadedFile | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const navigate = useNavigate();

    const handleFileUpload = useCallback((file: File) => {
        if (isUploading || fileInfo) return;

        setIsUploading(true);
        setProgress(0);
        setUploadSpeed(0);
        setFileInfo(null);

        const fileSize = file.size;
        const mockUploadDuration = Math.max(2000, fileSize / 500000); // at least 2s, simulate ~4MB/s
        const startTime = Date.now();

        const interval = setInterval(() => {
            const elapsedTime = Date.now() - startTime;
            const currentProgress = Math.min(100, (elapsedTime / mockUploadDuration) * 100);
            const bytesUploaded = (currentProgress / 100) * fileSize;
            const speed = bytesUploaded / (elapsedTime / 1000) / 1024 / 1024; // MB/s
            
            setProgress(currentProgress);
            setUploadSpeed(speed);

            if (currentProgress >= 100) {
                clearInterval(interval);
                setIsUploading(false);
                const fileId = Math.random().toString(36).substring(2, 11);
                const expiryHours = 24; // 1 day
                const newFile: UploadedFile = {
                    id: fileId,
                    name: file.name,
                    size: file.size,
                    type: file.type,
                    url: URL.createObjectURL(file),
                    expiryTimestamp: Date.now() + expiryHours * 60 * 60 * 1000,
                };
                fileStore[fileId] = newFile;
                setFileInfo(newFile);
            }
        }, 50);

    }, [isUploading, fileInfo]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            handleFileUpload(e.target.files[0]);
        }
    };

    const onDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFileUpload(e.dataTransfer.files[0]);
        }
    }, [handleFileUpload]);
    
    const onDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const onDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const onDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const copyLinkToClipboard = () => {
        if (fileInfo) {
            navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}#/preview/${fileInfo.id}`);
            alert('Link copied to clipboard!');
        }
    };
    
    const resetUploader = () => {
      setFileInfo(null);
      setIsUploading(false);
      setProgress(0);
    }

    return (
        <div className="flex flex-col items-center justify-center min-h-screen p-4 sm:p-6 lg:p-8">
            <main className="flex-grow flex flex-col items-center justify-center text-center">
                <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-2 text-white">HIGHSEND</h1>
                <p className="text-lg md:text-xl text-gray-300 mb-2">Send large files beautifully.</p>
                <p className="text-md md:text-lg text-gray-400 mb-12">Fast. Private. Direct.</p>

                <div className="w-full max-w-md lg:max-w-lg">
                    <div
                        onDrop={onDrop}
                        onDragOver={onDragOver}
                        onDragEnter={onDragEnter}
                        onDragLeave={onDragLeave}
                        className={`relative w-full min-h-[16rem] border-2 border-dashed rounded-2xl transition-all duration-300 flex flex-col items-center justify-center space-y-4 p-4
                        ${isDragging ? 'border-red-500 bg-white/5' : 'border-gray-600 bg-white/5 backdrop-blur-md'}
                        ${!isUploading && !fileInfo ? 'hover:border-gray-400 cursor-pointer' : ''}`}
                    >
                        <input
                            type="file"
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            onChange={handleFileChange}
                            disabled={isUploading || !!fileInfo}
                        />
                         {!isUploading && !fileInfo && (
                             <>
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                </svg>
                                <p className="text-gray-300">Drop your files here, or <span className="text-red-500 font-semibold">click to browse</span></p>
                            </>
                         )}

                         {isUploading && (
                            <div className="w-full px-8 flex flex-col items-center text-center">
                                <p className="text-white mb-2">Uploading...</p>
                                <div className="w-full bg-gray-700 rounded-full h-2.5 mb-2">
                                    <div className="bg-red-600 h-2.5 rounded-full transition-all duration-150" style={{ width: `${progress}%` }}></div>
                                </div>
                                <div className="text-sm text-gray-400 w-full flex justify-between">
                                    <span>{progress.toFixed(0)}%</span>
                                    <span>{uploadSpeed > 0 ? `${uploadSpeed.toFixed(2)} MB/s` : 'Calculating...'}</span>
                                </div>
                            </div>
                         )}

                         {fileInfo && (
                            <div className="w-full px-8 flex flex-col items-center text-center">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-green-500 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                                <p className="text-white font-semibold">Upload Complete!</p>
                                <p className="text-sm text-gray-400 truncate w-full">{fileInfo.name}</p>
                                <div className="mt-4 flex flex-col sm:flex-row gap-2 w-full">
                                    <button onClick={copyLinkToClipboard} className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                                        Copy Link
                                    </button>
                                    <button onClick={() => navigate(`/preview/${fileInfo.id}`)} className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                                        Open Preview
                                    </button>
                                </div>
                                <button onClick={resetUploader} className="mt-2 text-sm text-gray-500 hover:text-white">Upload another file</button>
                            </div>
                         )}
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default MainPage;
