
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { PlayIcon, PauseIcon, VolumeHighIcon, VolumeOffIcon, FullscreenEnterIcon, FullscreenExitIcon } from './icons/PlayerIcons';

interface VideoPlayerProps {
  src: string;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ src }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isControlsVisible, setIsControlsVisible] = useState(true);
  const [hoverTime, setHoverTime] = useState<number | null>(null);

  const controlsTimeoutRef = useRef<number | null>(null);

  const hideControls = useCallback(() => {
    if (videoRef.current && !videoRef.current.paused) {
      setIsControlsVisible(false);
    }
  }, []);

  const showControls = useCallback(() => {
    setIsControlsVisible(true);
    if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
    }
    controlsTimeoutRef.current = window.setTimeout(hideControls, 3000);
  }, [hideControls]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => setCurrentTime(video.currentTime);
    const handleDurationChange = () => setDuration(video.duration);
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    
    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('loadedmetadata', handleDurationChange);
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    
    showControls();

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('loadedmetadata', handleDurationChange);
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      if(controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    };
  }, [showControls]);

  const togglePlay = () => {
    if (videoRef.current) {
      videoRef.current.paused ? videoRef.current.play() : videoRef.current.pause();
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
      videoRef.current.muted = newVolume === 0;
    }
  };

  const toggleMute = () => {
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    if (videoRef.current) videoRef.current.muted = newMuted;
  };

  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (timelineRef.current && videoRef.current && duration > 0) {
      const rect = timelineRef.current.getBoundingClientRect();
      const pos = (e.clientX - rect.left) / rect.width;
      videoRef.current.currentTime = pos * duration;
    }
  };

  const handleTimelineHover = (e: React.MouseEvent<HTMLDivElement>) => {
    if (timelineRef.current && duration) {
        const rect = timelineRef.current.getBoundingClientRect();
        const pos = (e.clientX - rect.left) / rect.width;
        setHoverTime(pos * duration);
    }
  };

  const formatTime = (time: number) => {
    if (isNaN(time) || time === 0) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const changePlaybackRate = (rate: number) => {
    setPlaybackRate(rate);
    if (videoRef.current) videoRef.current.playbackRate = rate;
  };

  const toggleFullscreen = () => {
    if (!playerContainerRef.current) return;
    if (!document.fullscreenElement) {
      playerContainerRef.current.requestFullscreen().catch(err => {
        alert(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  useEffect(() => {
    const onFullscreenChange = () => {
        setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  return (
    <div
      ref={playerContainerRef}
      className="relative w-full h-full bg-black group/player"
      onMouseMove={showControls}
      onMouseLeave={hideControls}
    >
      <video ref={videoRef} src={src} className="w-full h-full object-contain" onClick={togglePlay}/>

      <div
        className={`absolute bottom-0 left-0 right-0 p-2 sm:p-4 bg-gradient-to-t from-black/70 to-transparent transition-opacity duration-300 ${
          isControlsVisible ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={e => e.stopPropagation()}
      >
        <div 
          ref={timelineRef} 
          className="relative h-1 bg-white/30 cursor-pointer group/timeline rounded-full"
          onClick={handleTimelineClick}
          onMouseMove={handleTimelineHover}
          onMouseLeave={() => setHoverTime(null)}
        >
          <div className="absolute top-0 left-0 h-full bg-red-600 rounded-full" style={{ width: `${(currentTime / duration) * 100}%` }}></div>
          <div className="absolute h-3 w-3 bg-red-600 rounded-full top-1/2 -translate-y-1/2 opacity-0 group-hover/timeline:opacity-100 transition-opacity" style={{ left: `calc(${(currentTime / duration) * 100}% - 6px)` }}></div>
          {hoverTime !== null && (
            <div className="absolute bottom-4 -translate-x-1/2 bg-black/80 text-white text-xs px-2 py-1 rounded" style={{left: `${(hoverTime / duration) * 100}%`}}>
                {formatTime(hoverTime)}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center space-x-2 sm:space-x-4">
            <button onClick={togglePlay} className="text-white p-1">
              {isPlaying ? <PauseIcon className="w-6 h-6" /> : <PlayIcon className="w-6 h-6" />}
            </button>
            <div className="flex items-center group/volume space-x-2">
                <button onClick={toggleMute} className="text-white p-1">
                    {isMuted || volume === 0 ? <VolumeOffIcon className="w-6 h-6" /> : <VolumeHighIcon className="w-6 h-6" />}
                </button>
                <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={isMuted ? 0 : volume}
                    onChange={handleVolumeChange}
                    className="w-0 group-hover/volume:w-16 sm:group-hover/volume:w-20 transition-all duration-300 h-1 accent-red-600 cursor-pointer"
                />
            </div>
            <div className="text-white text-xs sm:text-sm">
              {formatTime(currentTime)} / {formatTime(duration)}
            </div>
          </div>
          <div className="flex items-center space-x-2 sm:space-x-4">
             <div className="relative group/speed">
                 <button className="text-white text-xs sm:text-sm w-12">{playbackRate}x</button>
                 <div className="absolute bottom-full mb-2 right-1/2 translate-x-1/2 bg-black/80 rounded-md p-1 opacity-0 pointer-events-none group-hover/speed:opacity-100 group-hover/speed:pointer-events-auto transition-opacity">
                     {[2, 1.5, 1.25, 1].map(rate => (
                         <button key={rate} onClick={() => changePlaybackRate(rate)} className={`block w-full text-left px-3 py-1 text-sm rounded ${playbackRate === rate ? 'bg-red-600' : ''} hover:bg-white/20`}>
                             {rate}x
                         </button>
                     ))}
                 </div>
             </div>
            <button onClick={toggleFullscreen} className="text-white p-1">
              {isFullscreen ? <FullscreenExitIcon className="w-6 h-6" /> : <FullscreenEnterIcon className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;
