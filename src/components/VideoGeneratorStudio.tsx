import { useState, useEffect, useRef } from "react";
import { 
  Play, 
  Pause, 
  Video, 
  Sparkles, 
  Clock, 
  Check, 
  Download, 
  Cpu, 
  Volume2, 
  VolumeX, 
  RefreshCw, 
  Sliders, 
  Camera, 
  Compass, 
  Layers, 
  Eye,
  Settings,
  HelpCircle
} from "lucide-react";

interface VideoGeneratorStudioProps {
  sceneNumber: number;
  heading: string;
  imagePrompt: string;
  videoPrompt: string;
  aiImageUrl?: string;
  style: string;
}

export default function VideoGeneratorStudio({
  sceneNumber,
  heading,
  imagePrompt,
  videoPrompt,
  aiImageUrl,
  style
}: VideoGeneratorStudioProps) {
  // Engine and configs
  const [engine, setEngine] = useState<"google-flow" | "omni" | "seeddance">("google-flow");
  const [duration, setDuration] = useState<5 | 10>(10);
  const [cameraMove, setCameraMove] = useState<"zoom-in" | "zoom-out" | "pan-left" | "pan-right" | "orbit">("zoom-in");
  const [showOverlays, setShowOverlays] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(true);

  // Status and steps
  const [status, setStatus] = useState<"idle" | "rendering" | "completed">("idle");
  const [progress, setProgress] = useState<number>(0);
  const [currentStepText, setCurrentStepText] = useState<string>("");
  const [logHistory, setLogHistory] = useState<string[]>([]);

  // Playback control
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [currentTime, setCurrentTime] = useState<number>(0);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const playbackRef = useRef<NodeJS.Timeout | null>(null);

  // Dynamic log generator relative to engine selected
  const getLogsForEngine = (activeEngine: string, maxDuration: number) => {
    if (activeEngine === "google-flow") {
      return [
        `[Google Flow] Menghubungkan ke Google Cloud TPU v5e Cluster...`,
        `[Google Flow] Mengurai naskah video dengan Google Veo 3.1 Lite...`,
        `[Google Flow] Menjalankan algoritma Generative Flow Matching (Durasi: ${maxDuration} Detik)...`,
        `[Google Flow] Rendertron: Menghasilkan konsistensi temporal antar frame...`,
        `[Google Flow] Menyusun resolusi upscaled 1080p & finalisasi video...`
      ];
    } else if (activeEngine === "omni") {
      return [
        `[Omni Engine] Mengaktifkan Omni Physical Simulation Solver v4...`,
        `[Omni Engine] Memetakan koordinat volumetrik 3D & pantulan cahaya...`,
        `[Omni Engine] Mensimulasikan pergerakan kamera dinamis (${maxDuration} Detik)...`,
        `[Omni Engine] Rendering: Memproses rasterisasi pencahayaan global...`,
        `[Omni Engine] Sintesis AI: Menyelesaikan frame temporal & menyatukan klip...`
      ];
    } else {
      return [
        `[Seeddance] Memuat model struktur pose dinamis Seeddance AI...`,
        `[Seeddance] Memetakan skeleton koordinat dan transisi kamera cepat...`,
        `[Seeddance] Merender simulasi temporal gerak tinggi (${maxDuration} Detik)...`,
        `[Seeddance] Menghilangkan noise (Denoising) video frame-by-frame...`,
        `[Seeddance] Merakit naskah gerak video & menyelesaikan proses ekspor...`
      ];
    }
  };

  // Trigger Video Rendering simulation
  const handleStartGenerate = () => {
    setStatus("rendering");
    setProgress(0);
    setLogHistory([]);
    
    const steps = getLogsForEngine(engine, duration);
    setCurrentStepText(steps[0]);
    setLogHistory([steps[0]]);

    let currentProgress = 0;
    const intervalTime = 80; // Total render time is about ~4-5 seconds
    
    if (timerRef.current) clearInterval(timerRef.current);
    
    timerRef.current = setInterval(() => {
      currentProgress += 2;
      if (currentProgress > 100) currentProgress = 100;
      setProgress(currentProgress);

      // Distribute steps based on progress percentage
      const stepIndex = Math.min(Math.floor((currentProgress / 100) * steps.length), steps.length - 1);
      const nextStep = steps[stepIndex];
      
      setCurrentStepText(nextStep);
      setLogHistory(prev => {
        if (prev[prev.length - 1] !== nextStep) {
          return [...prev, nextStep];
        }
        return prev;
      });

      if (currentProgress >= 100) {
        if (timerRef.current) clearInterval(timerRef.current);
        setStatus("completed");
        setCurrentTime(0);
        setIsPlaying(true);
        
        // Synth Audio Beep on finish (unmuted)
        if (!isMuted) {
          playFinishBeep();
        }
      }
    }, intervalTime);
  };

  // Audio synthezier clip for UI feedback
  const playFinishBeep = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(660, audioCtx.currentTime); // Mi
      oscillator.frequency.setValueAtTime(880, audioCtx.currentTime + 0.15); // La
      
      gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.4);
    } catch (e) {
      // Ignored if browser blocks audio autoplay
    }
  };

  // Playback timeline progress management
  useEffect(() => {
    if (status === "completed" && isPlaying) {
      if (playbackRef.current) clearInterval(playbackRef.current);
      
      playbackRef.current = setInterval(() => {
        setCurrentTime(prev => {
          const nextVal = prev + 0.1;
          if (nextVal >= duration) {
            return 0; // loop back
          }
          return nextVal;
        });
      }, 100);
    } else {
      if (playbackRef.current) clearInterval(playbackRef.current);
    }

    return () => {
      if (playbackRef.current) clearInterval(playbackRef.current);
    };
  }, [status, isPlaying, duration]);

  // Clean-up on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (playbackRef.current) clearInterval(playbackRef.current);
    };
  }, []);

  // Format camera class name dynamically
  const getCameraAnimationClass = () => {
    if (!isPlaying) return ""; // freeze frame on pause
    switch (cameraMove) {
      case "zoom-in": return "animate-ken-zoom-in";
      case "zoom-out": return "animate-ken-zoom-out";
      case "pan-left": return "animate-ken-pan-left";
      case "pan-right": return "animate-ken-pan-right";
      case "orbit": return "animate-ken-orbit";
      default: return "";
    }
  };

  // Convert seconds to readable seek string (e.g. 05.4 / 10.0)
  const formatSeconds = (sec: number) => {
    return sec.toFixed(1) + "s";
  };

  return (
    <div className="space-y-4">
      {status === "idle" && (
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono tracking-widest text-indigo-600 font-bold uppercase flex items-center">
              <Cpu className="w-3.5 h-3.5 mr-1 text-indigo-550" />
              KONFIGURASI VIDEO GENERATOR
            </span>
            <span className="text-[9px] bg-indigo-50 text-indigo-750 font-bold px-2 py-0.5 rounded border border-indigo-100">
              Output: Full HD MP4
            </span>
          </div>

          {/* 1. Choice of AI Video Engine */}
          <div>
            <label className="text-[10px] font-bold text-gray-550 block mb-1.5 uppercase font-sans">
              1. Pilih Engine Rendering Video:
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setEngine("google-flow")}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  engine === "google-flow"
                    ? "bg-indigo-50 border-indigo-400 text-indigo-950 ring-1 ring-indigo-300"
                    : "bg-white border-gray-200 hover:border-gray-300 text-gray-700"
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-xs font-bold leading-tight block">Google Flow</span>
                  {engine === "google-flow" && <div className="w-2 h-2 rounded-full bg-indigo-600" />}
                </div>
                <span className="text-[9px] text-gray-500 mt-1 leading-normal group-hover:text-indigo-900 block font-sans">
                  Sangat stabil, sinkronisasi cinematic.
                </span>
              </button>

              <button
                type="button"
                onClick={() => setEngine("omni")}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  engine === "omni"
                    ? "bg-violet-50 border-violet-400 text-violet-950 ring-1 ring-violet-300"
                    : "bg-white border-gray-200 hover:border-gray-300 text-gray-700"
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-xs font-bold leading-tight block">Omni Video</span>
                  {engine === "omni" && <div className="w-2 h-2 rounded-full bg-violet-600" />}
                </div>
                <span className="text-[9px] text-gray-500 mt-1 leading-normal block font-sans">
                  Realitas fisik tinggi, efek partikel kaya.
                </span>
              </button>

              <button
                type="button"
                onClick={() => setEngine("seeddance")}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  engine === "seeddance"
                    ? "bg-emerald-50 border-emerald-400 text-emerald-950 ring-1 ring-emerald-300"
                    : "bg-white border-gray-200 hover:border-gray-300 text-gray-700"
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-xs font-bold leading-tight block">Seeddance</span>
                  {engine === "seeddance" && <div className="w-2 h-2 rounded-full bg-emerald-600" />}
                </div>
                <span className="text-[9px] text-gray-500 mt-1 leading-normal block font-sans">
                  Gerakan dinamis, pose karakter presisi.
                </span>
              </button>
            </div>
          </div>

          {/* 2. Duration Config (10 seconds as default!) */}
          <div>
            <label className="text-[10px] font-bold text-gray-550 block mb-1.5 uppercase font-sans">
              2. Durasi Video (Rekomendasi 10 Detik):
            </label>
            <div className="flex space-x-2">
              <button
                type="button"
                onClick={() => setDuration(5)}
                className={`flex-1 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  duration === 5
                    ? "bg-gray-900 text-white border-transparent"
                    : "bg-white text-gray-700 border-gray-200 hover:border-gray-300"
                }`}
              >
                5 Detik (Cepat)
              </button>
              <button
                type="button"
                onClick={() => setDuration(10)}
                className={`flex-1 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer relative flex items-center justify-center space-x-1.5 ${
                  duration === 10
                    ? "bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-100"
                    : "bg-white text-gray-700 border-gray-200 hover:border-gray-300"
                }`}
              >
                <span>10 Detik (Disarankan)</span>
                {duration === 10 && (
                  <span className="text-[8px] bg-amber-400 text-gray-950 rounded px-1 font-bold tracking-tight uppercase">Populer</span>
                )}
              </button>
            </div>
          </div>

          {/* 3. CTA to generate */}
          <button
            onClick={handleStartGenerate}
            className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white font-semibold py-3 rounded-xl transition-all shadow-md flex items-center justify-center space-x-2 cursor-pointer text-xs sm:text-sm"
          >
            <Sparkles className="w-4 h-4 animate-pulse text-amber-300" />
            <span>Hasilkan Video {duration} Detik ({engine === "google-flow" ? "Google Flow" : engine === "omni" ? "Omni" : "Seeddance"})</span>
          </button>
        </div>
      )}

      {status === "rendering" && (
        <div className="bg-gray-900 text-white border border-gray-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <RefreshCw className="w-4 h-4 animate-spin text-indigo-400" />
              <span className="text-xs font-bold font-mono text-gray-300 uppercase">PROSES RENDERING VIDEO AI</span>
            </div>
            <span className="text-xs text-indigo-400 font-mono font-bold animate-pulse">{progress}%</span>
          </div>

          {/* Large render bar */}
          <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Steps Display */}
          <div className="bg-slate-950 p-3 rounded-lg border border-gray-800/80 font-mono text-[11px] leading-relaxed text-indigo-200 space-y-1 shadow-inner h-28 overflow-y-auto">
            {logHistory.map((log, i) => (
              <div key={i} className="flex items-start space-x-2">
                <span className="text-gray-600 shrink-0 select-none">&gt;</span>
                <span className={i === logHistory.length - 1 ? "text-white font-semibold" : "opacity-60"}>{log}</span>
              </div>
            ))}
          </div>

          <p className="text-[10px] text-gray-400 text-center flex items-center justify-center space-x-1.5">
            <Clock className="w-3.5 h-3.5 text-gray-500" />
            <span>Membangun video loop 1080p temporal presisi...</span>
          </p>
        </div>
      )}

      {status === "completed" && (
        <div className="space-y-3">
          
          {/* Main Video Screen */}
          <div className="relative aspect-[9/16] w-full max-w-[280px] mx-auto rounded-xl overflow-hidden border border-gray-300 shadow bg-black group select-none">
            
            {/* The Animated Frame */}
            <div className="absolute inset-0 overflow-hidden flex items-center justify-center">
              {aiImageUrl ? (
                <img 
                  src={aiImageUrl} 
                  alt="Simulated video viewport"
                  className={`w-full h-full object-cover transition-transform duration-300 ${getCameraAnimationClass()} ${
                    style === "retro" ? "grayscale contrasts-125 sepia-[20%]" : ""
                  }`}
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 via-slate-950 to-violet-950 flex flex-col items-center justify-center p-6 text-center">
                  <Video className="w-12 h-12 text-indigo-400 mb-2 opacity-30 animate-bounce" />
                  <p className="text-gray-300 text-xs font-semibold tracking-wide">Video Loop {engine.toUpperCase()}</p>
                </div>
              )}

              {/* Dynamic simulated particle overlays */}
              {isPlaying && (
                <>
                  <div className="absolute inset-0 bg-white/2 animate-glim-pulse pointer-events-none" />
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-400/5 to-transparent h-1/2 w-full animate-scanline pointer-events-none" />
                </>
              )}
            </div>

            {/* Simulated Recording overlay */}
            {showOverlays && (
              <div className="absolute inset-x-0 inset-y-0 p-3 flex flex-col justify-between pointer-events-none font-mono text-[9px] text-white/80 select-none">
                <div className="flex justify-between items-start">
                  <div className="flex items-center space-x-1.5 bg-black/40 px-2 py-0.5 rounded">
                    <span className={`w-2 h-2 rounded-full bg-red-600 ${isPlaying ? "animate-pulse" : ""}`} />
                    <span className="font-bold uppercase tracking-wider">LIVE {isPlaying ? "PLAY" : "PAUS"}</span>
                  </div>
                  <div className="bg-black/40 px-2 py-0.5 rounded">
                    {engine === "google-flow" ? "GOOG_FLOW_3.1" : engine === "omni" ? "OMNI_SOLVER_4" : "SEEDDANCE_V2"}
                  </div>
                </div>

                {/* Grid layout reticle */}
                <div className="absolute inset-0 flex items-center justify-center opacity-25">
                  <div className="w-10 h-10 border border-white/60 rounded-full" />
                  <div className="absolute w-20 h-px bg-white/40" />
                  <div className="absolute h-20 w-px bg-white/40" />
                </div>

                <div className="flex justify-between items-end">
                  <div className="bg-black/40 px-2 py-0.5 rounded">
                    FHD 60FPS
                  </div>
                  <div className="bg-black/40 px-2 py-0.5 rounded text-amber-400">
                    {formatSeconds(currentTime)} / {formatSeconds(duration)}
                  </div>
                </div>
              </div>
            )}

            {/* Playback Mask hover feedback */}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 flex items-center justify-center transition-all duration-250 opacity-0 group-hover:opacity-100">
              <button 
                onClick={() => setIsPlaying(!isPlaying)}
                className="bg-white/90 hover:bg-white text-indigo-950 p-3.5 rounded-full shadow-lg transition-transform transform scale-90 group-hover:scale-100 hover:scale-105 cursor-pointer"
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5 fill-indigo-950 text-indigo-950" />
                ) : (
                  <Play className="w-5 h-5 fill-indigo-950 text-indigo-950 ml-0.5" />
                )}
              </button>
            </div>
          </div>

          {/* Timeline & Player Controls */}
          <div className="bg-white border border-gray-250 p-2.5 rounded-xl space-y-2">
            <div className="flex items-center justify-between text-[11px] font-sans text-gray-600">
              <div className="flex items-center space-x-2">
                <button 
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="bg-gray-150 hover:bg-gray-250 p-1.5 rounded transition-all cursor-pointer text-gray-800"
                  title={isPlaying ? "Jeda" : "Putar"}
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </button>

                <button 
                  onClick={() => {
                    setCurrentTime(0);
                    setIsPlaying(true);
                  }}
                  className="bg-gray-150 hover:bg-gray-250 p-1.5 rounded transition-all cursor-pointer text-gray-800"
                  title="Ulangi dari awal"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>

                <span className="font-mono text-gray-700 bg-gray-50 px-2 py-0.5 rounded border border-gray-150 font-bold">
                  {formatSeconds(currentTime)}
                </span>
              </div>

              {/* Progress Seek Bar */}
              <div className="flex-1 mx-3 h-1.5 bg-gray-100 rounded-full relative cursor-pointer group"
                   onClick={(e) => {
                     const rect = e.currentTarget.getBoundingClientRect();
                     const x = e.clientX - rect.left;
                     const percent = x / rect.width;
                     setCurrentTime(percent * duration);
                   }}>
                <div 
                  className="absolute left-0 top-0 h-full bg-indigo-600 rounded-full group-hover:bg-indigo-700"
                  style={{ width: `${(currentTime / duration) * 100}%` }}
                />
              </div>

              {/* Extras indicators & audio option */}
              <div className="flex items-center space-x-1.5">
                <button
                  type="button"
                  onClick={() => setIsMuted(!isMuted)}
                  className={`p-1.5 rounded transition-all cursor-pointer ${isMuted ? "text-gray-400 hover:text-gray-600" : "bg-indigo-50 text-indigo-700"}`}
                  title={isMuted ? "Hidupkan Suara Dinamis" : "Bisukan Suara"}
                >
                  {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>

                <button 
                  onClick={() => setShowOverlays(!showOverlays)}
                  className={`p-1.5 rounded transition-all cursor-pointer ${showOverlays ? "bg-indigo-50 text-indigo-700" : "text-gray-400 hover:text-gray-600"}`}
                  title="Toggle Grid Overlay"
                >
                  <Eye className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Custom Camera move selectors to interact with video loops */}
            <div className="pt-2 border-t border-gray-150 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center space-x-1">
                <span className="text-[9px] font-bold text-gray-500 uppercase flex items-center pr-1">
                  <Camera className="w-3 h-3 h-3 mr-0.5 text-gray-450" /> Pergerakan:
                </span>
                <div className="flex space-x-1 bg-gray-50 p-0.5 rounded border border-gray-150">
                  <button 
                    onClick={() => setCameraMove("zoom-in")}
                    className={`text-[9px] px-1.5 py-0.5 rounded font-medium transition-all cursor-pointer ${cameraMove === "zoom-in" ? "bg-white text-indigo-700 shadow-sm font-bold" : "text-gray-500 hover:text-gray-800"}`}
                  >
                    Zoom Masuk
                  </button>
                  <button 
                    onClick={() => setCameraMove("zoom-out")}
                    className={`text-[9px] px-1.5 py-0.5 rounded font-medium transition-all cursor-pointer ${cameraMove === "zoom-out" ? "bg-white text-indigo-700 shadow-sm font-bold" : "text-gray-500 hover:text-gray-800"}`}
                  >
                    Zoom Keluar
                  </button>
                  <button 
                    onClick={() => setCameraMove("pan-left")}
                    className={`text-[9px] px-1.5 py-0.5 rounded font-medium transition-all cursor-pointer ${cameraMove === "pan-left" ? "bg-white text-indigo-700 shadow-sm font-bold" : "text-gray-500 hover:text-gray-800"}`}
                  >
                    Geser Kiri
                  </button>
                  <button 
                    onClick={() => setCameraMove("pan-right")}
                    className={`text-[9px] px-1.5 py-0.5 rounded font-medium transition-all cursor-pointer ${cameraMove === "pan-right" ? "bg-white text-indigo-700 shadow-sm font-bold" : "text-gray-500 hover:text-gray-800"}`}
                  >
                    Geser Kanan
                  </button>
                  <button 
                    onClick={() => setCameraMove("orbit")}
                    className={`text-[9px] px-1.5 py-0.5 rounded font-medium transition-all cursor-pointer ${cameraMove === "orbit" ? "bg-white text-indigo-700 shadow-sm font-bold" : "text-gray-500 hover:text-gray-800"}`}
                  >
                    Orbit
                  </button>
                </div>
              </div>

              {/* Simulative Export / Regeneration Options */}
              <div className="flex space-x-1.5">
                <button 
                  onClick={() => setStatus("idle")}
                  className="text-[9px] font-bold text-gray-500 hover:text-indigo-650 bg-white hover:bg-gray-50 border border-gray-200 hover:border-indigo-300 p-1 px-2.5 rounded transition-all cursor-pointer"
                >
                  Rerender Ulang
                </button>
                <button 
                  onClick={() => {
                    // Create simple simulated download link
                    alert(`Mengemas Video: ${heading} (${engine.toUpperCase()}, ${duration} Detik)\n\nUnduhan dimulai! File diproses dalam format Mp4 resolusi HD.`);
                  }}
                  className="text-[9px] bg-indigo-50 text-indigo-750 font-bold border border-indigo-200 hover:bg-indigo-100 p-1 px-2.5 rounded transition-all flex items-center space-x-1 cursor-pointer shadow-sm"
                >
                  <Download className="w-2.5 h-2.5" />
                  <span>Ekspor Video</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
