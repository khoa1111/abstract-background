// Preset library: curated palettes × per-family variants → hundreds of named,
// categorized presets. Categories follow docs/RESEARCH.md (Vietnam event needs).

export const CATEGORIES = [
  'Luxury & Gala',
  'Festival & Tết',
  'Wedding & Romance',
  'Tech & Corporate',
  'Concert & EDM',
  'Universe & Space',
  'Sky & Atmosphere',
  'Nature & Water',
  'Liquid & Silk',
  'Gradients',
  'Particles',
  'Light FX',
  'Geometric & 3D',
];

export const PALETTES = [
  { id: 'royalGold',   name: 'Royal Gold',      tags: ['gold', 'yellow', 'black', 'luxury'], colors: ['#141008', '#c9973b', '#ffe9b0'] },
  { id: 'midnightGold',name: 'Midnight Gold',   tags: ['gold', 'blue', 'black', 'luxury'],   colors: ['#05060f', '#8f7430', '#ffd77a'] },
  { id: 'burgundy',    name: 'Burgundy Velvet', tags: ['red', 'gold', 'luxury'],             colors: ['#1a060c', '#8e2242', '#f0b56e'] },
  { id: 'tetRedGold',  name: 'Tết Red & Gold',  tags: ['red', 'gold', 'tet'],                colors: ['#1c0505', '#c22a1e', '#ffcf5e'] },
  { id: 'imperialJade',name: 'Imperial Jade',   tags: ['green', 'jade', 'gold'],             colors: ['#04120d', '#1e7a5a', '#ffd98e'] },
  { id: 'champagne',   name: 'Champagne',       tags: ['gold', 'white', 'luxury', 'wedding'],colors: ['#171310', '#b78d64', '#ffeed2'] },
  { id: 'blushRomance',name: 'Blush Romance',   tags: ['pink', 'white', 'wedding'],          colors: ['#1a1216', '#c96f8e', '#ffd9e2'] },
  { id: 'ivoryPearl',  name: 'Ivory Pearl',     tags: ['white', 'silver', 'wedding'],        colors: ['#15141a', '#9a94b8', '#fff3e0'] },
  { id: 'deepOcean',   name: 'Deep Ocean',      tags: ['blue', 'water'],                     colors: ['#03101f', '#1565c0', '#7fd4ff'] },
  { id: 'cyanTech',    name: 'Cyan Tech',       tags: ['cyan', 'blue', 'tech'],              colors: ['#020b12', '#0e7490', '#67e8f9'] },
  { id: 'corpBlue',    name: 'Corporate Blue',  tags: ['blue', 'tech', 'corporate'],         colors: ['#050b1a', '#1d4ed8', '#93c5fd'] },
  { id: 'emerald',     name: 'Emerald Circuit', tags: ['green', 'tech'],                     colors: ['#02120a', '#059669', '#6ee7b7'] },
  { id: 'neonMiami',   name: 'Neon Miami',      tags: ['pink', 'cyan', 'neon'],              colors: ['#12021a', '#d926a9', '#5be9ff'] },
  { id: 'ultraviolet', name: 'Ultraviolet',     tags: ['purple', 'pink', 'neon'],            colors: ['#0a0418', '#6d28d9', '#e879f9'] },
  { id: 'sunsetFire',  name: 'Sunset Fire',     tags: ['orange', 'red', 'warm'],             colors: ['#190708', '#e2543e', '#ffc46b'] },
  { id: 'tangerine',   name: 'Tangerine Glow',  tags: ['orange', 'yellow', 'warm'],          colors: ['#160b04', '#ea7317', '#ffe08a'] },
  { id: 'auroraGreen', name: 'Aurora Green',    tags: ['green', 'cyan'],                     colors: ['#02111b', '#16a34a', '#22d3ee'] },
  { id: 'arcticIce',   name: 'Arctic Ice',      tags: ['blue', 'white', 'cold'],             colors: ['#071019', '#4c86c6', '#dbeeff'] },
  { id: 'silverMono',  name: 'Silver Mono',     tags: ['silver', 'white', 'black', 'mono'],  colors: ['#0b0d10', '#8a94a3', '#f1f5f9'] },
  { id: 'nebulaPurple',name: 'Nebula Purple',   tags: ['purple', 'pink', 'space'],           colors: ['#070214', '#5b2a86', '#ff6ec7'] },
  { id: 'galaxyBlue',  name: 'Galaxy Blue',     tags: ['blue', 'space'],                     colors: ['#02061a', '#2740a0', '#9ac8ff'] },
  { id: 'crimsonStage',name: 'Crimson Stage',   tags: ['red', 'orange'],                     colors: ['#150308', '#dc2626', '#ff9d5c'] },
  { id: 'lotusPink',   name: 'Lotus Pink',      tags: ['pink', 'gold', 'wedding'],           colors: ['#170a10', '#d4547f', '#ffe9a8'] },
  { id: 'purpleGold',  name: 'Purple & Gold',   tags: ['purple', 'gold', 'luxury'],          colors: ['#0e0616', '#7c3aed', '#ffd166'] },
  { id: 'duskSky',     name: 'Dusk Sky',        tags: ['orange', 'purple', 'sunset'],        colors: ['#0e1030', '#e0576f', '#ffcf8f'] },
  { id: 'daylight',    name: 'Daylight Blue',   tags: ['blue', 'white', 'day'],              colors: ['#3f7fd4', '#a8d4ff', '#ffffff'] },
  { id: 'mintPastel',  name: 'Mint Pastel',     tags: ['green', 'pink', 'pastel'],           colors: ['#101a18', '#5ec8b0', '#ffe6f0'] },
  { id: 'copperBronze',name: 'Copper Bronze',   tags: ['orange', 'gold', 'warm'],            colors: ['#120b06', '#a15c2f', '#ffcf9e'] },
];

const P = Object.fromEntries(PALETTES.map(p => [p.id, p]));

// Per-family variants. Each variant expands to one preset per palette listed.
// params are overrides on DEFAULT_PARAMS.
const VARIANTS = {
  nebula: [
    { name: 'Deep Nebula',   cat: 'Universe & Space', params: { speed: 0.6, scale: 1.0, density: 0.7, intensity: 1.0, angle: 20 },
      pals: ['nebulaPurple', 'galaxyBlue', 'deepOcean', 'ultraviolet', 'sunsetFire', 'imperialJade', 'crimsonStage'] },
    { name: 'Cosmic Drift',  cat: 'Universe & Space', params: { speed: 0.35, scale: 0.7, density: 0.5, intensity: 1.2, angle: 140 },
      pals: ['galaxyBlue', 'nebulaPurple', 'arcticIce', 'auroraGreen', 'midnightGold'] },
    { name: 'Galaxy Storm',  cat: 'Universe & Space', params: { speed: 1.4, scale: 1.6, density: 0.8, intensity: 1.4, angle: 60 },
      pals: ['nebulaPurple', 'neonMiami', 'crimsonStage', 'cyanTech'] },
    { name: 'Golden Cosmos', cat: 'Luxury & Gala',    params: { speed: 0.45, scale: 0.9, density: 0.6, intensity: 1.1, angle: 0 },
      pals: ['royalGold', 'midnightGold', 'champagne', 'copperBronze'] },
  ],
  starfield: [
    { name: 'Star Drift',   cat: 'Universe & Space', params: { speed: 0.5, scale: 1.0, density: 0.6, intensity: 1.0, angle: 180 },
      pals: ['galaxyBlue', 'silverMono', 'nebulaPurple', 'arcticIce', 'midnightGold'] },
    { name: 'Warp Travel',  cat: 'Universe & Space', params: { speed: 2.0, scale: 1.3, density: 0.8, intensity: 1.3, angle: 180 },
      pals: ['galaxyBlue', 'cyanTech', 'ultraviolet', 'silverMono'] },
    { name: 'Star Rain',    cat: 'Particles',        params: { speed: 1.2, scale: 1.4, density: 0.7, intensity: 1.1, angle: 270 },
      pals: ['arcticIce', 'royalGold', 'neonMiami', 'emerald'] },
    { name: 'Gold Star Ascent', cat: 'Luxury & Gala', params: { speed: 0.7, scale: 1.1, density: 0.55, intensity: 1.2, angle: 90 },
      pals: ['royalGold', 'champagne', 'purpleGold'] },
  ],
  aurora: [
    { name: 'Polar Curtain', cat: 'Sky & Atmosphere', params: { speed: 0.7, scale: 1.0, density: 0.7, intensity: 1.2, angle: 0 },
      pals: ['auroraGreen', 'arcticIce', 'ultraviolet', 'neonMiami', 'deepOcean'] },
    { name: 'Silent Aurora', cat: 'Sky & Atmosphere', params: { speed: 0.35, scale: 0.8, density: 0.5, intensity: 0.9, angle: 0 },
      pals: ['auroraGreen', 'galaxyBlue', 'mintPastel', 'imperialJade'] },
    { name: 'Aurora Blaze',  cat: 'Concert & EDM',    params: { speed: 1.6, scale: 1.3, density: 0.9, intensity: 1.6, angle: 0 },
      pals: ['neonMiami', 'ultraviolet', 'cyanTech', 'crimsonStage'] },
    { name: 'Golden Veil',   cat: 'Luxury & Gala',    params: { speed: 0.5, scale: 0.9, density: 0.6, intensity: 1.1, angle: 0 },
      pals: ['royalGold', 'champagne', 'burgundy'] },
  ],
  cloudsky: [
    { name: 'Day Clouds',    cat: 'Sky & Atmosphere', params: { speed: 0.6, scale: 1.0, density: 0.6, intensity: 0.7, angle: 55 },
      pals: ['daylight', 'arcticIce', 'deepOcean'] },
    { name: 'Golden Hour',   cat: 'Sky & Atmosphere', params: { speed: 0.4, scale: 1.1, density: 0.55, intensity: 1.3, angle: 15 },
      pals: ['duskSky', 'sunsetFire', 'tangerine', 'copperBronze', 'lotusPink'] },
    { name: 'Storm Sky',     cat: 'Sky & Atmosphere', params: { speed: 1.1, scale: 1.4, density: 0.85, intensity: 0.5, angle: 90 },
      pals: ['silverMono', 'deepOcean', 'galaxyBlue'] },
    { name: 'Dream Sky',     cat: 'Wedding & Romance', params: { speed: 0.3, scale: 0.9, density: 0.5, intensity: 1.0, angle: 40 },
      pals: ['blushRomance', 'mintPastel', 'ivoryPearl', 'duskSky'] },
  ],
  gradientflow: [
    { name: 'Soft Flow',    cat: 'Gradients', params: { speed: 0.5, scale: 1.0, density: 0.6, intensity: 0.8, grain: 0.06 },
      pals: ['deepOcean', 'ultraviolet', 'sunsetFire', 'mintPastel', 'blushRomance', 'corpBlue', 'imperialJade'] },
    { name: 'Color Wash',   cat: 'Gradients', params: { speed: 0.25, scale: 1.5, density: 0.6, intensity: 0.6, grain: 0.05, vignette: 0.15 },
      pals: ['duskSky', 'auroraGreen', 'lotusPink', 'galaxyBlue', 'tangerine'] },
    { name: 'Energy Blobs', cat: 'Gradients', params: { speed: 1.4, scale: 0.8, density: 0.7, intensity: 1.2 },
      pals: ['neonMiami', 'cyanTech', 'crimsonStage', 'ultraviolet'] },
    { name: 'Luxe Ambience', cat: 'Luxury & Gala', params: { speed: 0.35, scale: 1.2, density: 0.6, intensity: 0.9, grain: 0.07 },
      pals: ['royalGold', 'burgundy', 'purpleGold', 'champagne', 'midnightGold'] },
  ],
  silk: [
    { name: 'Silk Waves',   cat: 'Liquid & Silk', params: { speed: 0.7, scale: 1.0, intensity: 1.0, angle: 30 },
      pals: ['royalGold', 'burgundy', 'deepOcean', 'ivoryPearl', 'nebulaPurple', 'crimsonStage', 'imperialJade'] },
    { name: 'Golden Lụa',   cat: 'Luxury & Gala', params: { speed: 0.5, scale: 0.8, intensity: 1.3, angle: 60 },
      pals: ['royalGold', 'champagne', 'copperBronze', 'tetRedGold'] },
    { name: 'Satin Night',  cat: 'Wedding & Romance', params: { speed: 0.4, scale: 1.2, intensity: 0.8, angle: 120 },
      pals: ['blushRomance', 'ivoryPearl', 'lotusPink', 'mintPastel'] },
    { name: 'Silk Storm',   cat: 'Liquid & Silk', params: { speed: 1.5, scale: 1.5, intensity: 1.2, angle: 0 },
      pals: ['neonMiami', 'cyanTech', 'sunsetFire'] },
  ],
  particles: [
    { name: 'Rising Dust',  cat: 'Luxury & Gala', params: { speed: 0.6, scale: 1.0, density: 0.6, intensity: 1.2, angle: 90 },
      pals: ['royalGold', 'midnightGold', 'champagne', 'burgundy', 'purpleGold', 'copperBronze'] },
    { name: 'Ember Field',  cat: 'Particles', params: { speed: 0.9, scale: 1.3, density: 0.75, intensity: 1.3, angle: 100 },
      pals: ['sunsetFire', 'tangerine', 'crimsonStage', 'tetRedGold'] },
    { name: 'Snow Drift',   cat: 'Particles', params: { speed: 0.5, scale: 1.2, density: 0.7, intensity: 1.0, angle: 260 },
      pals: ['arcticIce', 'silverMono', 'ivoryPearl', 'deepOcean'] },
    { name: 'Firefly Night', cat: 'Particles', params: { speed: 0.35, scale: 0.8, density: 0.5, intensity: 1.4, angle: 160 },
      pals: ['imperialJade', 'emerald', 'auroraGreen', 'mintPastel'] },
    { name: 'Neon Rush',    cat: 'Concert & EDM', params: { speed: 2.2, scale: 1.6, density: 0.85, intensity: 1.5, angle: 0 },
      pals: ['neonMiami', 'cyanTech', 'ultraviolet'] },
  ],
  bokeh: [
    { name: 'Gala Bokeh',    cat: 'Luxury & Gala', params: { speed: 0.5, scale: 1.0, density: 0.6, intensity: 1.0, angle: 30 },
      pals: ['royalGold', 'champagne', 'midnightGold', 'burgundy', 'copperBronze'] },
    { name: 'Wedding Glow',  cat: 'Wedding & Romance', params: { speed: 0.3, scale: 0.9, density: 0.55, intensity: 0.9, angle: 90 },
      pals: ['blushRomance', 'ivoryPearl', 'lotusPink', 'champagne', 'mintPastel'] },
    { name: 'City Lights',   cat: 'Light FX', params: { speed: 0.7, scale: 1.4, density: 0.8, intensity: 1.1, angle: 0 },
      pals: ['deepOcean', 'neonMiami', 'tangerine', 'galaxyBlue'] },
    { name: 'Dream Circles', cat: 'Gradients', params: { speed: 0.4, scale: 0.7, density: 0.45, intensity: 0.8, angle: 140 },
      pals: ['ultraviolet', 'duskSky', 'auroraGreen'] },
  ],
  fireworks: [
    { name: 'Tết Finale',      cat: 'Festival & Tết', params: { speed: 1.0, scale: 1.1, density: 0.8, intensity: 1.3 },
      pals: ['tetRedGold', 'royalGold', 'crimsonStage'] },
    { name: 'Celebration Sky', cat: 'Festival & Tết', params: { speed: 0.8, scale: 1.0, density: 0.7, intensity: 1.1 },
      pals: ['galaxyBlue', 'neonMiami', 'purpleGold', 'champagne', 'ultraviolet'] },
    { name: 'Countdown Burst', cat: 'Festival & Tết', params: { speed: 1.6, scale: 1.3, density: 0.9, intensity: 1.5 },
      pals: ['royalGold', 'cyanTech', 'crimsonStage', 'neonMiami'] },
    { name: 'Gentle Sparks',   cat: 'Wedding & Romance', params: { speed: 0.55, scale: 0.85, density: 0.55, intensity: 0.9 },
      pals: ['blushRomance', 'champagne', 'ivoryPearl'] },
  ],
  rays: [
    { name: 'God Rays',     cat: 'Light FX', params: { speed: 0.5, scale: 1.0, density: 0.7, intensity: 1.1, angle: 90 },
      pals: ['royalGold', 'daylight', 'duskSky', 'imperialJade', 'silverMono'] },
    { name: 'Stage Halo',   cat: 'Light FX', params: { speed: 0.8, scale: 1.4, density: 0.85, intensity: 1.4, angle: 90 },
      pals: ['purpleGold', 'cyanTech', 'crimsonStage', 'neonMiami'] },
    { name: 'Dawn Light',   cat: 'Sky & Atmosphere', params: { speed: 0.3, scale: 0.8, density: 0.55, intensity: 1.0, angle: 45 },
      pals: ['duskSky', 'tangerine', 'blushRomance', 'arcticIce'] },
    { name: 'Golden Shrine', cat: 'Luxury & Gala', params: { speed: 0.4, scale: 1.1, density: 0.75, intensity: 1.3, angle: 90 },
      pals: ['royalGold', 'midnightGold', 'copperBronze', 'burgundy'] },
  ],
  tunnel: [
    { name: 'Neon Tunnel',  cat: 'Concert & EDM', params: { speed: 1.2, scale: 1.0, density: 0.7, intensity: 1.2 },
      pals: ['neonMiami', 'cyanTech', 'ultraviolet', 'crimsonStage', 'emerald'] },
    { name: 'Hyper Drive',  cat: 'Concert & EDM', params: { speed: 2.4, scale: 1.4, density: 0.9, intensity: 1.5 },
      pals: ['cyanTech', 'neonMiami', 'galaxyBlue'] },
    { name: 'Slow Vortex',  cat: 'Geometric & 3D', params: { speed: 0.5, scale: 0.8, density: 0.5, intensity: 0.9 },
      pals: ['deepOcean', 'nebulaPurple', 'silverMono', 'midnightGold'] },
    { name: 'Gold Rush Tunnel', cat: 'Luxury & Gala', params: { speed: 0.9, scale: 1.1, density: 0.6, intensity: 1.1 },
      pals: ['royalGold', 'purpleGold', 'copperBronze'] },
  ],
  retrogrid: [
    { name: 'Synthwave Horizon', cat: 'Concert & EDM', params: { speed: 1.0, scale: 1.0, density: 0.6, intensity: 1.2 },
      pals: ['neonMiami', 'ultraviolet', 'duskSky', 'cyanTech'] },
    { name: 'Cyber Floor',  cat: 'Tech & Corporate', params: { speed: 1.4, scale: 1.4, density: 0.7, intensity: 1.0 },
      pals: ['cyanTech', 'corpBlue', 'emerald', 'galaxyBlue'] },
    { name: 'Golden Horizon', cat: 'Luxury & Gala', params: { speed: 0.6, scale: 0.9, density: 0.55, intensity: 1.1 },
      pals: ['royalGold', 'copperBronze', 'purpleGold'] },
  ],
  techlines: [
    { name: 'Data Stream',  cat: 'Tech & Corporate', params: { speed: 1.0, scale: 1.0, density: 0.7, intensity: 1.1, angle: 0 },
      pals: ['cyanTech', 'corpBlue', 'emerald', 'silverMono', 'galaxyBlue'] },
    { name: 'Network Pulse', cat: 'Tech & Corporate', params: { speed: 1.8, scale: 1.3, density: 0.9, intensity: 1.3, angle: 0 },
      pals: ['corpBlue', 'cyanTech', 'neonMiami', 'crimsonStage'] },
    { name: 'Quiet Circuit', cat: 'Tech & Corporate', params: { speed: 0.5, scale: 0.8, density: 0.5, intensity: 0.8, angle: 0 },
      pals: ['emerald', 'arcticIce', 'silverMono', 'midnightGold'] },
    { name: 'Rain of Code', cat: 'Tech & Corporate', params: { speed: 1.2, scale: 1.1, density: 0.85, intensity: 1.2, angle: 270 },
      pals: ['emerald', 'cyanTech', 'auroraGreen'] },
  ],
  liquid: [
    { name: 'Liquid Marble', cat: 'Liquid & Silk', params: { speed: 0.6, scale: 1.0, intensity: 1.0, angle: 0 },
      pals: ['deepOcean', 'royalGold', 'nebulaPurple', 'silverMono', 'imperialJade', 'burgundy'] },
    { name: 'Molten Metal',  cat: 'Liquid & Silk', params: { speed: 0.9, scale: 1.4, intensity: 1.4, angle: 45 },
      pals: ['royalGold', 'copperBronze', 'sunsetFire', 'silverMono'] },
    { name: 'Ink Flow',      cat: 'Liquid & Silk', params: { speed: 0.4, scale: 0.8, intensity: 0.8, angle: 90 },
      pals: ['galaxyBlue', 'ultraviolet', 'mintPastel', 'arcticIce'] },
    { name: 'Acid Melt',     cat: 'Concert & EDM', params: { speed: 1.8, scale: 1.6, intensity: 1.5, angle: 0 },
      pals: ['neonMiami', 'emerald', 'ultraviolet', 'cyanTech'] },
  ],
  waves: [
    { name: 'Ocean Lines',  cat: 'Nature & Water', params: { speed: 0.7, scale: 1.0, density: 0.7, intensity: 1.0, angle: 0 },
      pals: ['deepOcean', 'arcticIce', 'auroraGreen', 'galaxyBlue', 'mintPastel'] },
    { name: 'Sound Waves',  cat: 'Concert & EDM', params: { speed: 1.6, scale: 1.5, density: 0.9, intensity: 1.4, angle: 0 },
      pals: ['neonMiami', 'cyanTech', 'crimsonStage', 'ultraviolet'] },
    { name: 'Golden Threads', cat: 'Luxury & Gala', params: { speed: 0.45, scale: 0.8, density: 0.6, intensity: 1.1, angle: 10 },
      pals: ['royalGold', 'champagne', 'copperBronze', 'purpleGold'] },
    { name: 'Calm Current', cat: 'Nature & Water', params: { speed: 0.3, scale: 0.7, density: 0.5, intensity: 0.8, angle: 170 },
      pals: ['deepOcean', 'imperialJade', 'ivoryPearl'] },
  ],
  gyroid: [
    { name: 'Gyroid Structure', cat: 'Geometric & 3D', params: { speed: 0.6, scale: 1.0, intensity: 1.0 },
      pals: ['silverMono', 'cyanTech', 'royalGold', 'nebulaPurple', 'emerald', 'deepOcean'] },
    { name: 'Metal Lattice',    cat: 'Geometric & 3D', params: { speed: 0.4, scale: 1.5, intensity: 1.3 },
      pals: ['royalGold', 'copperBronze', 'silverMono', 'midnightGold'] },
    { name: 'Techno Maze',      cat: 'Concert & EDM',  params: { speed: 1.5, scale: 1.2, intensity: 1.4 },
      pals: ['neonMiami', 'ultraviolet', 'cyanTech', 'crimsonStage'] },
  ],
  kaleido: [
    { name: 'Mandala Bloom', cat: 'Concert & EDM', params: { speed: 0.8, scale: 1.0, density: 0.6, intensity: 1.1 },
      pals: ['ultraviolet', 'neonMiami', 'auroraGreen', 'sunsetFire', 'nebulaPurple'] },
    { name: 'Sacred Gold',   cat: 'Luxury & Gala', params: { speed: 0.4, scale: 0.9, density: 0.5, intensity: 1.0 },
      pals: ['royalGold', 'burgundy', 'purpleGold', 'imperialJade'] },
    { name: 'Psy Vortex',    cat: 'Concert & EDM', params: { speed: 1.8, scale: 1.4, density: 0.9, intensity: 1.5 },
      pals: ['neonMiami', 'emerald', 'crimsonStage', 'cyanTech'] },
  ],
  smoke: [
    { name: 'Stage Smoke',  cat: 'Light FX', params: { speed: 0.6, scale: 1.0, density: 0.6, intensity: 0.9, angle: 0 },
      pals: ['silverMono', 'deepOcean', 'burgundy', 'nebulaPurple', 'midnightGold'] },
    { name: 'Golden Incense', cat: 'Luxury & Gala', params: { speed: 0.35, scale: 0.8, density: 0.5, intensity: 1.1, angle: 20 },
      pals: ['royalGold', 'copperBronze', 'champagne'] },
    { name: 'Ink Drop',     cat: 'Liquid & Silk', params: { speed: 0.5, scale: 1.3, density: 0.7, intensity: 1.0, angle: 90 },
      pals: ['arcticIce', 'ultraviolet', 'imperialJade', 'ivoryPearl'] },
  ],
  orbs: [
    { name: 'Hoa Đăng Night', cat: 'Festival & Tết', params: { speed: 0.4, scale: 1.0, density: 0.55, intensity: 1.2, angle: 90 },
      pals: ['tetRedGold', 'royalGold', 'tangerine', 'copperBronze'] },
    { name: 'Floating Wishes', cat: 'Wedding & Romance', params: { speed: 0.3, scale: 0.9, density: 0.5, intensity: 1.0, angle: 90 },
      pals: ['blushRomance', 'champagne', 'ivoryPearl', 'lotusPink'] },
    { name: 'Spirit Lights',  cat: 'Particles', params: { speed: 0.5, scale: 1.2, density: 0.65, intensity: 1.3, angle: 70 },
      pals: ['imperialJade', 'auroraGreen', 'galaxyBlue', 'ultraviolet'] },
  ],
  beams: [
    { name: 'Concert Beams', cat: 'Concert & EDM', params: { speed: 1.2, scale: 1.0, density: 0.7, intensity: 1.2 },
      pals: ['neonMiami', 'cyanTech', 'crimsonStage', 'ultraviolet', 'emerald'] },
    { name: 'Gala Spotlights', cat: 'Luxury & Gala', params: { speed: 0.5, scale: 1.1, density: 0.5, intensity: 1.0 },
      pals: ['royalGold', 'champagne', 'purpleGold', 'midnightGold'] },
    { name: 'Laser Storm',   cat: 'Concert & EDM', params: { speed: 2.2, scale: 0.7, density: 0.95, intensity: 1.6 },
      pals: ['cyanTech', 'neonMiami', 'crimsonStage'] },
  ],
  plasma: [
    { name: 'Plasma Wave',  cat: 'Concert & EDM', params: { speed: 1.0, scale: 1.0, density: 0.6, intensity: 1.0 },
      pals: ['neonMiami', 'ultraviolet', 'sunsetFire', 'auroraGreen', 'deepOcean'] },
    { name: 'Slow Plasma',  cat: 'Gradients', params: { speed: 0.35, scale: 0.7, density: 0.5, intensity: 0.7 },
      pals: ['duskSky', 'mintPastel', 'galaxyBlue', 'blushRomance'] },
    { name: 'Rave Core',    cat: 'Concert & EDM', params: { speed: 2.2, scale: 1.5, density: 0.9, intensity: 1.4 },
      pals: ['neonMiami', 'crimsonStage', 'cyanTech', 'emerald'] },
  ],
};

function slug(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export const PRESETS = [];
for (const [family, variants] of Object.entries(VARIANTS)) {
  for (const v of variants) {
    for (const palId of v.pals) {
      const pal = P[palId];
      PRESETS.push({
        id: `${family}-${slug(v.name)}-${palId}`,
        name: `${v.name} · ${pal.name}`,
        family,
        category: v.cat,
        palette: palId,
        params: {
          colA: pal.colors[0], colB: pal.colors[1], colC: pal.colors[2],
          ...v.params,
        },
      });
    }
  }
}

export function presetsByCategory(cat) {
  return cat ? PRESETS.filter(p => p.category === cat) : PRESETS;
}

export function findPreset(id) {
  return PRESETS.find(p => p.id === id);
}
