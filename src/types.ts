export interface Scene {
  sceneNumber: number;
  heading: string;
  visualDescription: string;
  narration: string;
  cameraNotes: string;
  imagePrompt: string;
  videoPrompt: string;
  aiImageUrl?: string; // Cache generated visual previews
}

export interface Storyboard {
  title: string;
  summary: string;
  style: string;
  scenes: Scene[];
}

export interface StyleOption {
  id: string;
  name: string;
  description: string;
  icon: string;
  classTag: string; // Tailwind accent colors
  gradientClass: string; // Gradient background representing the visual style
  sampleFact: string; // Style-tailored sample representation
}

export interface FactTemplate {
  id: string;
  title: string;
  fact: string;
  category: "space" | "ocean" | "animal" | "history" | "science";
  emoji: string;
}
