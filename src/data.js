export const SAVE_KEY = 'history-legends-save-v1';


export const WORLDS = [
  { id: 'ancient', name: 'Ancient World', place: 'Ancient Egypt', icon: '𓂀', unlocked: true },
  { id: 'medieval', name: 'Medieval World', place: 'The Old Kingdoms', icon: '🏰', unlocked: false },
  { id: 'exploration', name: 'Age of Exploration', place: 'Uncharted Seas', icon: '⛵', unlocked: false },
  { id: 'industrial', name: 'Industrial Age', place: 'The Iron Cities', icon: '⚙️', unlocked: false },
  { id: 'modern', name: 'Modern World', place: 'A New Century', icon: '🌆', unlocked: false },
];


export const CHARACTERS = [
  {
    id: 'imhotep', name: 'Imhotep', icon: '𓀻', title: 'The Master Builder', rarity: 'Epic',
    civilization: 'Ancient Egypt', period: 'Third Dynasty · c. 2650 BCE', role: 'Architect & Sage',
    stats: { hp: 310, atk: 52, def: 54, int: 94, spd: 61, support: 82 },
    passive: { name: 'Eternal Foundation', text: 'The party gains 12% maximum HP. Imhotep restores a little HP after each victory.' },
    skills: [
      { name: 'Measured Strike', text: 'Deal 125% ATK damage and reduce enemy DEF by 15%.', power: 1.25, stat: 'atk', cooldown: 0 },
      { name: 'Architect’s Ward', text: 'Raise the whole party’s DEF by 25% for two rounds.', power: 0, stat: 'support', cooldown: 3, target: 'allies', effect: 'defUp' },
    ],
    ultimate: { name: 'Step Pyramid', text: 'Stone and starlight converge: 240% INT damage to all enemies.', power: 2.4, stat: 'int', cooldown: 4, target: 'enemies' },
    bio: 'Chancellor, physician, and architect of Djoser’s Step Pyramid, Imhotep was later revered as a god of wisdom and medicine. His legacy turns the stones of Saqqara into a language of mathematics and devotion.',
    unlockText: 'Enter the Great Pyramid and read its first inscription.',
    unlock: s => !!s.flags['pyramid-entered'],
  },
  {
    id: 'cleopatra', name: 'Cleopatra VII', icon: '𓁐', title: 'Voice of the Two Lands', rarity: 'Legendary',
    civilization: 'Ptolemaic Egypt', period: '69–30 BCE', role: 'Diplomat & Strategist',
    stats: { hp: 330, atk: 59, def: 48, int: 98, spd: 77, support: 96 },
    passive: { name: 'Royal Diplomacy', text: 'Support actions are 25% stronger. Merchants offer Cleopatra a warmer welcome.' },
    skills: [
      { name: 'Silver Tongue', text: 'Deal 145% INT damage and delay the target’s next turn.', power: 1.45, stat: 'int', cooldown: 1 },
      { name: 'Queen’s Counsel', text: 'Restore HP to the whole party and raise ATK for two rounds.', power: 1.2, stat: 'support', cooldown: 3, target: 'allies', effect: 'healAtk' },
    ],
    ultimate: { name: 'Alexandrian Accord', text: 'Unite wisdom and command: heal all allies, then strike every enemy for 220% INT.', power: 2.2, stat: 'int', cooldown: 4, target: 'enemies', effect: 'healAll' },
    bio: 'The last active ruler of the Ptolemaic Kingdom, Cleopatra was a skilled linguist and shrewd diplomat. She navigated Roman power while presenting herself as the living embodiment of Isis.',
    unlockText: 'Gain a royal audience in the palace throne room.',
    unlock: s => !!s.flags['cleopatra-audience'],
  },
  {
    id: 'ramses', name: 'Ramses II', icon: '𓃭', title: 'The Great', rarity: 'Legendary',
    civilization: 'Ancient Egypt', period: 'Nineteenth Dynasty · 1279–1213 BCE', role: 'Warrior Pharaoh',
    stats: { hp: 430, atk: 96, def: 72, int: 57, spd: 64, support: 54 },
    passive: { name: 'Son of Ra', text: 'Gains +20% ATK while below half HP. Immune to fear.' },
    skills: [
      { name: 'Khopesh Crescent', text: 'A sweeping 155% ATK strike against one enemy.', power: 1.55, stat: 'atk', cooldown: 1 },
      { name: 'Pharaoh’s Charge', text: 'Deal 115% ATK damage to all enemies and bolster DEF.', power: 1.15, stat: 'atk', cooldown: 3, target: 'enemies', effect: 'selfDef' },
    ],
    ultimate: { name: 'Lion of the Battlefield', text: 'Summon the royal lion: 310% ATK damage to one foe.', power: 3.1, stat: 'atk', cooldown: 4 },
    bio: 'Known as Ramses the Great, he ruled for 66 years, commissioned monumental temples at Abu Simbel, and fought at Kadesh. His name became synonymous with the power of pharaonic Egypt.',
    unlockText: 'Defeat the guardian of the Temple of Karnak.',
    unlock: s => !!s.flags['guardian-defeated'],
  },
  {
    id: 'hatshepsut', name: 'Hatshepsut', icon: '𓁢', title: 'Foremost of Noble Ladies', rarity: 'Epic',
    civilization: 'Ancient Egypt', period: 'Eighteenth Dynasty · 1479–1458 BCE', role: 'Pharaoh & Explorer',
    stats: { hp: 355, atk: 63, def: 62, int: 88, spd: 70, support: 91 },
    passive: { name: 'Prosperous Reign', text: 'Gain 20% more coins from exploration and battles.' },
    skills: [
      { name: 'Obelisk Light', text: 'Deal 150% INT damage and expose the target’s weakness.', power: 1.5, stat: 'int', cooldown: 1 },
      { name: 'Expedition to Punt', text: 'Heal all allies and increase their SPD by 20%.', power: 1.15, stat: 'support', cooldown: 3, target: 'allies', effect: 'healSpd' },
    ],
    ultimate: { name: 'Deir el-Bahari', text: 'Terraced radiance restores the party and deals 200% INT to all foes.', power: 2, stat: 'int', cooldown: 4, target: 'enemies', effect: 'healAll' },
    bio: 'One of Egypt’s most successful pharaohs, Hatshepsut ruled as king and launched a celebrated trading expedition to Punt. Her mortuary temple at Deir el-Bahari remains an architectural masterpiece.',
    unlockText: 'Read both royal obelisks and make a discovery at Karnak.',
    unlock: s => (s.counters.obelisks || 0) >= 2 && !!s.flags['karnak-discovery'],
  },
  {
    id: 'tutankhamun', name: 'Tutankhamun', icon: '𓀾', title: 'Living Image of Amun', rarity: 'Rare',
    civilization: 'Ancient Egypt', period: 'Eighteenth Dynasty · 1332–1323 BCE', role: 'Young Pharaoh',
    stats: { hp: 295, atk: 68, def: 51, int: 74, spd: 88, support: 67 },
    passive: { name: 'Golden Inheritance', text: 'Treasure chests contain additional coins and occasionally extra supplies.' },
    skills: [
      { name: 'Golden Dagger', text: 'A swift 140% ATK strike; cooldown recovers quickly.', power: 1.4, stat: 'atk', cooldown: 1 },
      { name: 'Restoration Decree', text: 'Restore 150% Support HP to one ally and cleanse weakness.', power: 1.5, stat: 'support', cooldown: 2, target: 'ally', effect: 'heal' },
    ],
    ultimate: { name: 'Mask of Eternity', text: 'Blinding gold deals 250% ATK damage and shields the party.', power: 2.5, stat: 'atk', cooldown: 4, effect: 'shield' },
    bio: 'Tutankhamun became pharaoh as a child and restored the traditional cults after Akhenaten’s reforms. His nearly intact tomb, discovered in 1922, made him the world’s most famous pharaoh.',
    unlockText: 'Find the sealed royal chamber beneath the western ruins.',
    unlock: s => !!s.flags['hidden-chamber'],
  },
  {
    id: 'akhenaten', name: 'Akhenaten', icon: '𓇳', title: 'The Heretic Pharaoh', rarity: 'Rare',
    civilization: 'Ancient Egypt', period: 'Eighteenth Dynasty · 1353–1336 BCE', role: 'Mystic & Reformer',
    stats: { hp: 280, atk: 49, def: 43, int: 105, spd: 67, support: 72 },
    passive: { name: 'Light of the Aten', text: 'INT skills deal 15% more damage. Quiz rewards grant bonus XP.' },
    skills: [
      { name: 'Solar Ray', text: 'Concentrated sunlight deals 165% INT damage.', power: 1.65, stat: 'int', cooldown: 1 },
      { name: 'Hymn to the Aten', text: 'Heal all allies for 90% Support and raise INT.', power: .9, stat: 'support', cooldown: 3, target: 'allies', effect: 'healInt' },
    ],
    ultimate: { name: 'Amarna Sunrise', text: 'A radiant storm inflicts 260% INT damage on every enemy.', power: 2.6, stat: 'int', cooldown: 4, target: 'enemies' },
    bio: 'Akhenaten transformed Egyptian religion by elevating the Aten, the sun disc. He founded the city of Akhetaten and presided over a striking new artistic style before his reforms were reversed.',
    unlockText: 'Restore the broken timeline in the House of Knowledge.',
    unlock: s => !!s.flags['timeline-complete'],
  },
  {
    id: 'ahmose', name: 'Ahmose I', icon: '🏹', title: 'Liberator of Egypt', rarity: 'Uncommon',
    civilization: 'Ancient Egypt', period: 'Eighteenth Dynasty · c. 1550–1525 BCE', role: 'Commander & Archer',
    stats: { hp: 340, atk: 81, def: 58, int: 48, spd: 82, support: 50 },
    passive: { name: 'First to Strike', text: 'Ahmose begins each battle with +30% SPD and acts early in turn order.' },
    skills: [
      { name: 'Reed-Shaft Volley', text: 'Two arrows deal a total of 150% ATK damage.', power: 1.5, stat: 'atk', cooldown: 1 },
      { name: 'Liberation Rally', text: 'Raise party ATK and SPD by 15% for two rounds.', power: 0, stat: 'support', cooldown: 3, target: 'allies', effect: 'rally' },
    ],
    ultimate: { name: 'Expulsion of the Hyksos', text: 'A relentless assault deals 280% ATK damage to one target.', power: 2.8, stat: 'atk', cooldown: 4 },
    bio: 'Ahmose I completed the expulsion of the Hyksos, reunified Egypt, and founded the Eighteenth Dynasty. His campaigns opened a new era of Egyptian power and monumental building.',
    unlockText: 'Complete a voyage aboard an ancient Nile boat.',
    unlock: s => !!s.flags['nile-voyage'],
  },
  {
    id: 'nefertiti', name: 'Nefertiti', icon: '𓃘', title: 'The Beautiful One Has Come', rarity: 'Epic',
    civilization: 'Ancient Egypt', period: 'Eighteenth Dynasty · c. 1370–1330 BCE', role: 'Royal Enchanter',
    stats: { hp: 305, atk: 57, def: 46, int: 101, spd: 79, support: 78 },
    passive: { name: 'Grace of Amarna', text: 'The first damaging skill each round deals 20% additional damage.' },
    skills: [
      { name: 'Lapis Beam', text: 'Deal 160% INT damage and lower enemy ATK.', power: 1.6, stat: 'int', cooldown: 1, effect: 'weaken' },
      { name: 'Royal Radiance', text: 'Shield an ally and restore 120% Support HP.', power: 1.2, stat: 'support', cooldown: 2, target: 'ally', effect: 'shieldHeal' },
    ],
    ultimate: { name: 'Crown of the Great Wife', text: 'Deal 245% INT damage to all enemies and weaken their attacks.', power: 2.45, stat: 'int', cooldown: 4, target: 'enemies', effect: 'massWeaken' },
    bio: 'Nefertiti was Great Royal Wife of Akhenaten and played an unusually prominent role in Aten worship. Her painted bust from Amarna has become an enduring icon of ancient art.',
    unlockText: 'Follow the marketplace rumor to the veiled statue in the palace.',
    unlock: s => !!s.flags['nefertiti-restored'],
  },
];


export const QUESTS = [
  { id: 'inscriptions', icon: '𓏟', title: 'Words Before Time', text: 'Discover three ancient inscriptions across Egypt.', type: 'inscription', target: 3, xp: 120, coins: 90 },
  { id: 'hidden-chamber', icon: '𓉐', title: 'The Sealed Memory', text: 'Find the hidden royal chamber beneath the western ruins.', type: 'hidden-chamber', target: 1, xp: 220, coins: 180 },
  { id: 'scholar', icon: '📜', title: 'Keeper of Questions', text: 'Answer five Ancient Egypt questions correctly.', type: 'quiz', target: 5, xp: 160, coins: 110 },
  { id: 'artifact', icon: '🏺', title: 'The Lost Artifact', text: 'Recover the stolen canopic jar from the hidden chamber.', type: 'artifact', target: 1, xp: 200, coins: 160 },
  { id: 'guardian', icon: '🛡️', title: 'Trial of the Temple', text: 'Defeat the guardian in the Temple of Karnak.', type: 'guardian', target: 1, xp: 280, coins: 240 },
  { id: 'nile', icon: '⛵', title: 'Gift of the Nile', text: 'Visit both ancient boats and complete a river voyage.', type: 'boat', target: 1, xp: 100, coins: 70 },
];


export const ITEMS = {
  'healing-draught': { name: 'Healing Draught', icon: '🧪', text: 'Restore 180 HP to one ally.', price: 60, kind: 'heal', amount: 180 },
  'dates': { name: 'Honey Dates', icon: '🌴', text: 'Restore 90 HP and 1 skill cooldown to one ally.', price: 35, kind: 'heal', amount: 90 },
  'natron': { name: 'Natron Salts', icon: '🧂', text: 'Cleanse weakness and restore 70 HP.', price: 45, kind: 'cleanse', amount: 70 },
  'scarab': { name: 'Recovered Canopic Jar', icon: '🏺', text: 'The stolen falcon-lidded jar, bearing the crocodile seal of Cyrene.', price: 0, kind: 'quest' },
  'papyrus': { name: 'Royal Papyrus', icon: '📜', text: 'A diplomatic gift bearing the seal of Alexandria.', price: 0, kind: 'quest' },
};


export const QUIZZES = [
  { q: 'Which river made the agricultural wealth of Ancient Egypt possible?', options: ['The Tigris', 'The Nile', 'The Euphrates', 'The Jordan'], answer: 1, fact: 'The Nile’s annual inundation deposited fertile silt along its banks, supporting Egyptian agriculture.' },
  { q: 'Who is traditionally credited as architect of Djoser’s Step Pyramid?', options: ['Imhotep', 'Horemheb', 'Senmut', 'Ramesses'], answer: 0, fact: 'Imhotep served Pharaoh Djoser and designed the Step Pyramid at Saqqara around 2650 BCE.' },
  { q: 'What writing system used pictorial signs on Egyptian monuments?', options: ['Cuneiform', 'Linear B', 'Hieroglyphs', 'Sanskrit'], answer: 2, fact: 'Hieroglyphs combined logographic, syllabic, and alphabetic elements and were used for sacred and formal texts.' },
  { q: 'Which queen ruled as pharaoh and sent an expedition to Punt?', options: ['Nefertiti', 'Cleopatra VII', 'Hatshepsut', 'Nefertari'], answer: 2, fact: 'Hatshepsut’s expedition to Punt is famously recorded at her temple at Deir el-Bahari.' },
  { q: 'Which pharaoh’s nearly intact tomb was discovered by Howard Carter in 1922?', options: ['Akhenaten', 'Tutankhamun', 'Ahmose I', 'Khufu'], answer: 1, fact: 'Howard Carter’s team uncovered Tutankhamun’s tomb in the Valley of the Kings in November 1922.' },
  { q: 'What was the ancient Egyptian concept of truth, balance, and cosmic order?', options: ['Duat', 'Ma’at', 'Ka', 'Ba'], answer: 1, fact: 'Ma’at represented truth, justice, and cosmic harmony. Pharaohs were expected to uphold it.' },
  { q: 'Which sun disc did Akhenaten elevate in his religious reforms?', options: ['The Aten', 'The Duat', 'The Sistrum', 'The Benben'], answer: 0, fact: 'Akhenaten centered worship on the Aten, represented by the sun disc with rays ending in hands.' },
  { q: 'What was the primary purpose of a cartouche?', options: ['Map a trade route', 'Enclose a royal name', 'Measure grain', 'Predict eclipses'], answer: 1, fact: 'A cartouche is an oval loop enclosing hieroglyphs that represent a royal name.' },
];


export const ENEMIES = {
  guardian: {
    name: 'Karnak Temple Guardian', icon: '🗿', level: 4, hp: 620, atk: 66, def: 42, int: 58, spd: 48, support: 30,
    skills: ['Stone Fist', 'Sandstorm'], boss: true,
  },
  sobek: {
    name: 'Sobek, River Colossus', icon: '🐊', level: 6, hp: 980, atk: 84, def: 58, int: 74, spd: 57, support: 40,
    skills: ['Tidal Jaws', 'Nile’s Fury'], boss: true,
  },
  scarab: { name: 'Gilded Scarab', icon: '🪲', level: 2, hp: 170, atk: 38, def: 18, int: 28, spd: 69, support: 10, skills: ['Mandible'] },
  spirit: { name: 'Restless Shabti', icon: '𓀾', level: 2, hp: 210, atk: 42, def: 24, int: 35, spd: 43, support: 20, skills: ['Ancient Curse'] },
  serpent: { name: 'Apep’s Spawn', icon: '🐍', level: 3, hp: 250, atk: 54, def: 23, int: 51, spd: 62, support: 15, skills: ['Venom Coil'] },
};


export const ENCOUNTERS = {
  guardian: { enemies: ['guardian'], xp: 300, coins: 250, title: 'Guardian Challenge' },
  sobek: { enemies: ['sobek', 'serpent'], xp: 520, coins: 420, title: 'Boss Gate: River Colossus' },
  tomb: { enemies: ['spirit', 'scarab'], xp: 130, coins: 100, title: 'Tomb Ambush' },
  pyramid: { enemies: ['scarab', 'spirit'], xp: 110, coins: 80, title: 'Chamber Sentinels' },
};


export const BUILDING_INFO = {
  pyramid: { name: 'Great Pyramid of Giza', icon: '🔺', subtitle: 'A mountain of limestone, memory, and hidden geometry.' },
  karnak: { name: 'Temple of Karnak', icon: '🏛️', subtitle: 'Walk the hypostyle hall and brave its ancient guardian.' },
  palace: { name: 'Royal Palace', icon: '👑', subtitle: 'Seek audience with Cleopatra VII and her court.' },
  knowledge: { name: 'House of Knowledge', icon: '📜', subtitle: 'Test your wisdom and restore the river of time.' },
  market: { name: 'Riverside Marketplace', icon: '🏺', subtitle: 'Trade supplies, hear rumors, and follow quest clues.' },
  tomb: { name: 'Hidden Royal Tomb', icon: '𓉐', subtitle: 'A sealed sanctuary beneath the western ruins.' },
};


export const DEFAULT_SAVE = {
  version: 1,
  player: { name: 'Young Explorer', level: 1, xp: 0, coins: 120 },
  recruited: [],
  party: [],
  inventory: { 'healing-draught': 2, dates: 1, natron: 0, scarab: 0, papyrus: 0 },
  completedQuests: [],
  questProgress: {},
  counters: { inscriptions: 0, obelisks: 0, quiz: 0, boats: 0 },
  flags: {},
  openedChests: [],
  discovered: [],
  quizCorrect: 0,
  quizAsked: [],
  settings: { music: true, sound: true, reducedMotion: false },
  playTime: 0,
  lastSaved: null,
};


export function freshSave() {
  return JSON.parse(JSON.stringify(DEFAULT_SAVE));
}


export function xpForLevel(level) { return 160 + (level - 1) * 110; }