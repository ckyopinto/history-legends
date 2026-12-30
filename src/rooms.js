// Each interior is a real walkable scene. Coordinates are in the 1200×800 room space.
export const ROOMS = {
  pyramid: {
    entrance: {
      name: 'Descending Passage', hint: 'Air from the age of Khufu. Follow the passage or inspect its walls.', spawn: { x: 600, y: 625 },
      exits: [
        { room: 'queen', label: 'QUEEN’S CHAMBER', name: 'Queen’s Chamber Passage', x: 205, y: 365, description: 'A level passage leading to a corbelled, unfinished chamber.' },
        { room: 'grand', label: 'GRAND GALLERY', name: 'Grand Gallery Ascent', x: 995, y: 330, description: 'A steep, corbelled corridor rising into the heart of the pyramid.' },
      ],
      objects: [
        { id: 'pyr-imhotep-mark', kind: 'inscription', inscriptionId: 'imhotep-mark', name: 'Mason’s Mark', icon: '𓏟', x: 340, y: 285, action: 'Read Mark', description: 'A small sign left by the builders: a step, a star, and a reed.' },
        { id: 'pyr-guide', kind: 'npc', npcId: 'pyramid-guide', name: 'Sennefer the Guide', icon: '𓀀', x: 845, y: 500, action: 'Ask about Imhotep', description: 'A guide who has spent years studying the pyramid’s hidden geometry.' },
      ],
    },
    grand: {
      name: 'Grand Gallery', hint: 'Seven corbelled courses rise above you. A star shaft glimmers ahead.', spawn: { x: 600, y: 625 },
      exits: [
        { room: 'entrance', label: 'DESCENDING PASSAGE', x: 175, y: 390 },
        { room: 'king', label: 'KING’S CHAMBER', name: 'King’s Chamber', x: 1020, y: 270, description: 'A narrow passage leads toward the red granite chamber.' },
      ],
      objects: [
        { id: 'pyr-star-shaft', kind: 'inscription', inscriptionId: 'star-shaft', name: 'Star Shaft', icon: '✦', x: 570, y: 260, action: 'Study Alignment', description: 'A narrow shaft aligned with the ancient northern sky.' },
        { id: 'pyr-gallery-chest', kind: 'chest', chestId: 'grand-gallery', name: 'Explorers’ Cache', icon: '🧰', x: 850, y: 520, action: 'Open Cache' },
      ],
    },
    queen: {
      name: 'Queen’s Chamber', hint: 'A niche in the eastern wall conceals a puzzle of sun and stars.', spawn: { x: 600, y: 625 },
      exits: [
        { room: 'entrance', label: 'DESCENDING PASSAGE', x: 180, y: 400 },
      ],
      objects: [
        { id: 'pyr-star-puzzle', kind: 'puzzle', puzzleId: 'pyramid-stars', name: 'Niche of Stars', icon: '𓇳', x: 865, y: 285, action: 'Solve Puzzle', description: 'Four rotating symbols surround a hollow sun disc.' },
        { id: 'pyr-queen-inscription', kind: 'inscription', inscriptionId: 'queen-wall', name: 'Unfinished Inscription', icon: '𓏟', x: 370, y: 280, action: 'Decipher', description: 'A builder’s prayer hidden behind the eastern niche.' },
      ],
    },
    king: {
      name: 'King’s Chamber', hint: 'Red granite resonates softly. The empty sarcophagus is not the only secret here.', spawn: { x: 600, y: 625 },
      exits: [
        { room: 'grand', label: 'GRAND GALLERY', x: 180, y: 370 },
        { room: 'hidden', label: 'SEALED SHAFT', name: 'Sealed Star Shaft', x: 1010, y: 325, description: 'The puzzle has released a counterweight. A narrow doorway stands open.', requires: 'pyramid-puzzle', lockedText: 'A stone counterweight seals this shaft. A mechanism in the Queen’s Chamber may move it.' },
      ],
      objects: [
        { id: 'pyr-sarcophagus', kind: 'inscription', inscriptionId: 'sarcophagus', name: 'Granite Sarcophagus', icon: '𓂀', x: 600, y: 300, action: 'Inspect Sarcophagus', description: 'A lidless red granite sarcophagus, precisely cut and strangely resonant.' },
        { id: 'pyr-sentinels', kind: 'battle', encounterId: 'pyramid', name: 'Awakened Shabti', icon: '𓀾', x: 855, y: 500, action: 'Face the Sentinels', description: 'Two small funerary figures stir as you cross the chamber.' },
      ],
    },
    hidden: {
      name: 'Chamber of the First Architect', hint: 'A sanctuary untouched by tomb robbers. Imhotep’s memory lives in its proportions.', spawn: { x: 600, y: 625 },
      exits: [{ room: 'king', label: 'KING’S CHAMBER', x: 165, y: 400 }],
      objects: [
        { id: 'pyr-imhotep-relief', kind: 'inscription', inscriptionId: 'imhotep-relief', name: 'Relief of Imhotep', icon: '𓀻', x: 590, y: 265, action: 'Read the Relief', description: 'A rare relief of the deified architect measuring the heavens.' },
        { id: 'pyr-hidden-chest', kind: 'chest', chestId: 'architect-chamber', name: 'Architect’s Coffer', icon: '🧰', x: 870, y: 510, action: 'Open Coffer' },
      ],
    },
  },
  karnak: {
    hypostyle: {
      name: 'Hypostyle Hall', hint: 'A forest of sandstone columns. Every surface preserves a discovery.', spawn: { x: 600, y: 630 },
      exits: [
        { room: 'sanctuary', label: 'INNER SANCTUARY', x: 1000, y: 340 },
        { room: 'lake', label: 'SACRED LAKE', x: 180, y: 340 },
      ],
      objects: [
        { id: 'karnak-king-list', kind: 'discovery', discoveryId: 'king-list', name: 'Royal Ancestor List', icon: '𓉔', x: 360, y: 300, action: 'Study Discovery', description: 'Rows of cartouches preserve the names of earlier kings.' },
        { id: 'karnak-inscription', kind: 'inscription', inscriptionId: 'karnak-columns', name: 'Column Inscription', icon: '𓏟', x: 770, y: 300, action: 'Read Inscription' },
        { id: 'karnak-priest', kind: 'npc', npcId: 'karnak-priest', name: 'Priestess Mutemwia', icon: '𓁐', x: 870, y: 540, action: 'Speak' },
      ],
    },
    sanctuary: {
      name: 'Sanctuary of the Guardian', hint: 'The air is heavy with incense. The granite guardian watches the inner door.', spawn: { x: 600, y: 630 },
      exits: [{ room: 'hypostyle', label: 'HYPOSTYLE HALL', x: 160, y: 410 }],
      objects: [
        { id: 'karnak-guardian', kind: 'guardian', encounterId: 'guardian', name: 'Temple Guardian', icon: '🗿', x: 610, y: 300, action: 'Begin Guardian Challenge', description: 'An animated granite colossus bound to protect the sanctuary.' },
        { id: 'karnak-naos', kind: 'discovery', discoveryId: 'sacred-barque', name: 'Sacred Barque Shrine', icon: '⛵', x: 900, y: 480, action: 'Examine Shrine', description: 'A gilded shrine once carried the god’s image during festivals.' },
      ],
    },
    lake: {
      name: 'Sacred Lake Terrace', hint: 'Restore the offering circuit to reveal what lies beneath the water.', spawn: { x: 600, y: 630 },
      exits: [{ room: 'hypostyle', label: 'HYPOSTYLE HALL', x: 165, y: 410 }],
      objects: [
        { id: 'karnak-offering-puzzle', kind: 'puzzle', puzzleId: 'karnak-offerings', name: 'Offering Basins', icon: '𓋹', x: 560, y: 310, action: 'Arrange Offerings', description: 'Four basins are marked water, grain, lotus, and light.' },
        { id: 'karnak-scarab-discovery', kind: 'discovery', discoveryId: 'scarab-cache', name: 'Submerged Cache', icon: '𓆣', x: 890, y: 470, action: 'Search Cache', requires: 'karnak-offering-puzzle', description: 'A glint beneath the sacred water reveals a forgotten votive deposit.' },
      ],
    },
  },
  palace: {
    court: {
      name: 'Hall of the Royal Court', hint: 'Diplomats, petitioners, and scribes gather beneath painted columns.', spawn: { x: 600, y: 630 },
      exits: [
        { room: 'throne', label: 'THRONE ROOM', x: 1010, y: 320 },
        { room: 'garden', label: 'ROYAL GARDEN', x: 180, y: 330 },
        { room: 'archive', label: 'DIPLOMATIC ARCHIVE', x: 600, y: 220 },
      ],
      objects: [
        { id: 'palace-vizier', kind: 'npc', npcId: 'vizier', name: 'Vizier Sosibios', icon: '𓀀', x: 340, y: 470, action: 'Request Protocol' },
        { id: 'palace-envoy', kind: 'npc', npcId: 'envoy', name: 'Envoy of Cyrene', icon: '🏺', x: 840, y: 470, action: 'Discuss the Mission' },
      ],
    },
    throne: {
      name: 'Throne of Cleopatra VII', hint: 'The queen receives visitors beneath the wings of Isis.', spawn: { x: 600, y: 630 },
      exits: [{ room: 'court', label: 'ROYAL COURT', x: 160, y: 420 }],
      objects: [
        { id: 'cleopatra', kind: 'npc', npcId: 'cleopatra', name: 'Cleopatra VII', icon: '𓁐', x: 600, y: 320, action: 'Speak with Cleopatra' },
        { id: 'palace-tutor', kind: 'npc', npcId: 'tutor', name: 'Didymus the Tutor', icon: '📜', x: 870, y: 510, action: 'Ask about the Queen' },
      ],
    },
    garden: {
      name: 'Garden of Isis', hint: 'Lotus pools cool the air. A veiled statue stands among the tamarisk trees.', spawn: { x: 600, y: 630 },
      exits: [{ room: 'court', label: 'ROYAL COURT', x: 165, y: 420 }],
      objects: [
        { id: 'veiled-statue', kind: 'statue', statueId: 'nefertiti-palace', name: 'Veiled Royal Statue', icon: '𓃘', x: 760, y: 310, action: 'Lift the Veil', description: 'A statue with a distinctive blue crown and a cartouche on its base.' },
        { id: 'garden-inscription', kind: 'inscription', inscriptionId: 'garden-hymn', name: 'Hymn of the Garden', icon: '𓏟', x: 370, y: 330, action: 'Read Hymn' },
      ],
    },
    archive: {
      name: 'Diplomatic Archive', hint: 'A mission requires a sealed letter, a trustworthy envoy, and a gift.', spawn: { x: 600, y: 630 },
      exits: [{ room: 'court', label: 'ROYAL COURT', x: 180, y: 420 }],
      objects: [
        { id: 'archive-scribe', kind: 'npc', npcId: 'archive-scribe', name: 'Archive Scribe', icon: '📜', x: 540, y: 330, action: 'Request Papyrus' },
        { id: 'archive-tablet', kind: 'inscription', inscriptionId: 'treaty-tablet', name: 'Treaty Tablet', icon: '𓏟', x: 870, y: 450, action: 'Read Treaty' },
      ],
    },
  },
  knowledge: {
    hall: {
      name: 'Hall of Scrolls', hint: 'Scholars preserve knowledge from across the ancient world.', spawn: { x: 600, y: 630 },
      exits: [
        { room: 'quiz', label: 'HALL OF QUESTIONS', x: 180, y: 350 },
        { room: 'timeline', label: 'TIMELINE CHAMBER', x: 1010, y: 350 },
      ],
      objects: [
        { id: 'scholar-npc', kind: 'npc', npcId: 'scholar', name: 'Scholar Khaemwaset', icon: '𓀀', x: 560, y: 420, action: 'Ask about the Library' },
        { id: 'knowledge-discovery', kind: 'discovery', discoveryId: 'house-life', name: 'Medical Papyrus', icon: '📜', x: 850, y: 300, action: 'Read Papyrus', description: 'A practical medical text describing examination, diagnosis, and treatment.' },
      ],
    },
    quiz: {
      name: 'Hall of Questions', hint: 'Five correct answers complete the scholar’s trial. Wrong answers may be retried.', spawn: { x: 600, y: 630 },
      exits: [{ room: 'hall', label: 'HALL OF SCROLLS', x: 160, y: 400 }],
      objects: [
        { id: 'quiz-master', kind: 'quiz', name: 'The Scholar’s Trial', icon: '𓂀', x: 570, y: 320, action: 'Begin Quiz', description: 'A sequence of questions on Egyptian history, belief, and discovery.' },
        { id: 'quiz-inscription', kind: 'inscription', inscriptionId: 'scribe-palette', name: 'Scribe’s Palette', icon: '𓏟', x: 880, y: 460, action: 'Read Maxim' },
      ],
    },
    timeline: {
      name: 'Chamber of the River of Time', hint: 'Place four eras in order from earliest to latest to restore the timeline.', spawn: { x: 600, y: 630 },
      exits: [{ room: 'hall', label: 'HALL OF SCROLLS', x: 160, y: 400 }],
      objects: [
        { id: 'timeline-puzzle', kind: 'timeline', name: 'Fractured Timeline', icon: '𓇳', x: 600, y: 360, action: 'Restore Timeline', description: 'Four glowing fragments: Old Kingdom, Middle Kingdom, New Kingdom, Ptolemaic Period.' },
        { id: 'akhenaten-relief', kind: 'discovery', discoveryId: 'amarna-relief', name: 'Amarna Relief', icon: '𓇳', x: 920, y: 300, action: 'Study Relief', description: 'A royal family basks in the rays of the Aten.' },
      ],
    },
  },
  market: {
    bazaar: {
      name: 'The Covered Bazaar', hint: 'Merchants sell provisions and rumors in equal measure.', spawn: { x: 600, y: 630 },
      exits: [
        { room: 'docks', label: 'RIVER DOCKS', x: 1020, y: 360 },
      ],
      objects: [
        { id: 'merchant', kind: 'npc', npcId: 'merchant', name: 'Merchant Nebseny', icon: '🏺', x: 340, y: 350, action: 'Browse Wares' },
        { id: 'rumor-npc', kind: 'npc', npcId: 'rumor', name: 'Nenet the Storyteller', icon: '𓁐', x: 790, y: 420, action: 'Hear a Rumor' },
        { id: 'market-clue', kind: 'tablet', inscriptionId: 'market-manifest', name: 'Shipping Manifest', icon: '📜', x: 920, y: 540, action: 'Read Manifest' },
      ],
    },
    docks: {
      name: 'Merchant Docks', hint: 'Cedar, papyrus, and turquoise arrive on the river breeze.', spawn: { x: 600, y: 630 },
      exits: [{ room: 'bazaar', label: 'COVERED BAZAAR', x: 165, y: 400 }],
      objects: [
        { id: 'dock-captain', kind: 'npc', npcId: 'dock-captain', name: 'Captain Ipu', icon: '⛵', x: 540, y: 340, action: 'Ask about the Nile' },
        { id: 'dock-chest', kind: 'chest', chestId: 'market-docks', name: 'Unclaimed Cargo', icon: '🧰', x: 850, y: 480, action: 'Inspect Cargo' },
        { id: 'dock-inscription', kind: 'inscription', inscriptionId: 'nile-hymn', name: 'Hymn to Hapi', icon: '𓏟', x: 340, y: 300, action: 'Read Hymn' },
      ],
    },
  },
  tomb: {
    burial: {
      name: 'The Sealed Burial Hall', hint: 'Golden dust hangs in the lamplight. You have found the royal chamber.', spawn: { x: 600, y: 625 },
      exits: [
        { room: 'treasury', label: 'TREASURY', x: 1000, y: 350, requires: 'tomb-guardians', lockedText: 'Shabti sentinels block the treasury door.' },
      ],
      objects: [
        { id: 'tomb-guardians', kind: 'battle', encounterId: 'tomb', name: 'Tomb Sentinels', icon: '𓀾', x: 440, y: 380, action: 'Defeat the Sentinels' },
        { id: 'lost-artifact', kind: 'artifact', artifactId: 'canopic-jar', name: 'Lost Canopic Jar', icon: '🏺', x: 750, y: 300, action: 'Recover Artifact', description: 'The stolen jar described in the market manifest.' },
        { id: 'tomb-inscription', kind: 'inscription', inscriptionId: 'royal-cartouche', name: 'Royal Cartouche', icon: '𓏟', x: 620, y: 230, action: 'Read Cartouche' },
      ],
    },
    treasury: {
      name: 'Treasury of the Western King', hint: 'A second chamber glitters with gilded furniture and ceremonial vessels.', spawn: { x: 600, y: 630 },
      exits: [{ room: 'burial', label: 'BURIAL HALL', x: 160, y: 420 }],
      objects: [
        { id: 'tomb-royal-chest', kind: 'chest', chestId: 'royal-treasury', name: 'Royal Treasury', icon: '🧰', x: 630, y: 330, action: 'Open Treasury' },
        { id: 'tut-canopic', kind: 'discovery', discoveryId: 'golden-mask', name: 'Golden Funerary Mask', icon: '𓀾', x: 900, y: 340, action: 'Study Masterwork', description: 'A masterpiece in gold, lapis, and colored glass.' },
        { id: 'tomb-wisdom', kind: 'inscription', inscriptionId: 'tomb-wisdom', name: 'Book of the Dead', icon: '𓏟', x: 340, y: 440, action: 'Read Passage' },
      ],
    },
  },
};


export function getRoom(building, roomId = 'entrance') {
  const aliases = { pyramid: 'entrance', karnak: 'hypostyle', palace: 'court', knowledge: 'hall', market: 'bazaar', tomb: 'burial' };
  return ROOMS[building]?.[roomId] || ROOMS[building]?.[aliases[building]] || null;
}


export function firstRoom(building) {
  return { pyramid: 'entrance', karnak: 'hypostyle', palace: 'court', knowledge: 'hall', market: 'bazaar', tomb: 'burial' }[building] || 'entrance';
}