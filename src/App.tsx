import { useState, useEffect } from "react";
import { 
  Film, 
  Sparkles, 
  Copy, 
  Check, 
  Download, 
  RefreshCw, 
  Volume2, 
  Camera, 
  Image as ImageIcon, 
  Video as VideoIcon, 
  ArrowRight, 
  Plus, 
  Users, 
  Sliders, 
  HelpCircle, 
  Lightbulb, 
  CheckCircle2, 
  BookOpen, 
  Tv, 
  ChevronRight, 
  FileText,
  AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Scene, Storyboard, StyleOption, FactTemplate } from "./types";
import { STYLES, FACTS_TEMPLATES, DEFAULT_STORYBOARD } from "./data";
import VideoGeneratorStudio from "./components/VideoGeneratorStudio";

export default function App() {
  // Application states
  const [selectedStyle, setSelectedStyle] = useState<string>("clay");
  const [customFact, setCustomFact] = useState<string>("");
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("saturn-diamonds");
  const [sceneCount, setSceneCount] = useState<number>(4);
  const [targetAudience, setTargetAudience] = useState<string>("umum");
  const [customInstructions, setCustomInstructions] = useState<string>("");
  
  const [storyboard, setStoryboard] = useState<Storyboard>(DEFAULT_STORYBOARD);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingStep, setLoadingStep] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string>("");
  
  // Interactivity and copy tracking
  const [copiedText, setCopiedText] = useState<string>("");
  const [generatingVisualIndex, setGeneratingVisualIndex] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<"builder" | "storyboard">("builder");
  const [activeMediaTabs, setActiveMediaTabs] = useState<Record<number, "image" | "video">>({});

  // Loading quotes/reassuring statements for the storyboard composer
  const loadingSteps = [
    "Menghubungkan ke server super bertenaga Gemini AI...",
    "Menganalisis rincian kebenaran fakta unik yang Anda pilih...",
    "Merumuskan struktur narasi kreatif dan pembagian scene...",
    "Menyusun naskah Voiceover Bahasa Indonesia yang santai & edukatif...",
    "Menerapkan arahan kamera siber cinematic pada naskah...",
    "Menghasilkan perintah prompt gambar Midjourney resolusi tinggi...",
    "Membuat prompt video dinamis untuk Runway Gen-3 dan Sora...",
    "Merakit naskah storyboard akhir Anda secara presisi..."
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoading) {
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev < loadingSteps.length - 1 ? prev + 1 : 0));
      }, 3500);
    } else {
      setLoadingStep(0);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  // Handle template selection
  const handleTemplateClick = (tmpl: FactTemplate) => {
    setSelectedTemplateId(tmpl.id);
    setCustomFact(""); // clear custom input to prioritize template unless they edit it
  };

  // Helper to copy text to clipboard with quick feedback UI
  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(id);
    setTimeout(() => {
      setCopiedText("");
    }, 2000);
  };

  // Generate main storyboard
  const handleGenerateStoryboard = async () => {
    setIsLoading(true);
    setErrorMsg("");
    setActiveTab("storyboard");
    
    // Determine the exact fact string being processed
    let factTopic = "";
    if (customFact.trim()) {
      factTopic = customFact.trim();
    } else {
      const selectedTmpl = FACTS_TEMPLATES.find((t) => t.id === selectedTemplateId);
      factTopic = selectedTmpl ? `${selectedTmpl.title}: ${selectedTmpl.fact}` : "";
    }

    if (!factTopic) {
      setErrorMsg("Harap masukkan fakta unik Anda sendiri atau pilih salah satu inspirasi fakta di atas.");
      setIsLoading(false);
      setActiveTab("builder");
      return;
    }

    try {
      const response = await fetch("/api/generate-storyboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          factTopic,
          style: selectedStyle,
          sceneCount,
          targetAudience,
          customInstructions
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Gagal menghubungi API generator storyboard.");
      }

      const data: Storyboard = await response.json();
      setStoryboard(data);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Terjadi kesalahan internal. Pastikan server berjalan dan coba lagi.");
      setActiveTab("builder");
    } finally {
      setIsLoading(false);
    }
  };

  // Generate Image preview for a single specific scene using AI (gemini-2.5-flash-image)
  const handleGenerateVisualPreview = async (sceneIndex: number, imagePrompt: string) => {
    setGeneratingVisualIndex(sceneIndex);
    try {
      const response = await fetch("/api/generate-scene-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: imagePrompt }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Gagal merender gambar AI. Pastikan model gambar AI dikonfigurasi.");
      }

      const data = await response.json();
      
      // Update storyboard state to cache the image url
      setStoryboard(prev => {
        const updatedScenes = [...prev.scenes];
        updatedScenes[sceneIndex] = {
          ...updatedScenes[sceneIndex],
          aiImageUrl: data.imageUrl
        };
        return { ...prev, scenes: updatedScenes };
      });
    } catch (err: any) {
      console.error(err);
      alert(`Informasi: ${err.message || "Gagal membuat gambar AI."}\n\nMenampilkan visual ilustrasi default cetak seni gaya kami.`);
    } finally {
      setGeneratingVisualIndex(null);
    }
  };

  // Export full script as text file download
  const handleDownloadScript = () => {
    let scriptText = `========================================================\n`;
    scriptText += `NASKAH STORYBOARD VIDEO: ${storyboard.title.toUpperCase()}\n`;
    scriptText += `Gaya Seni Visual: ${storyboard.style.toUpperCase()}\n`;
    scriptText += `========================================================\n\n`;
    scriptText += `RINGKASAN KONSEP:\n${storyboard.summary}\n\n`;
    scriptText += `--------------------------------------------------------\n\n`;

    storyboard.scenes.forEach((scene) => {
      scriptText += `SCENE ${scene.sceneNumber}: ${scene.heading}\n`;
      scriptText += `--------------------------------------------------------\n`;
      scriptText += `Deskripsi Visual: \n${scene.visualDescription}\n\n`;
      scriptText += `Narasi Suara (Voiceover): \n${scene.narration}\n\n`;
      scriptText += `Catatan Kamera & Penyutradaraan: \n${scene.cameraNotes}\n\n`;
      scriptText += `Prompt Penghasil Gambar (AI Image Prompt):\n${scene.imagePrompt}\n\n`;
      scriptText += `Prompt Penghasil Video (AI Video Prompt):\n${scene.videoPrompt}\n\n`;
      scriptText += `========================================================\n\n`;
    });

    const blob = new Blob([scriptText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `storyboard_${storyboard.title.toLowerCase().replace(/\s+/g, "_")}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Formatter to render voiceover narration and style [SFX: ...] as colored pill-badges
  const renderFormattedNarration = (narrationText: string) => {
    const parts = narrationText.split(/(\[[^\]]+\])/);
    return parts.map((part, index) => {
      if (part.startsWith("[") && part.endsWith("]")) {
        const content = part.slice(1, -1);
        return (
          <span 
            key={index} 
            className="inline-flex items-center px-2 py-0.5 m-0.5 text-xs font-semibold rounded-md bg-amber-500/10 text-amber-500 border border-amber-500/20 animate-pulse font-mono"
          >
            🔊 {content}
          </span>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  // Get SVG style-matching visual representation for cards before AI generation occurs
  const getStylePlaceholderSVG = (styleId: string) => {
    switch (styleId) {
      case "clay":
        return (
          <div className="absolute inset-0 bg-gradient-to-br from-amber-600 via-amber-800 to-orange-950 flex flex-col items-center justify-center p-4 text-center overflow-hidden">
            <div className="absolute opacity-10 font-mono text-9xl">CLAY</div>
            <div className="text-5xl mb-2 filter drop-shadow">🧶</div>
            <div className="text-amber-200 text-sm font-semibold tracking-wide">CLAYMATION MINILAND</div>
            <div className="text-amber-400 text-xs mt-1 max-w-[200px] text-center opacity-70">Tekstur tanah liat bergetar, sidik jari makro, 24fps stop-motion</div>
            <div className="absolute bottom-2 left-2 text-[10px] text-white/40 font-mono">Simulasi Visual Clay</div>
          </div>
        );
      case "anime":
        return (
          <div className="absolute inset-0 bg-gradient-to-br from-sky-400 via-pink-400 to-indigo-950 flex flex-col items-center justify-center p-4 text-center overflow-hidden">
            <div className="absolute opacity-10 font-mono text-9xl">ANIME</div>
            <div className="text-5xl mb-2 filter drop-shadow">🌸</div>
            <div className="text-sky-100 text-sm font-semibold tracking-wide">JAPANESE HAND-DRAWN ANIME</div>
            <div className="text-pink-200 text-xs mt-1 max-w-[200px] text-center opacity-70">Cell-shading halus, awan pastel bersinar, mata ekspresif berkilau</div>
            <div className="absolute bottom-2 left-2 text-[10px] text-white/40 font-mono">Simulasi Visual Anime</div>
          </div>
        );
      case "3d-pixar":
        return (
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-500 via-blue-600 to-violet-950 flex flex-col items-center justify-center p-4 text-center overflow-hidden">
            <div className="absolute opacity-10 font-mono text-9xl">PIXAR</div>
            <div className="text-5xl mb-2 filter drop-shadow">🎬</div>
            <div className="text-cyan-100 text-sm font-semibold tracking-wide">3D CARTOON CINEMATIC</div>
            <div className="text-cyan-300 text-xs mt-1 max-w-[200px] text-center opacity-70">Kulit berpendar lembut subsurface, warna cerah, bokeh kedalaman luas</div>
            <div className="absolute bottom-2 left-2 text-[10px] text-white/40 font-mono">Simulasi Visual Disney/Pixar</div>
          </div>
        );
      case "cinematic":
        return (
          <div className="absolute inset-0 bg-gradient-to-br from-zinc-800 via-slate-900 to-zinc-950 flex flex-col items-center justify-center p-4 text-center overflow-hidden">
            <div className="absolute opacity-10 font-mono text-9xl">FILM</div>
            <div className="text-5xl mb-2 filter drop-shadow">🎥</div>
            <div className="text-slate-200 text-sm font-semibold tracking-wide">CINEMATIC REALISTIC</div>
            <div className="text-slate-400 text-xs mt-1 max-w-[200px] text-center opacity-70">Anamorphic flares, butiran seluloid 35mm, rasio aspek lebar</div>
            <div className="absolute bottom-2 left-2 text-[10px] text-white/40 font-mono">Simulasi Visual Kamera Film</div>
          </div>
        );
      case "retro":
        return (
          <div className="absolute inset-0 bg-gradient-to-br from-neutral-800 via-neutral-700 to-neutral-900 flex flex-col items-center justify-center p-4 text-center overflow-hidden">
            <div className="absolute opacity-10 font-mono text-9xl">1930</div>
            <div className="text-5xl mb-2 filter drop-shadow">📻</div>
            <div className="text-neutral-100 text-sm font-semibold tracking-wide">RUBBER-HOSE KARTUN JADUL</div>
            <div className="text-neutral-400 text-xs mt-1 max-w-[200px] text-center opacity-70">Hiasan goresan tinta hitam putih, film bergetar, bising audio berderis</div>
            <div className="absolute bottom-2 left-2 text-[10px] text-white/40 font-mono">Simulasi Visual Classic</div>
          </div>
        );
      case "cyberpunk":
        return (
          <div className="absolute inset-0 bg-gradient-to-br from-fuchsia-600 via-purple-900 to-indigo-950 flex flex-col items-center justify-center p-4 text-center overflow-hidden">
            <div className="absolute opacity-10 font-mono text-9xl">CYBER</div>
            <div className="text-5xl mb-2 filter drop-shadow">⚡</div>
            <div className="text-fuchsia-200 text-sm font-semibold tracking-wide">NEON CYBERPUNK SCI-FI</div>
            <div className="text-purple-300 text-xs mt-1 max-w-[200px] text-center opacity-70">Warna pendar magenta & cyan kontras tinggi, kabut holografik malam hari</div>
            <div className="absolute bottom-2 left-2 text-[10px] text-white/40 font-mono">Simulasi Visual Cyberpunk</div>
          </div>
        );
      default:
        return (
          <div className="absolute inset-0 bg-slate-800 flex flex-col items-center justify-center p-4 text-center">
            <div className="text-3xl mb-1">📽️</div>
            <div className="text-white text-sm font-semibold">SKETSA STORYBOARD</div>
          </div>
        );
    }
  };

  const selectedStyleObj = STYLES.find((s) => s.id === selectedStyle);

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-gray-800 font-sans selection:bg-indigo-500 selection:text-white">
      
      {/* 1. Header Navigation */}
      <header className="border-b border-gray-200 bg-white sticky top-0 z-40 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Film className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-semibold text-gray-900">
                StoryFact AI <span className="text-gray-400 font-normal">/ Uniqueness Document</span>
              </h1>
            </div>
          </div>

          <div className="flex space-x-1.5 bg-gray-100 p-1 rounded-xl border border-gray-200">
            <button
              onClick={() => setActiveTab("builder")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center space-x-1.5 ${
                activeTab === "builder"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-gray-500 hover:text-gray-950"
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Naskah Baru</span>
            </button>
            <button
              onClick={() => setActiveTab("storyboard")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center space-x-1.5 ${
                activeTab === "storyboard"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-gray-500 hover:text-gray-950"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Lihat Storyboard</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main body wrapper */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          
          {/* TAB 1: Builder Dashboard */}
          {activeTab === "builder" && (
            <motion.div
              key="builderTab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-8"
            >
              
              {/* Introduction Banner - Warm & Clean Minimalism */}
              <div className="relative overflow-hidden rounded-2xl bg-white border border-gray-200 p-6 sm:p-8">
                <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-indigo-50 to-transparent rounded-full blur-3xl pointer-events-none" />
                
                <div className="relative max-w-3xl">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100 mb-3">
                    <Sparkles className="w-3 h-3 mr-1.5 text-indigo-600 animate-spin" />
                    Generator bertenaga Gemini 3.5
                  </span>
                  <p className="text-3xl sm:text-4xl font-semibold text-gray-950 tracking-tight leading-tight">
                    Rancang Storyboard Fakta Unik dalam <span className="text-indigo-600">Sesaat</span>
                  </p>
                  <p className="mt-3 text-sm text-gray-600 leading-relaxed max-w-2xl">
                    Buat skrip naratif informatif, rancangan alur adegan, petunjuk gerak kamera, lengkap dengan salinan prompt optimal untuk generator gambar & video AI.
                  </p>
                </div>
              </div>

              {/* Grid 2 Columns: Input Controls & Style Selection */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Column 1: Topic Definition (60% width equivalent) */}
                <div className="lg:col-span-7 space-y-8">
                  
                  {/* Topic Step */}
                  <div className="bg-white border border-gray-200 rounded-2xl p-6 relative shadow-sm">
                    <div className="flex items-center space-x-2 text-gray-900 font-semibold mb-4 text-base">
                      <span className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-mono text-sm border border-indigo-100">1</span>
                      <h2>Pilih Fakta Unik Dunia yang Ingin Dibahas</h2>
                    </div>

                    {/* Predefined Templates */}
                    <p className="text-xs text-gray-400 font-bold mb-2.5 uppercase font-sans tracking-wider">Inspirasi Topik Terpopuler:</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-5">
                      {FACTS_TEMPLATES.map((tmpl) => (
                        <button
                          key={tmpl.id}
                          onClick={() => handleTemplateClick(tmpl)}
                          className={`p-3.5 rounded-xl border text-left transition-all relative overflow-hidden group ${
                            selectedTemplateId === tmpl.id && !customFact
                              ? "bg-indigo-50/50 border-indigo-600 text-gray-950 shadow-sm"
                              : "bg-white border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50/55"
                          }`}
                        >
                          <div className="flex items-start space-x-2.5">
                            <span className="text-xl shrink-0 leading-none mt-0.5">{tmpl.emoji}</span>
                            <div>
                               <p className="font-semibold text-xs text-gray-900 group-hover:text-indigo-600 transition-colors">{tmpl.title}</p>
                               <p className="text-[10px] text-gray-500 leading-relaxed mt-1 line-clamp-2">{tmpl.fact}</p>
                            </div>
                          </div>
                          {selectedTemplateId === tmpl.id && !customFact && (
                            <div className="absolute top-1.5 right-1.5 text-indigo-600">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            </div>
                          )}
                        </button>
                      ))}
                    </div>

                    {/* Custom Fact Area */}
                    <div className="relative mt-4 pt-4 border-t border-gray-100">
                      <div className="flex justify-between items-center mb-2">
                        <label className="text-xs text-gray-400 font-bold font-sans uppercase tracking-wider">
                          Atau Tulis Fakta Unik Kustom Anda:
                        </label>
                        {customFact.length > 0 && (
                          <button
                            onClick={() => setCustomFact("")}
                            className="text-[10px] text-gray-400 hover:text-gray-900"
                          >
                            Bersihkan
                          </button>
                        )}
                      </div>
                      <textarea
                        value={customFact}
                        onChange={(e) => {
                          setCustomFact(e.target.value);
                          setSelectedTemplateId(""); // deselect template when typing custom
                        }}
                        placeholder="Misal: Fakta unik tentang Kura-Kura Galapagos yang bisa hidup setahun penuh tanpa makan maupun air minum..."
                        className="w-full h-28 px-4 py-3 bg-gray-50 text-gray-800 rounded-xl border border-gray-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 placeholder-gray-400 text-xs sm:text-sm resize-none transition-all leading-relaxed"
                      />
                      <p className="mt-1.5 text-[10px] text-gray-400">
                        *Menulis topik kustom akan mengesampingkan pilihan templat di atas secara otomatis. Tulis dalam bahasa Indonesia/Inggris sesuka Anda.
                      </p>
                    </div>
                  </div>

                  {/* Storyboard Configurations */}
                  <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                    <div className="flex items-center space-x-2 text-gray-900 font-semibold mb-6 text-base">
                      <span className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-mono text-sm border border-indigo-100">2</span>
                      <h2>Atur Format & Konfigurasi Naskah</h2>
                    </div>

                    <div className="space-y-6">
                      
                      {/* Grid: Scene Count & Audience */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        
                        {/* Scenes Slider Selector (1 - 20) */}
                        <div>
                          <div className="flex justify-between text-xs font-semibold mb-2 text-gray-700">
                            <span>Jumlah Scene (Pilihan 1 - 20)</span>
                            <span className="font-bold text-indigo-650 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">{sceneCount} Adegan</span>
                          </div>
                          <div className="space-y-3 bg-gray-50 p-3 rounded-xl border border-gray-200">
                            {/* Range slider bar for premium feel */}
                            <div className="flex items-center space-x-3">
                              <input
                                type="range"
                                min="1"
                                max="20"
                                value={sceneCount}
                                onChange={(e) => setSceneCount(parseInt(e.target.value))}
                                className="w-full accent-indigo-600 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                              />
                            </div>
                            
                            {/* Fast precise selective tool */}
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] uppercase tracking-wider text-gray-500 font-mono font-bold">Pilih Presisi:</span>
                              <select
                                value={sceneCount}
                                onChange={(e) => setSceneCount(parseInt(e.target.value))}
                                className="bg-white text-gray-800 text-xs rounded-lg border border-gray-200 px-2.5 py-1.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-semibold cursor-pointer shadow-sm"
                              >
                                {Array.from({ length: 20 }, (_, i) => i + 1).map((val) => (
                                  <option key={val} value={val}>
                                    {val} Adegan
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                          <p className="mt-1.5 text-[10px] text-gray-400">Gunakan slider atau menu drop-down untuk membuat video dari beralur kilat (1-3 adegan) hingga cerita panjang yang kaya (7-20 adegan).</p>
                        </div>

                        {/* Audience dropdown/buttons */}
                        <div>
                          <label className="block text-xs font-semibold mb-2 text-gray-700">Target Audiens Video</label>
                          <select
                            value={targetAudience}
                            onChange={(e) => setTargetAudience(e.target.value)}
                            className="w-full bg-gray-50 text-gray-800 text-xs rounded-xl border border-gray-200 px-3 py-2.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-medium"
                          >
                            <option value="umum">Umum (Santai & Menarik)</option>
                            <option value="anak-anak">Anak-anak (Bahasa Sederhana, Seru & Heboh)</option>
                            <option value="sekolah">Pelajar / Edukasi (Detail Ilmiah Rinci)</option>
                            <option value="sosmed">Kreator Sosmed (Format Hook Kilat, TikTok/Reels)</option>
                            <option value="profesional">Profesional (Naratif Formal, Dokumenter)</option>
                          </select>
                        </div>
                      </div>

                      {/* Custom Tone instructions */}
                      <div>
                        <label className="block text-xs font-semibold mb-2 text-gray-700">
                          Instruksi Gaya Sampingan / Catatan Tambahan (Opsional)
                        </label>
                        <input
                          type="text"
                          value={customInstructions}
                          onChange={(e) => setCustomInstructions(e.target.value)}
                          placeholder="Contoh: 'Masukkan unsur humor receh', 'Tekankan penjelasan fisika', 'Gunakan metafora puitis'"
                          className="w-full bg-gray-50 text-gray-800 text-xs rounded-xl border border-gray-200 px-3.5 py-2.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-medium placeholder-gray-450 transition-all"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Column 2: Selected Art Style Grid (40% width equivalent) */}
                <div className="lg:col-span-5 space-y-6">
                  <div className="bg-white border border-gray-200 rounded-2xl p-6 h-full flex flex-col justify-between shadow-sm">
                    <div>
                      <div className="flex items-center space-x-2 text-gray-900 font-semibold mb-4 text-base">
                        <span className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-mono text-sm border border-indigo-100">3</span>
                        <h2>Pilih Estetika & Gaya Seni Visual</h2>
                      </div>
                      
                      <p className="text-xs text-gray-500 mb-4 leading-relaxed">
                        Pilihan seni menentukan format bahasa pemandu gambar (Image Prompt) dan rute pergerakan penggerak video (Video Prompt) otomatis.
                      </p>

                      {/* Six Styles Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {STYLES.map((style) => (
                          <button
                            key={style.id}
                            onClick={() => setSelectedStyle(style.id)}
                            className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                              selectedStyle === style.id
                                ? "bg-indigo-50/50 border-indigo-600 text-gray-900 shadow-sm"
                                : "bg-white border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50"
                            }`}
                          >
                            <div className="flex items-center space-x-2 mb-1.5">
                              <span className="text-xl shrink-0">{style.icon}</span>
                              <p className="font-semibold text-xs text-gray-950">{style.name}</p>
                            </div>
                            <p className="text-[10px] text-gray-500 leading-relaxed line-clamp-3">
                              {style.description}
                            </p>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Active Style Spotlight Preview */}
                    <div className="mt-8 p-4 bg-gray-50 rounded-xl border border-gray-200">
                      <p className="text-[10px] font-mono font-bold text-indigo-600 uppercase tracking-widest mb-2">LIVE STYLE PREVIEW</p>
                      <div className="flex items-center space-x-3">
                        <div className={`w-12 h-12 rounded-lg bg-gradient-to-tr ${selectedStyleObj?.gradientClass || "from-slate-100 to-slate-200"} shrink-0 flex items-center justify-center font-bold text-2xl shadow-sm`}>
                          {selectedStyleObj?.icon}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-gray-900">{selectedStyleObj?.name}</p>
                          <p className="text-[10px] text-gray-500 italic mt-0.5">
                            "{selectedStyleObj?.sampleFact}"
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Huge Action Button */}
              <div className="pt-2 flex justify-center">
                <button
                  onClick={handleGenerateStoryboard}
                  disabled={isLoading}
                  className="w-full max-w-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm py-4 px-8 rounded-xl shadow-md active:scale-[0.98] transition-all flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 mr-1 text-white animate-pulse" />
                  <span>BUAT NASKAH STORYBOARD SEKARANG</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Default Preview Helper Tip */}
              <div className="flex items-center justify-center space-x-3 text-xs text-gray-500 bg-gray-100/50 py-3.5 px-6 rounded-xl max-w-xl mx-auto border border-gray-200">
                <Lightbulb className="w-4 h-4 text-amber-500 shrink-0" />
                <p>
                  <strong>Tip:</strong> Kami menyertakan naskah default siap pakai untuk Anda bersenang-senang mengevaluasi fungsionalitas visual tanpa menghabiskan kuota generator AI.
                </p>
              </div>
            </motion.div>
          )}

          {/* TAB 2: Storyboard Interactive Output Viewer */}
          {activeTab === "storyboard" && (
            <motion.div
              key="storyboardTab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-8"
            >
              
              {/* Fullscreen Overlay Loading with micro-animations */}
              {isLoading ? (
                <div className="min-h-[500px] flex flex-col items-center justify-center py-20 px-4 bg-white border border-gray-200 rounded-2xl relative overflow-hidden shadow-sm">
                  <div className="absolute inset-0 bg-gray-50/30 backdrop-blur-sm z-0" />
                  
                  <div className="relative z-10 max-w-md text-center space-y-6">
                    {/* Visual loaders */}
                    <div className="relative w-24 h-24 mx-auto">
                      <div className="absolute inset-0 rounded-full border-4 border-gray-200" />
                      <div className="absolute inset-0 rounded-full border-4 border-indigo-650 border-t-transparent animate-spin" />
                      <div className="absolute inset-2 rounded-full border-4 border-indigo-400 border-b-transparent animate-spin [animation-duration:1.5s]" />
                      <Film className="w-8 h-8 text-indigo-600 absolute inset-0 m-auto animate-pulse" />
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-lg font-semibold text-gray-900 tracking-wide">Merangkai Storyboard Anda...</h3>
                      <p className="text-xs text-gray-500 h-10 italic flex items-center justify-center px-4 leading-relaxed">
                        {loadingSteps[loadingStep]}
                      </p>
                    </div>

                    {/* Progress Dots indicators */}
                    <div className="flex justify-center space-x-1.5">
                      {loadingSteps.map((_, i) => (
                        <div
                          key={i}
                          className={`w-2 h-2 rounded-full transition-all duration-300 ${
                            loadingStep === i ? "bg-indigo-600 w-5" : "bg-gray-200"
                          }`}
                        />
                      ))}
                    </div>

                    <div className="pt-2 text-[10px] text-gray-400 italic bg-gray-50 p-3 rounded-lg border border-gray-200">
                      Proses kompilasi naskah biasanya memakan waktu 5-15 detik berkat pemrosesan cepat model Gemini 3.5.
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {/* Storyboard Header details and overall control bar */}
                  <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 relative shadow-sm">
                    <div className="space-y-2.5 max-w-3xl">
                      <div className="flex flex-wrap gap-2 items-center">
                        <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-150 uppercase tracking-wider">
                          {storyboard.style.toUpperCase()}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-md text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200">
                          {storyboard.scenes.length} Scenes / Adegan
                        </span>
                        {errorMsg ? (
                          <span className="px-2.5 py-0.5 rounded-md text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200 flex items-center">
                            <AlertCircle className="w-3.5 h-3.5 mr-1 text-amber-600" /> Contoh Naskah
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-md text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center">
                            <Check className="w-3.5 h-3.5 mr-1 text-emerald-600" /> Selesai Disusun
                          </span>
                        )}
                      </div>

                      <h2 className="text-xl sm:text-2xl font-semibold text-gray-950 tracking-tight leading-tight">
                        {storyboard.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
                        {storyboard.summary}
                      </p>
                    </div>

                    {/* Toolbar controls */}
                    <div className="flex flex-wrap lg:flex-nowrap gap-2 shrink-0 w-full lg:w-auto">
                      <button
                        onClick={handleDownloadScript}
                        className="flex-1 lg:flex-initial bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-2 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5 mr-1 text-gray-500" />
                        <span>Unduh File TXT</span>
                      </button>

                      <button
                        onClick={() => copyToClipboard(
                          `Title: ${storyboard.title}\nSummary: ${storyboard.summary}\n` + 
                          storyboard.scenes.map(s => `Scene ${s.sceneNumber}: ${s.heading}\nVO: ${s.narration}\nVisual: ${s.visualDescription}\n`).join("\n"),
                          "full_script"
                        )}
                        className="flex-1 lg:flex-initial bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-2 cursor-pointer"
                      >
                        {copiedText === "full_script" ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600 mr-1" />
                            <span className="text-emerald-700">Tersalin!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 mr-1 text-gray-500" />
                            <span>Salin Semua Teks</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => {
                          setActiveTab("builder");
                        }}
                        className="w-full lg:w-auto bg-indigo-650 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5 mr-1" />
                        <span>Ganti Topik / Gaya</span>
                      </button>
                    </div>
                  </div>

                  {/* Operational Server error notification block - Styled Minimalist */}
                  {errorMsg && (
                    <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 flex items-start space-x-3 text-xs sm:text-sm">
                      <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-amber-900">Gagal Menghubungkan ke Gemini API secara Real-Time</p>
                        <p className="mt-1 leading-relaxed text-amber-800">
                          Kesalahan: {errorMsg}. <br />
                          Jangan khawatir! Sebagai langkah aman, kami telah memuat <strong>Draf Naskah Contoh Premium (Hujan Intan Saturnus)</strong> di bawah agar Anda tetap dapat mengeksplorasi tata letak storyboard, menyalin prompt gambar & video, serta menghasilkan render pratinjau.
                        </p>
                        <p className="mt-2 font-sans text-[10px] text-amber-700">
                          Catatan: Pastikan Anda telah memasukkan kunci rahasia "GEMINI_API_KEY" di dalam panel Settings &gt; Secrets agar generator naskah fungsional sepenuhnya.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Storyboard List Track */}
                  <div className="space-y-10">
                    {storyboard.scenes.map((scene, index) => (
                      <div 
                        key={scene.sceneNumber}
                        id={`scene-container-${scene.sceneNumber}`}
                        className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white border border-gray-200 rounded-2xl overflow-hidden p-6 hover:border-gray-300 transition-all relative shadow-sm"
                      >
                        
                        {/* Numbering Badge on absolute position */}
                        <div className="absolute top-4 right-4 bg-gray-100 border border-gray-200 text-gray-700 text-xs font-mono font-bold px-3 py-1 rounded-full shadow-inner">
                          Adeg {scene.sceneNumber} / {storyboard.scenes.length}
                        </div>

                        {/* COLUMN A: Visual Panel (AI Image & Prompts) - 5cols width */}
                        <div className="lg:col-span-5 space-y-4 flex flex-col justify-between">
                          
                          <div>
                            <div className="flex justify-between items-center mb-1.5 bg-white">
                              <span className="text-[10px] font-mono tracking-widest text-indigo-650 font-bold uppercase block">
                                A. STUDIO PREVIEW MEDIA
                              </span>
                              <span className="text-[9px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-150 px-2 py-0.5 rounded font-sans">
                                10 Detik Ready
                              </span>
                            </div>

                            {/* TAB CONTROLLERS FOR MEDIA TYPE */}
                            <div className="flex space-x-1.5 bg-gray-100 p-1 rounded-xl mb-3.5 border border-gray-200">
                              <button
                                type="button"
                                onClick={() => setActiveMediaTabs(prev => ({ ...prev, [scene.sceneNumber]: "image" }))}
                                className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
                                  (activeMediaTabs[scene.sceneNumber] || "image") === "image"
                                    ? "bg-white text-indigo-700 shadow-sm border border-gray-200/50"
                                    : "text-gray-500 hover:text-gray-800"
                                }`}
                              >
                                <ImageIcon className="w-3.5 h-3.5 text-indigo-500" />
                                <span>Visual Gambar</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setActiveMediaTabs(prev => ({ ...prev, [scene.sceneNumber]: "video" }))}
                                className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
                                  (activeMediaTabs[scene.sceneNumber] || "image") === "video"
                                    ? "bg-white text-indigo-700 shadow-sm border border-gray-200/50"
                                    : "text-gray-500 hover:text-gray-800"
                                }`}
                              >
                                <VideoIcon className="w-3.5 h-3.5 text-indigo-650" />
                                <span className="relative flex items-center">
                                  <span>Video 10s AI</span>
                                  <span className="ml-1 flex h-1.5 w-1.5 relative">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-indigo-650"></span>
                                  </span>
                                </span>
                              </button>
                            </div>

                            {/* MEDIA VIEWPORT CONTAINER */}
                            {(activeMediaTabs[scene.sceneNumber] || "image") === "image" ? (
                              <div className="space-y-4">
                                {/* Scene Preview Block (Can render base64 or stylized default svg) */}
                                <div className="relative aspect-[9/16] w-full max-w-[280px] mx-auto rounded-xl overflow-hidden border border-gray-200 shadow-sm group bg-gray-50">
                                  
                                  {scene.aiImageUrl ? (
                                    <img 
                                      src={scene.aiImageUrl} 
                                      alt={`Scene preview ${scene.sceneNumber}`}
                                      className="w-full h-full object-cover"
                                      referrerPolicy="no-referrer"
                                    />
                                  ) : (
                                    getStylePlaceholderSVG(storyboard.style)
                                  )}

                                  {/* Hover AI Prompt Generating mask */}
                                  {generatingVisualIndex === index && (
                                    <div className="absolute inset-0 bg-white/95 flex flex-col items-center justify-center p-4 text-center z-20">
                                      <div className="relative w-12 h-12">
                                        <div className="absolute inset-0 rounded-full border-2 border-gray-250" />
                                        <div className="absolute inset-0 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin" />
                                      </div>
                                      <p className="mt-3 text-xs font-bold text-gray-900">Merender Visual {storyboard.style.toUpperCase()}...</p>
                                      <p className="text-[10px] text-gray-500 mt-1">Menggunakan model gemini-2.5-flash-image</p>
                                    </div>
                                  )}

                                  {/* Trigger AI Button inside canvas overlay if not rendered */}
                                  {!scene.aiImageUrl && generatingVisualIndex !== index && (
                                    <div className="absolute inset-0 bg-gray-100/0 hover:bg-gray-100/50 opacity-0 hover:opacity-100 flex flex-col items-center justify-center transition-all p-4 duration-200">
                                      <button
                                        onClick={() => handleGenerateVisualPreview(index, scene.imagePrompt)}
                                        className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all shadow-md flex items-center space-x-1.5 cursor-pointer scale-95 group-hover:scale-100"
                                      >
                                        <Sparkles className="w-3.5 h-3.5" />
                                        <span>Hasilkan Visual AI (BETA)</span>
                                      </button>
                                      <p className="text-[9px] text-gray-600 mt-1.5 bg-white/80 px-2 py-0.5 rounded font-sans font-semibold">Rasio Aspek 9:16 (Portrait)</p>
                                    </div>
                                  )}
                                </div>

                                {/* Standard prompt display triggers */}
                                {!scene.aiImageUrl && (
                                  <div className="mt-2.5 flex justify-between items-center bg-gray-50 p-2.5 rounded-xl border border-gray-250 text-gray-500">
                                    <span className="text-[10px] font-medium leading-none flex items-center text-gray-500">
                                      <HelpCircle className="w-3.5 h-3.5 mr-1.5 text-gray-400" />
                                      Gunakan tombol visual di atas untuk merender dengan AI
                                    </span>
                                    <button
                                      onClick={() => handleGenerateVisualPreview(index, scene.imagePrompt)}
                                      className="text-[10px] text-indigo-600 font-bold hover:underline cursor-pointer"
                                      disabled={generatingVisualIndex !== null}
                                    >
                                      Mulai Render
                                    </button>
                                  </div>
                                )}

                                {/* 1. Image Generation Prompt */}
                                <div className="bg-gray-50 rounded-xl border border-gray-250 p-3 group relative">
                                  <div className="flex justify-between items-center mb-1 bg-gray-50">
                                    <span className="text-[10px] font-sans font-bold text-gray-500 flex items-center">
                                      <ImageIcon className="w-3.5 h-3.5 mr-1 text-indigo-600" />
                                      PROMPT UNTUK GAMBAR (Midjourney / DALL-E)
                                    </span>
                                    <button
                                      onClick={() => copyToClipboard(scene.imagePrompt, `img-prompt-${index}`)}
                                      className="text-[10px] text-gray-400 hover:text-gray-900 p-1 hover:bg-gray-150 rounded transition-all cursor-pointer"
                                    >
                                      {copiedText === `img-prompt-${index}` ? (
                                        <span className="flex items-center text-emerald-600 font-bold">
                                          <Check className="w-3 h-3 mr-1" /> Tersalin!
                                        </span>
                                      ) : (
                                        <span className="flex items-center">
                                          <Copy className="w-3 h-3 mr-1" /> Salin
                                        </span>
                                      )}
                                    </button>
                                  </div>
                                  <p className="text-[11px] text-gray-800 font-mono leading-relaxed line-clamp-3 select-all bg-gray-50 p-1 rounded hover:bg-gray-100 transition-colors">
                                    {scene.imagePrompt}
                                  </p>
                                </div>
                              </div>
                            ) : (
                              <div className="space-y-4">
                                {/* Interactive video rendering studio for Google Flow, Omni, Seeddance */}
                                <VideoGeneratorStudio 
                                  sceneNumber={scene.sceneNumber}
                                  heading={scene.heading}
                                  imagePrompt={scene.imagePrompt}
                                  videoPrompt={scene.videoPrompt}
                                  aiImageUrl={scene.aiImageUrl}
                                  style={storyboard.style}
                                />

                                {/* 2. Video Generation Prompt */}
                                <div className="bg-gray-50 rounded-xl border border-gray-250 p-3 group relative">
                                  <div className="flex justify-between items-center mb-1 bg-gray-50">
                                    <span className="text-[10px] font-sans font-bold text-gray-500 flex items-center">
                                      <VideoIcon className="w-3.5 h-3.5 mr-1 text-indigo-550" />
                                      PROMPT UNTUK VIDEO (Google Flow / Omni / Seeddance)
                                    </span>
                                    <button
                                      onClick={() => copyToClipboard(scene.videoPrompt, `vdo-prompt-${index}`)}
                                      className="text-[10px] text-gray-400 hover:text-gray-900 p-1 hover:bg-gray-150 rounded transition-all cursor-pointer"
                                    >
                                      {copiedText === `vdo-prompt-${index}` ? (
                                        <span className="flex items-center text-emerald-600 font-bold font-sans">
                                          <Check className="w-3 h-3 mr-1" /> Tersalin!
                                        </span>
                                      ) : (
                                        <span className="flex items-center">
                                          <Copy className="w-3 h-3 mr-1" /> Salin
                                        </span>
                                      )}
                                    </button>
                                  </div>
                                  <p className="text-[11px] text-gray-800 font-mono leading-relaxed line-clamp-3 select-all bg-gray-50 p-1 rounded hover:bg-gray-100 transition-colors">
                                    {scene.videoPrompt}
                                  </p>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* COLUMN B: Script Detail Panel (Voiceover, Heading, Cam Notes) - 7cols width */}
                        <div className="lg:col-span-7 space-y-4 flex flex-col justify-between">
                          
                          <div className="space-y-4">
                            
                            {/* Header details */}
                            <div>
                              <span className="text-[10px] font-mono tracking-widest text-indigo-600 font-bold uppercase block mb-1">B. NASKAH AUDIO & SUTRADARA</span>
                              <h3 className="text-base sm:text-lg font-semibold text-gray-950 tracking-tight flex items-center">
                                <ChevronRight className="w-5 h-5 text-indigo-600 mr-1 shrink-0" />
                                <span>{scene.heading}</span>
                              </h3>
                            </div>

                            {/* Narration Voiceover Script Box */}
                            <div className="bg-gray-50 rounded-2xl p-4.5 border border-gray-250 text-gray-800 space-y-2.5 relative shadow-inner">
                              <div className="flex justify-between items-center">
                                <span className="text-[10px] font-sans font-bold text-indigo-700 flex items-center tracking-wider bg-indigo-50 py-1 px-2.5 rounded border border-indigo-100">
                                  <Volume2 className="w-3.5 h-3.5 mr-1.5" />
                                  NASKAH VOICEOVER (VO)
                                </span>
                                <button
                                  onClick={() => copyToClipboard(scene.narration, `narration-${index}`)}
                                  className="text-[10px] text-gray-400 hover:text-gray-900 p-1 hover:bg-gray-150 rounded transition-all cursor-pointer"
                                >
                                  {copiedText === `narration-${index}` ? (
                                    <span className="text-emerald-700 font-bold">Tersalin!</span>
                                  ) : (
                                    <span>Salin VO</span>
                                  )}
                                </button>
                              </div>
                              <p className="text-xs sm:text-sm leading-relaxed text-gray-800">
                                {renderFormattedNarration(scene.narration)}
                              </p>
                            </div>

                            {/* Camera Actions and Directing Instructions */}
                            <div className="bg-gray-50 rounded-2xl p-4 border border-gray-250 leading-relaxed relative">
                              <div className="flex justify-between items-center mb-2">
                                <span className="text-[10px] font-bold text-emerald-800 flex items-center tracking-wider bg-emerald-50 py-1 px-2.5 rounded border border-emerald-100">
                                  <Camera className="w-3.5 h-3.5 mr-1.5 text-emerald-700" />
                                  PETUNJUK PENYUTRADARAAN & KAMERA
                                </span>
                                <button
                                  onClick={() => copyToClipboard(scene.cameraNotes, `cam-${index}`)}
                                  className="text-[10px] text-gray-400 hover:text-gray-900 p-1 hover:bg-gray-150 rounded transition-all cursor-pointer"
                                >
                                  {copiedText === `cam-${index}` ? (
                                    <span className="text-emerald-700 font-bold">Tersalin!</span>
                                  ) : (
                                    <span>Salin</span>
                                  )}
                                </button>
                              </div>
                              <p className="text-xs text-gray-650 leading-relaxed font-sans">
                                {scene.cameraNotes}
                              </p>
                            </div>
                          </div>

                          {/* Action Button: Copy entire scene script package */}
                          <div className="pt-2 flex justify-end">
                            <button
                              onClick={() => {
                                const packageTxt = `=== SCENE ${scene.sceneNumber}: ${scene.heading} ===\n` +
                                                   `Deskripsi Visual: ${scene.visualDescription}\n` +
                                                   `Narasi SUARA (VO): ${scene.narration}\n` +
                                                   `Catatan Kamera: ${scene.cameraNotes}\n` +
                                                   `AI Image Prompt: ${scene.imagePrompt}\n` +
                                                   `AI Video Prompt: ${scene.videoPrompt}\n`;
                                copyToClipboard(packageTxt, `pkg-${index}`);
                              }}
                              className="text-xs text-gray-600 hover:text-indigo-600 border border-gray-200 hover:border-indigo-400 bg-white hover:bg-gray-50 p-2.5 px-4 rounded-xl transition-all flex items-center space-x-1.5 cursor-pointer shadow-sm"
                            >
                              {copiedText === `pkg-${index}` ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                  <span className="text-emerald-700 font-bold">Paket Scene Tersalin!</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5 text-gray-400" />
                                  <span>Salin Naskah Scene {scene.sceneNumber}</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>

                  {/* Bottom Footer Back button to reset and start a new storyboard */}
                  <div className="pt-6 border-t border-gray-200 flex justify-center">
                    <button
                      onClick={() => {
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                        setActiveTab("builder");
                      }}
                      className="bg-indigo-650 hover:bg-indigo-700 text-white font-semibold text-xs py-3.5 px-10 rounded-xl transition-all flex items-center space-x-2 shadow-sm cursor-pointer"
                    >
                      <Plus className="w-4 h-4 text-white mr-0.5 animate-pulse" />
                      <span>BUAT NASKAH BARU DENGAN FAKTA LAIN</span>
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Footer copyright */}
      <footer className="mt-20 border-t border-gray-250 bg-white py-10 text-gray-500 text-xs text-center font-sans shadow-inner">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2">
          <p className="font-semibold text-gray-800">
            StoryFact AI Storyboard & Prompt Suite © {new Date().getFullYear()}.
          </p>
          <p className="text-[10px] text-gray-400 max-w-lg mx-auto leading-relaxed">
            Dibuat menggunakan integrasi Google Gemini 3.5 Flash (untuk penulisan naskah komprehensif) dan Gemini 2.5 Flash Image (untuk rendering sketsa thumbnail visual).
          </p>
        </div>
      </footer>

    </div>
  );
}
