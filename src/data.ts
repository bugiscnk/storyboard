import { StyleOption, FactTemplate, Storyboard } from "./types";

export const STYLES: StyleOption[] = [
  {
    id: "clay",
    name: "Claymation (Tanah Liat)",
    description: "Karakter tanah liat stop-motion fisik seperti Wallace & Gromit. Hangat, bertekstur sidik jari autentik, dan sangat ekspresif.",
    icon: "🧶",
    classTag: "text-amber-800 border-amber-200 bg-amber-50 hover:bg-amber-100",
    gradientClass: "from-amber-200 to-orange-300",
    sampleFact: "Model tanah liat imut dengan detail sidik jari miniatur sedang merekonstruksi dinosaurus."
  },
  {
    id: "anime",
    name: "Japanese Anime 2D",
    description: "Estetika gambar tangan 2D ala Studio Ghibli atau Makoto Shinkai. Pewarnaan cell-shading indah, mata berkilau, dan langit dramatis.",
    icon: "🌸",
    classTag: "text-pink-600 border-pink-200 bg-pink-50 hover:bg-pink-100",
    gradientClass: "from-sky-300 via-pink-200 to-indigo-300",
    sampleFact: "Karakter gadis berambut biru menunjuk ke sekumpulan bintang berkilau ultra-estetik."
  },
  {
    id: "3d-pixar",
    name: "3D Animation (Pixar/Disney)",
    description: "Gaya animasi siber modern dengan proporsi karikatur menawan, kulit berpendar (subsurface scattering), dan tekstur kaya.",
    icon: "🎬",
    classTag: "text-blue-600 border-blue-200 bg-blue-50 hover:bg-blue-100",
    gradientClass: "from-cyan-300 to-blue-400Blue",
    sampleFact: "Astronot mini 3D lucu dengan mata bulat besar melambai dari atas planet kepingan es."
  },
  {
    id: "cinematic",
    name: "Cinematic Realis",
    description: "Fotografi film Hollywood resolusi tinggi, sudut kamera dramatis, grain seluloid halus, anamorphic lens flares, dramatis.",
    icon: "🎥",
    classTag: "text-slate-800 border-slate-300 bg-slate-50 hover:bg-slate-100",
    gradientClass: "from-zinc-700 via-slate-800 to-zinc-950",
    sampleFact: "Pengambilan gambar close-up dramatis dari ubur-ubur abadi yang berpendar biru jernih di kedalaman parit laut terdalam."
  },
  {
    id: "retro",
    name: "Retro Cartoon 1930s",
    description: "Animasi karet 'Rubber-hose' hitam-putih jadul ala Mickey Mouse awal. Bingkai penuh coretan tinta, bergetar, bergaya antik.",
    icon: "📻",
    classTag: "text-neutral-700 border-neutral-300 bg-neutral-100 hover:bg-neutral-200",
    gradientClass: "from-neutral-300 via-neutral-100 to-neutral-400",
    sampleFact: "Semut monokrom bergaya kartun vintage sedang membawa daun sambil tersenyum lebar dengan kaki meliuk-liuk."
  },
  {
    id: "cyberpunk",
    name: "Neon Cyberpunk",
    description: "Dunia masa depan sci-fi berkabut ungu-kebiruan, disinari reklame neon hologram mentereng, genangan air hujan, kontras tinggi.",
    icon: "⚡",
    classTag: "text-fuchsia-600 border-fuchsia-200 bg-fuchsia-50 hover:bg-fuchsia-100",
    gradientClass: "from-fuchsia-500 via-violet-600 to-indigo-900",
    sampleFact: "Kucing siber bermata cybernetic menyetir mobil terbang supersonik melintasi gedung pencakar langit megah."
  }
];

export const FACTS_TEMPLATES: FactTemplate[] = [
  {
    id: "saturn-diamonds",
    title: "Hujan Intan di Saturnus",
    fact: "Atmosfer ekstrem di Saturnus dan Jupiter mengubah karbon jelaga menjadi intan padat, yang kemudian jatuh sebagai hujan bermassa tonan ke lautan gas planet tersebut.",
    category: "space",
    emoji: "🪐"
  },
  {
    id: "immortal-jellyfish",
    title: "Ubur-Ubur Abadi",
    fact: "Spesies Turritopsis dohrnii dapat memutar balik siklus hidupnya dari dewasa kembali menjadi polip muda saat stres atau sakit, meloloskan diri dari kematian alami secara biologis.",
    category: "ocean",
    emoji: "🪼"
  },
  {
    id: "blue-fire-ijen",
    title: "Api Biru Kawah Ijen",
    fact: "Kawah Ijen di Banyuwangi memiliki fenomena api biru langka yang muncul akibat gas belerang bertekanan tinggi terbakar saat bereaksi langsung dengan oksigen udara malam.",
    category: "science",
    emoji: "🌋"
  },
  {
    id: "ants-sleeping",
    title: "Semut Tanpa Paru-paru & Tidur",
    fact: "Semut tidak memiliki paru-paru (bernafas lewat lubang trakea halus seluruh tubuhnya) dan tidak pernah tidur lelap layaknya mamalia. Mereka hanya melakukan 'tidur mikro' singkat sekian detik.",
    category: "animal",
    emoji: "🐜"
  },
  {
    id: "alexandria-library",
    title: "Perpustakaan Kuno Alexandria",
    fact: "Perpustakaan Alexandria menampung ratusan ribu gulungan papirus pengetahuan kuno dunia sebelum musnah terbakar, menghilangkan catatan puluhan peradaban kuno selamanya.",
    category: "history",
    emoji: "🏛️"
  },
  {
    id: "honey-never-spoils",
    title: "Madu Ribuan Tahun Tidak Busuk",
    fact: "Arkeolog menemukan guci madu berumur 3.000 tahun di makam Firaun Mesir Kuno yang masih murni higienis dan dapat dikonsumsi, karena kadar air rendah serta keasaman tinggi alami madu.",
    category: "history",
    emoji: "🍯"
  }
];

export const DEFAULT_STORYBOARD: Storyboard = {
  title: "Rahasia Hujan Intan di Saturnus",
  summary: "Ulasan visual menawan yang membongkar rahasia ilmiah bagaimana atmosfer ekstrim planet Saturnus memproses gas metana biasa menjadi hujan permata bernilai tinggi yang berjatuhan ribuan kilometer ke perut gas raksasa ini.",
  style: "clay",
  scenes: [
    {
      sceneNumber: 1,
      heading: "Atmosfer Metana Saturnus",
      visualDescription: "Tampilan panorama planet Saturnus yang anggun dari kejauhan dalam gaya Claymation. Terlihat cincin es melingkar rapi di sekeliling gas kecokelatan bertekstur tanah liat. Awan gas tebal tampak bergulung-gulung lambat layaknya stop-motion.",
      narration: "[SFX: Desauan angin kosmik lembut] Di alam semesta kita, ada planet yang memiliki jenis hujan yang tak biasa. Saturnus, sebuah raksasa gas dengan badai yang tak pernah berhenti bergulung.",
      cameraNotes: "Sudut pandang Wide Shot, perlahan melakukan kamera memutar (pan left) mengitari cincin planet dengan pencahayaan hangat keemasan dari matahari kejauhan.",
      imagePrompt: "A Claymation-style cinematic establishing shot of the planet Saturn and its majestic rings in deep space, featuring textured hand-molded clay gas clouds, cute miniature planets, soft play-doh textures, warm light accents, high detail, masterpiece --ar 16:9",
      videoPrompt: "A smooth stop-motion animated rotating shot of Saturn with soft-textured rings and puffy miniature clay clouds swirling slowly in a cozy cosmos environment, 3d clay style, 24fps"
    },
    {
      sceneNumber: 2,
      heading: "Sambar Petir Peledak Karbon",
      visualDescription: "Di dalam awan badai bertekstur tanah liat abu-abu gelap, terjadi kilatan-kilatan petir kuning menyala. Serpihan jelaga sisa gas metana berhamburan ke sekeliling panggung tanah liat mikro.",
      narration: "[SFX: Gemuruh petir 'Zzap!' kencang] Di dalam atmosfernya yang pekat, sambaran petir berdaya listrik raksasa menghancurkan gas metana biasa menjadi jelaga karbon murni hitam legam!",
      cameraNotes: "Medium Close-up dramatis, memusatkan fokus pada kilatan petir claymation kuning terang bertekstur kertas kaku, dengan latar awan gelap berguncang.",
      imagePrompt: "A Claymation-style dramatic close-up of bright yellow play-doh lightning bolts striking dark grey cardboard-textured storm clouds in deep atmosphere, releasing black charcoal fragments, cute handcraft clay, colorful studio lighting --ar 16:9",
      videoPrompt: "Dynamic stop-motion styled sequence of glowing plasticine lightning flash pulses in dark fluffy clay clouds, soot particles dispersing with tactile physical movement"
    },
    {
      sceneNumber: 3,
      heading: "Tekanan Pengubah Jelaga Jadi Intan",
      visualDescription: "Saat jelaga karbon tersebut terjatuh mengecil ke arah inti planet, terlihat proses pembentukan fisik. Karbon hitam kasar mulai memadat secara visual, mengkilap, dan bertransformasi menjadi butiran kristal berlian jernih berkerlip yang mengagumkan.",
      narration: "[SFX: Bunyi tekanan hidrolik memadat 'Huuuummm'] Saat partikel jelaga ini ditarik oleh gravitasi ekstrem Saturnus, ia ditekan begitu hebat oleh suhu ribuan derajat hingga berubah wujud menjadi berlian murni berkilau!",
      cameraNotes: "Macro Close-Up shot pada butiran jelaga clay yang berangsur-angsur dilelehkan lalu mengeras menjadi kristal berlian pelindung transparan hangat.",
      imagePrompt: "A Claymation-style macro shot of a black piece of clay carbon transforming under extreme pressure into a glittering translucent clear diamond crystal, warm studio lighting, highly detailed clay textures, fingerprint details --ar 16:9",
      videoPrompt: "Claymation animation of a lump of black play-doh morphing smoothly into a shiny translucent diamond under physical compression, sparkle flashes, slow-motion"
    },
    {
      sceneNumber: 4,
      heading: "Laun-Alun Badai Hujan Berlian",
      visualDescription: "Ribuan kepingan permata berlian kecil berkilau berguguran mengalir deras dari langit awan gas Saturnus, jatuh ke samudra gas tebal dalam panggung miniatur buatan tangan yang penuh keajaiban.",
      narration: "[SFX: Bunyi gemerincing kristal halus 'Cling-cling-cling'] Hasilnya? Hujan berlian murni yang berjatuhan laksana butiran salju permata tak ternilai! Inilah salah satu rahasia alam semesta kita.",
      cameraNotes: "Low-angle tracking shot, kamera mendongak ke langit awan Saturnus menyaksikan jutaan kerikil intan berjatuhan ke arah penonton.",
      imagePrompt: "A Claymation-style low-angle shot of millions of tiny glistening diamonds falling like rain from the orange and purple puffy gas clouds of Saturn, beautiful whimsical miniature landscape, stop-motion look --ar 16:9",
      videoPrompt: "Whimsical stop-motion animation of glittering diamond raindrops falling from rolling play-doh clouds, beautiful twinkling specular highlights, camera tilting down slowly"
    }
  ]
};
