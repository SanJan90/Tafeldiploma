// Hoofdstuk configuratie
const CHAPTERS = [
  { id: 1, name: "Eerste Stappen",     icon: "🐣", color: "#4CAF50", description: "Leer de eerste 5 tafels" },
  { id: 2, name: "Verder Vooruit",     icon: "🚀", color: "#2196F3", description: "Ontdek tafels 6 tot 10" },
  { id: 3, name: "Door Elkaar",        icon: "🔀", color: "#FF9800", description: "Combineer de tafels" },
  { id: 4, name: "Op Snelheid",        icon: "⚡", color: "#9C27B0", description: "Oefen op tijd" },
  { id: 5, name: "Klaar voor Diploma", icon: "📚", color: "#F44336", description: "Oefen het echte diploma" },
  { id: 6, name: "Tafeldiploma",       icon: "🎓", color: "#FFD700", description: "De grote uitdaging!" },
];

// Level configuratie
// questionType: 'mc' = meerkeuze, 'input' = intypen, 'alternating' = afwisselend, 'input-heavy' = 2/3 intypen
const LEVELS = [
  // Hoofdstuk 1: Eerste Stappen - tafels 1-5, meerkeuze, geen tijdslimiet
  { id: 1,  chapter: 1, name: "Tafel van 1",  icon: "1️⃣", tables: [1],       count: 10,  timeLimit: 0,   stars: [6, 8, 10],  type: "mc",           description: "Begin met de makkelijkste tafel!" },
  { id: 2,  chapter: 1, name: "Tafel van 2",  icon: "2️⃣", tables: [2],       count: 10,  timeLimit: 0,   stars: [6, 8, 10],  type: "mc",           description: "De tafel van 2 is leuk!" },
  { id: 3,  chapter: 1, name: "Tafel van 3",  icon: "3️⃣", tables: [3],       count: 10,  timeLimit: 0,   stars: [6, 8, 10],  type: "mc",           description: "Nu de tafel van 3" },
  { id: 4,  chapter: 1, name: "Tafel van 4",  icon: "4️⃣", tables: [4],       count: 10,  timeLimit: 0,   stars: [6, 8, 10],  type: "mc",           description: "Probeer de tafel van 4" },
  { id: 5,  chapter: 1, name: "Tafel van 5",  icon: "5️⃣", tables: [5],       count: 10,  timeLimit: 0,   stars: [6, 8, 10],  type: "mc",           description: "Tafel van 5 - denk aan de 0 en 5!" },

  // Hoofdstuk 2: Verder Vooruit - tafels 6-10, meerkeuze, geen tijdslimiet
  { id: 6,  chapter: 2, name: "Tafel van 6",  icon: "6️⃣", tables: [6],       count: 10,  timeLimit: 0,   stars: [6, 8, 10],  type: "mc",           description: "De tafel van 6 is een uitdaging!" },
  { id: 7,  chapter: 2, name: "Tafel van 7",  icon: "7️⃣", tables: [7],       count: 10,  timeLimit: 0,   stars: [6, 8, 10],  type: "mc",           description: "Bijna op de helft!" },
  { id: 8,  chapter: 2, name: "Tafel van 8",  icon: "8️⃣", tables: [8],       count: 10,  timeLimit: 0,   stars: [6, 8, 10],  type: "mc",           description: "Tafel van 8 - nog even doorzetten!" },
  { id: 9,  chapter: 2, name: "Tafel van 9",  icon: "9️⃣", tables: [9],       count: 10,  timeLimit: 0,   stars: [6, 8, 10],  type: "mc",           description: "Tafel van 9 - bijna klaar!" },
  { id: 10, chapter: 2, name: "Tafel van 10", icon: "🔟", tables: [10],      count: 10,  timeLimit: 0,   stars: [6, 8, 10],  type: "mc",           description: "De laatste losse tafel!" },

  // Hoofdstuk 3: Door Elkaar - gemixte paren, afwisselend mc/intypen
  { id: 11, chapter: 3, name: "Mix 1 & 2",   icon: "🔀", tables: [1, 2],    count: 20,  timeLimit: 300, stars: [12, 16, 20], type: "alternating",  description: "Tafel 1 en 2 door elkaar" },
  { id: 12, chapter: 3, name: "Mix 3 & 4",   icon: "🔀", tables: [3, 4],    count: 20,  timeLimit: 300, stars: [12, 16, 20], type: "alternating",  description: "Tafel 3 en 4 door elkaar" },
  { id: 13, chapter: 3, name: "Mix 5 & 6",   icon: "🔀", tables: [5, 6],    count: 20,  timeLimit: 300, stars: [12, 16, 20], type: "alternating",  description: "Tafel 5 en 6 door elkaar" },
  { id: 14, chapter: 3, name: "Mix 7 & 8",   icon: "🔀", tables: [7, 8],    count: 20,  timeLimit: 300, stars: [12, 16, 20], type: "alternating",  description: "Tafel 7 en 8 door elkaar" },
  { id: 15, chapter: 3, name: "Mix 9 & 10",  icon: "🔀", tables: [9, 10],   count: 20,  timeLimit: 300, stars: [12, 16, 20], type: "alternating",  description: "Tafel 9 en 10 door elkaar" },

  // Hoofdstuk 4: Op Snelheid - meer intypen, tijdsdruk
  { id: 16, chapter: 4, name: "Snelheid 1-5",  icon: "⚡", tables: [1,2,3,4,5],         count: 30,  timeLimit: 240, stars: [18, 24, 30], type: "input-heavy",  description: "Tafels 1 t/m 5 op snelheid!" },
  { id: 17, chapter: 4, name: "Snelheid 6-10", icon: "⚡", tables: [6,7,8,9,10],        count: 30,  timeLimit: 240, stars: [18, 24, 30], type: "input-heavy",  description: "Tafels 6 t/m 10 op snelheid!" },
  { id: 18, chapter: 4, name: "Grote Mix",     icon: "🌟", tables: [1,2,3,4,5,6,7,8,9,10], count: 50, timeLimit: 360, stars: [30, 40, 50], type: "input-heavy", description: "Alle tafels door elkaar!" },

  // Hoofdstuk 5: Klaar voor Diploma
  { id: 19, chapter: 5, name: "Generale Repetitie", icon: "📚", tables: [1,2,3,4,5,6,7,8,9,10], count: 100, timeLimit: 480, stars: [70, 85, 100], type: "input", description: "100 sommen in 8 minuten!" },

  // Hoofdstuk 6: Tafeldiploma - de echte test
  { id: 20, chapter: 6, name: "Tafeldiploma!", icon: "🎓", tables: [1,2,3,4,5,6,7,8,9,10], count: 100, timeLimit: 360, stars: [80, 90, 100], type: "input", description: "100 sommen in 6 minuten!", isDiploma: true },
];
