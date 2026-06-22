import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json({ limit: '10mb' }));

// Helper to securely initialize Gemini Client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY is not defined in environment variables.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// REST API Endpoints

// 1. Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

// 2. Generate Storyboard Script
app.post("/api/generate-storyboard", async (req, res) => {
  try {
    const { factTopic, style, sceneCount, targetAudience, customInstructions } = req.body;

    if (!factTopic) {
      return res.status(400).json({ error: "factTopic is required" });
    }

    const count = parseInt(sceneCount) || 4;
    const chosenStyle = style || "anime";
    const audience = targetAudience || "umum (general)";

    const ai = getGeminiClient();

    // Map style parameter to descriptive visual aesthetic directions
    const styleThemes: Record<string, string> = {
      clay: "Claymation style, like Wallace & Gromit or Shaun the Sheep. Cute physical hand-sculpted clay models, authentic fingerprints, small imperfections, stop-motion animation look, warm physical stage lighting.",
      anime: "Japanese Anime style, highly stylized 2D hand-drawn ink and digital color paint, detailed character eyes, dramatic sky outlines, beautiful cell-shading, dynamic visual effects, Ghibli/CoMix Wave aesthetic.",
      "3d-pixar": "Modern 3D animated film aesthetic resembling Pixar/Disney films. Stylized proportions, vibrant soft lighting with complex subsurface scattering on skin/surfaces, rich high-fidelity textures, cinematic depth of field.",
      cinematic: "Cinematic real-life photography, ultra-realistic block-buster movie production, highly detailed environments, rich spatial lighting, anamorphic lens flares, dramatic composition, film grain, photorealistic details.",
      retro: "1930s rubber-hose cartoon art style in classic black-and-white (or retro technicolor). Hand-inked borders, bouncy rubber-hose limbs, dusty grain, vintage screen noise, cozy ink-wash background sheets.",
      cyberpunk: "Vibrant neon cyberpunk sci-fi, rich dark undertones mixed with heavy cyan and magenta lights, holographic advertisements, high-tech monitors, volumetric neon fog, rain-soaked asphalt with detailed reflections."
    };

    const aestheticDetails = styleThemes[chosenStyle] || styleThemes["anime"];

    const prompt = `Anda adalah produser kreatif dan penulis naskah profesional terbaik. 
Buatkan naskah storyboard video pendek yang mendalam, kreatif, dan sangat memikat tentang fakta unik berikut:
"${factTopic}"

Gaya visual yang digunakan adalah: ${chosenStyle.toUpperCase()} (${aestheticDetails})
Jumlah scene: ${count} scene.
Target Audiens: ${audience}
Instruksi Tambahan: ${customInstructions || "Tidak ada"}

Untuk SETIAP scene, buatkan detail berikut dalam Bahasa Indonesia:
1. "heading": Judul/nama scene yang singkat tapi menarik (contoh: "Hujan Berlian Muncul").
2. "visualDescription": Deskripsi visual lengkap mengenai apa saja yang terlihat di layar, latar belakangnya, interaksi objek, dan komposisi.
3. "narration": Naskah percakapan atau pengisian suara (Voiceover/VO) dalam Bahasa Indonesia yang santai, edukatif, dan menarik, lengkap dengan instruksi efek suara/SFX di awal atau sela-sela kalimat, dimasukkan ke dalam tanda kurung kotak, contoh: "[SFX: Suara petir bergemuruh] Tahukah kamu bahwa...".
4. "cameraNotes": Petunjuk kamera & penyutradaraan detail (seperti "Pan right", "Extreme Close-Up", "Zoom slow", "High-angle shot", dll) yang sesuai untuk mendukung visualisasi scene ini.
5. "imagePrompt": Prompt berbahasa Inggris yang sangat detail dan optimal untuk pembuat gambar AI (seperti Midjourney atau DALL-E) guna merender visual scene tersebut. Prompt HARUS mencantumkan gaya "${chosenStyle}" secara eksplisit di awal (contoh: "A Claymation-style character...") serta deskripsi objek, warna, pencahayaan, tingkat detail, dan rasio aspek "--ar 9:16".
6. "videoPrompt": Prompt berbahasa Inggris yang sangat optimal untuk pembuat video AI (seperti Runway atau Luma) guna menghidupkan scene tersebut dengan pergerakan kamera, pergerakan dinamis objek, kecepatan transisi, dan rincian interaksi objek di dalam video.

Hasil harus dikembalikan secara utuh dalam format JSON sesuai struktur skema berikut.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { 
              type: Type.STRING, 
              description: "Judul kreatif untuk video storyboard fakta unik ini dalam Bahasa Indonesia" 
            },
            summary: { 
              type: Type.STRING, 
              description: "Ringkasan konsep narasi cerita secara keseluruhan dalam Bahasa Indonesia" 
            },
            style: { 
              type: Type.STRING, 
              description: "Gaya visual yang diterapkan" 
            },
            scenes: {
              type: Type.ARRAY,
              description: "Daftar scene storyboard berurutan dari awal sampai akhir",
              items: {
                type: Type.OBJECT,
                properties: {
                  sceneNumber: { 
                    type: Type.INTEGER, 
                    description: "Urutan scene dimulai dari 1" 
                  },
                  heading: { 
                    type: Type.STRING, 
                    description: "Nama atau judul singkat scene" 
                  },
                  visualDescription: { 
                    type: Type.STRING, 
                    description: "Penjelasan lengkap visual yang terjadi di layar dalam Bahasa Indonesia" 
                  },
                  narration: { 
                    type: Type.STRING, 
                    description: "Naskah Voiceover bahasa Indonesia beserta petunjuk efek suara SFX" 
                  },
                  cameraNotes: { 
                    type: Type.STRING, 
                    description: "Petunjuk gerakan kamera, shot size, pencahayaan, dan transisi dalam Bahasa Indonesia" 
                  },
                  imagePrompt: { 
                    type: Type.STRING, 
                    description: "Midjourney/DALL-E prompt in English starting with style specifier, hyper-detailed, ending with aspect ratio parameter '--ar 9:16'" 
                  },
                  videoPrompt: { 
                    type: Type.STRING, 
                    description: "AI Video generator prompt in English specifying motions, action speed, camera dynamic path, and style" 
                  }
                },
                required: [
                  "sceneNumber", "heading", "visualDescription", "narration", "cameraNotes", "imagePrompt", "videoPrompt"
                ]
              }
            }
          },
          required: ["title", "summary", "style", "scenes"]
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);

  } catch (error: any) {
    console.error("Error generating storyboard:", error);
    res.status(500).json({ 
      error: "Gagal membuat storyboard naskah menggunakan AI.",
      details: error.message || String(error)
    });
  }
});

// 3. Generate Scene Visual Preview (calls gemini-2.5-flash-image)
app.post("/api/generate-scene-image", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "prompt is required" });
    }

    const ai = getGeminiClient();

    console.log("Generating visual using gemini-2.5-flash-image for prompt:", prompt);
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: `${prompt}. Clear digital portrait illustration, highly defined artistic details, vertical 9:16 mobile portrait screen ratio composition.`
          }
        ]
      },
      config: {
        imageConfig: {
          aspectRatio: "9:16"
        }
      }
    });

    let base64Image = null;
    if (response?.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData?.data) {
          base64Image = part.inlineData.data;
          break;
        }
      }
    }

    if (base64Image) {
      return res.json({ imageUrl: `data:image/png;base64,${base64Image}` });
    } else {
      throw new Error("No image data returned from Google Gemini Image API.");
    }

  } catch (error: any) {
    console.error("Error generating scene visual:", error);
    // Return a 200 with fallback trigger, or 500 so front-end handles gracefully with default styles.
    res.status(500).json({ 
      error: "Gagal menghasilkan visual AI. Pastikan layanan gambar AI diaktifkan dengan kunci berbayar (paid model).",
      details: error.message || String(error)
    });
  }
});

// Setup Vite & Static Assets File Server
const isProduction = process.env.NODE_ENV === "production";

async function startServer() {
  if (!isProduction) {
    // Integrate Vite Dev Server as middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve built client static files
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    // SPA routing fallback
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Bind to host 0.0.0.0 to allow container ingress routing
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://0.0.0.0:${PORT} in ${isProduction ? "production" : "development"} mode`);
  });
}

startServer();
