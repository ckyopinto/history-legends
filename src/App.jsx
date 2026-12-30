import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createGame } from './games/GameScenes.js';
import { BUILDING_INFO, CHARACTERS, ENCOUNTERS, ENEMIES, ITEMS, QUESTS, QUIZZES, SAVE_KEY, WORLDS, freshSave, xpForLevel } from './data.js';
import { firstRoom, getRoom } from './rooms.js';


const byId = id => CHARACTERS.find(c => c.id === id);
const clone = value => JSON.parse(JSON.stringify(value));
const initialSave = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (stored?.version === 1) {
      const base = freshSave();
      return {
        ...base, ...stored,
        player: { ...base.player, ...stored.player },
        counters: { ...base.counters, ...stored.counters },
        inventory: { ...base.inventory, ...stored.inventory },
        settings: { ...base.settings, ...stored.settings },
      };
    }
  } catch (_) { /* start fresh if a save cannot be parsed */ }
  return freshSave();
};


function Portrait({ character, className = '' }) {
  return <div className={className}>{character?.icon || '𓀀'}</div>;
}


function ToastStack({ toasts }) {
  return <div className="toast-stack">{toasts.map(t => <div key={t.id} className={`toast ${t.kind || ''}`}><strong>{t.title}</strong>{t.text}</div>)}</div>;
}


function Dialog({ dialog, onClose }) {
  const [index, setIndex] = useState(0);
  if (!dialog) return null;
  const lines = dialog.lines || [dialog.text];
  const last = index >= lines.length - 1;
  return <div className="dialog-wrap">
    <div className="dialog-box" role="dialog" aria-label={`Conversation with ${dialog.speaker}`}>
      <div className="portrait">{dialog.icon || '𓀀'}</div>
      <div>
        <div className="dialog-speaker">{dialog.speaker}</div>
        <div className="dialog-text">{lines[index]}</div>
        <div className="dialog-options">
          {last && dialog.options?.map(option => <button key={option.label} className="secondary-btn" onClick={() => {
            if (option.keepOpen) { option.action(); return; }
            onClose();
            // Run after the dialogue closes so follow-up dialogue or panels remain open.
            setTimeout(option.action, 0);
          }}>{option.label}</button>)}
          {!last && <button className="primary-btn dialog-next" onClick={() => setIndex(i => i + 1)}>Continue ›</button>}
          {last && !dialog.options && <button className="primary-btn dialog-next" onClick={onClose}>Farewell</button>}
          {last && dialog.options && <button className="ghost-btn" onClick={onClose}>Leave</button>}
        </div>
      </div>
    </div>
  </div>;
}


function InteractionCard({ selected, onClose, onAction }) {
  if (!selected) return null;
  return <div className="interaction-card">
    <div className="interaction-head">
      <div className="interaction-icon">{selected.icon || '◆'}</div>
      <div><h3>{selected.name}</h3><p>{selected.description || 'An intriguing part of the ancient world.'}</p></div>
    </div>
    <div className="interaction-actions">
      <button className="primary-btn" onClick={() => onAction(selected)}>{selected.action || 'Interact'}</button>
      <button className="secondary-btn" onClick={onClose} aria-label="Close interaction">Close</button>
    </div>
  </div>;
}


function TouchControls({ joystickRef, onAction, selected }) {
  const baseRef = useRef(null);
  const knobRef = useRef(null);
  const pointerRef = useRef(null);
  const move = useCallback(e => {
    if (pointerRef.current !== e.pointerId || !baseRef.current) return;
    const rect = baseRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const max = rect.width * .31;
    let dx = e.clientX - cx;
    let dy = e.clientY - cy;
    const len = Math.hypot(dx, dy);
    if (len > max) { dx = dx / len * max; dy = dy / len * max; }
    joystickRef.current = { x: dx / max, y: dy / max };
    if (knobRef.current) knobRef.current.style.transform = `translate(${dx}px, ${dy}px)`;
  }, [joystickRef]);
  const end = useCallback(e => {
    if (pointerRef.current !== e.pointerId) return;
    pointerRef.current = null;
    joystickRef.current = { x: 0, y: 0 };
    if (knobRef.current) knobRef.current.style.transform = 'translate(0, 0)';
  }, [joystickRef]);
  return <div className="touch-controls">
    <div ref={baseRef} className="joystick-base" role="application" aria-label="Movement joystick"
      onPointerDown={e => { pointerRef.current = e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); move(e); }}
      onPointerMove={move} onPointerUp={end} onPointerCancel={end}>
      <div ref={knobRef} className="joystick-knob" />
    </div>
    <button className="touch-action" onPointerDown={e => { e.preventDefault(); onAction(); }}>{selected ? 'USE' : 'ACTION'}</button>
  </div>;
}


function QuestPanel({ save, onClose }) {
  const active = QUESTS.filter(q => !save.completedQuests.includes(q.id));
  const done = QUESTS.filter(q => save.completedQuests.includes(q.id));
  return <Panel title="Expedition Journal" subtitle="Quests update automatically as you explore." onClose={onClose}>
    {QUESTS.map(q => {
      const complete = save.completedQuests.includes(q.id);
      const progress = Math.min(q.target, save.questProgress[q.id] || 0);
      return <div className="quest-card" key={q.id}>
        <div className="quest-symbol">{q.icon}</div>
        <div><h3>{q.title}</h3><p>{q.text}</p><div className="quest-progress"><span style={{ width: `${progress / q.target * 100}%` }} /></div></div>
        <div className={`quest-status ${complete ? 'complete' : ''}`}>{complete ? 'Complete' : `${progress} / ${q.target}`}<span className="reward">+{q.xp} XP · {q.coins} coins</span></div>
      </div>;
    })}
    <div className="map-legend"><span>{active.length} active</span><span>{done.length} completed</span></div>
  </Panel>;
}


function Panel({ title, subtitle, onClose, children, className = '' }) {
  return <div className="panel-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose?.(); }}>
    <section className={`panel ${className}`} role="dialog" aria-label={title}>
      <header className="panel-header"><div>{subtitle && <div className="eyebrow">{subtitle}</div>}<h2>{title}</h2></div>{onClose && <button className="close-btn" onClick={onClose} aria-label="Close">×</button>}</header>
      <div className="panel-body">{children}</div>
    </section>
  </div>;
}


function CharacterPanel({ save, onClose, onParty, onInspect }) {
  const [tab, setTab] = useState('collection');
  const chars = tab === 'collection' ? CHARACTERS : CHARACTERS.filter(c => save.recruited.includes(c.id));
  return <div className="panel-backdrop"><section className="panel" role="dialog" aria-label="Character collection">
    <header className="panel-header"><div><div className="eyebrow">Heroes across history</div><h2>Legendary Collection</h2><p>{save.recruited.length} of {CHARACTERS.length} recruited · Party {save.party.length}/5</p></div><button className="close-btn" onClick={onClose}>×</button></header>
    <div className="tabs"><button className={`tab ${tab === 'collection' ? 'active' : ''}`} onClick={() => setTab('collection')}>All Legends</button><button className={`tab ${tab === 'party' ? 'active' : ''}`} onClick={() => setTab('party')}>My Party</button></div>
    <div className="panel-body"><div className="character-grid">
      {chars.map(c => {
        const unlocked = save.recruited.includes(c.id);
        const inParty = save.party.includes(c.id);
        return <button key={c.id} className={`character-card ${c.rarity.toLowerCase()} ${unlocked ? '' : 'locked'}`} onClick={() => onInspect(c)}>
          <div className="character-art">{unlocked ? c.icon : '❂'}{!unlocked && <span className="locked-label">🔒 Undiscovered</span>}</div>
          <span className={`rarity ${c.rarity.toLowerCase()}`}>{c.rarity}</span><h3>{c.name}</h3><div className="character-meta">{unlocked ? c.role : c.unlockText}</div>
          {inParty && <span className="party-badge">IN PARTY</span>}
        </button>;
      })}
      {!chars.length && <div className="empty-state">Explore, solve puzzles, and complete quests to recruit your first legend.</div>}
    </div></div>
  </section></div>;
}


function CharacterDetail({ character, save, onBack, onClose, onParty }) {
  const unlocked = save.recruited.includes(character.id);
  const inParty = save.party.includes(character.id);
  return <div className="panel-backdrop"><section className="panel" role="dialog" aria-label={character.name}>
    <header className="panel-header"><div><div className="eyebrow">{character.rarity} · {character.role}</div><h2>{unlocked ? character.name : 'Undiscovered Legend'}</h2></div><div><button className="ghost-btn" onClick={onBack}>← Collection</button> <button className="close-btn" onClick={onClose}>×</button></div></header>
    <div className="panel-body"><div className="character-detail">
      <div><div className="detail-portrait">{unlocked ? character.icon : '❂'}</div><div className="detail-actions"><button className="primary-btn" disabled={!unlocked || (!inParty && save.party.length >= 5)} onClick={() => onParty(character.id)}>{inParty ? 'Remove from Party' : save.party.length >= 5 ? 'Party Full' : 'Add to Party'}</button></div></div>
      <div><div className="detail-title"><div><span className={`rarity ${character.rarity.toLowerCase()}`}>{character.rarity}</span><h2>{character.name}</h2><p>{character.title} · {character.civilization}</p></div></div>
        <p style={{ color: '#b8a88b', lineHeight: 1.65, fontSize: 12 }}>{unlocked ? character.bio : `A silhouette in the river of time. ${character.unlockText}`}</p>
        <div style={{ color: '#94846a', fontSize: 11 }}>{character.period}</div>
        <div className="stats-grid">{Object.entries(character.stats).map(([k, v]) => <div className="stat" key={k}><small>{k === 'atk' ? 'ATTACK' : k === 'def' ? 'DEFENSE' : k === 'int' ? 'INTELLECT' : k === 'spd' ? 'SPEED' : k.toUpperCase()}</small><strong>{v}</strong></div>)}</div>
        <div className="ability"><strong>Passive · {character.passive.name}</strong><span>{character.passive.text}</span></div>
        {character.skills.map(s => <div className="ability" key={s.name}><strong>{s.name}</strong><span>{s.text}</span></div>)}
        <div className="ability" style={{ borderColor: '#e0af4d' }}><strong>Ultimate · {character.ultimate.name}</strong><span>{character.ultimate.text}</span></div>
      </div>
    </div></div>
  </section></div>;
}


function WorldsPanel({ save, onClose }) {
  const medievalUnlocked = !!save.flags['sobek-defeated'];
  return <Panel title="The River of Time" subtitle="Five worlds · One unfolding history" onClose={onClose}>
    <div className="world-list">{WORLDS.map((w, i) => {
      const unlocked = i === 0 || (i === 1 && medievalUnlocked);
      return <div key={w.id} className={`world-card ${i === 0 ? 'current' : unlocked ? '' : 'locked'}`}><div className="world-icon">{unlocked ? w.icon : '🔒'}</div><h3>{w.name}</h3><p>{unlocked ? w.place : i === 1 ? 'Defeat Sobek at the boss gate' : 'Defeat the guardian of the prior age'}</p></div>;
    })}</div>
    <div className="help-grid" style={{ marginTop: 18 }}>
      <div className="help-item"><strong>Current objective</strong>Recover Egypt’s lost knowledge and defeat the River Colossus beyond the boss gate.</div>
      <div className="help-item"><strong>Age completion</strong>Complete the guardian trial and main quests to open the path to the Medieval World.</div>
    </div>
  </Panel>;
}


function InventoryPanel({ save, onClose }) {
  return <Panel title="Explorer’s Satchel" subtitle={`${save.player.coins} gold coins`} onClose={onClose}>
    <div className="inventory-grid">{Object.entries(ITEMS).map(([id, item]) => <div className="inventory-item" key={id}><div className="item-icon">{item.icon}</div><h3>{item.name} × {save.inventory[id] || 0}</h3><p>{item.text}</p><div style={{ color: '#8f8068', fontSize: 10 }}>{item.kind === 'quest' ? 'Quest item · used in dialogue' : 'Choose Items during battle to use'}</div></div>)}</div>
  </Panel>;
}


function MarketPanel({ save, onClose, onBuy, onSell }) {
  return <Panel title="Nebseny’s Wares" subtitle={`Your purse: ${save.player.coins} coins`} onClose={onClose}>
    <div className="inventory-grid">{['healing-draught', 'dates', 'natron'].map(id => { const item = ITEMS[id]; return <div className="inventory-item" key={id}><div className="item-icon">{item.icon}</div><h3>{item.name}</h3><p>{item.text}</p><button className="primary-btn" disabled={save.player.coins < item.price} onClick={() => onBuy(id)}>Buy · {item.price} coins</button><button className="ghost-btn" disabled={!(save.inventory[id] > 0)} onClick={() => onSell(id)}>Sell one · {Math.floor(item.price / 2)}</button></div>; })}</div>
    <div className="feedback"><strong>Fair trade:</strong> No loot boxes. Every item has a clear price, and every hero is earned through play.</div>
  </Panel>;
}


function QuizPanel({ onClose, onCorrect }) {
  const [pool] = useState(() => [...QUIZZES].sort(() => Math.random() - .5).slice(0, 5));
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const current = pool[index];
  const answer = i => {
    if (selected !== null) return;
    setSelected(i);
    if (i === current.answer) { setScore(s => s + 1); onCorrect(); }
  };
  if (index >= pool.length) return <Panel title="Trial Complete" onClose={onClose}><div className="battle-result"><h2>{score} / {pool.length}</h2><p>{score === 5 ? 'A flawless demonstration of historical wisdom.' : 'The scholar invites you to return and try another set of questions.'}</p><button className="primary-btn" onClick={onClose}>Return to the Hall</button></div></Panel>;
  return <Panel title="The Scholar’s Trial" subtitle={`Question ${index + 1} of ${pool.length} · ${score} correct`} onClose={onClose}><div className="quiz-card">
    <h3>{current.q}</h3><div className="quiz-options">{current.options.map((o, i) => <button key={o} className={`quiz-option ${selected !== null && i === current.answer ? 'correct' : ''} ${selected === i && i !== current.answer ? 'wrong' : ''}`} onClick={() => answer(i)}>{String.fromCharCode(65 + i)}. {o}</button>)}</div>
    {selected !== null && <><div className="feedback"><strong>{selected === current.answer ? 'Correct.' : 'Not quite.'}</strong> {current.fact}</div><button className="primary-btn" style={{ marginTop: 12 }} onClick={() => { setIndex(i => i + 1); setSelected(null); }}>{index === pool.length - 1 ? 'See Results' : 'Next Question'} →</button></>}
  </div></Panel>;
}


function SequencePuzzle({ config, onClose, onSolve }) {
  const [sequence, setSequence] = useState([]);
  const correct = config.answer;
  const press = symbol => {
    if (sequence.length >= correct.length) return;
    const next = [...sequence, symbol];
    setSequence(next);
    if (next.length === correct.length) {
      if (next.join('') === correct.join('')) setTimeout(() => onSolve(), 450);
      else setTimeout(() => setSequence([]), 850);
    }
  };
  return <Panel title={config.title} subtitle="An ancient mechanism" onClose={onClose}><div style={{ textAlign: 'center', maxWidth: 600, margin: 'auto'}}><p style={{ color: '#b9a888', lineHeight: 1.7 }}>{config.hint}</p><div className="sequence-display">{sequence.join(' ')}</div><div className="puzzle-runes">{config.symbols.map(s => <button key={s} className="rune-btn" onClick={() => press(s)}>{s}</button>)}</div><button className="ghost-btn" onClick={() => setSequence([])}>Reset Sequence</button>{sequence.length === correct.length && sequence.join('') !== correct.join('') && <div className="feedback">The stones grind, then reset. That order was not correct.</div>}</div></Panel>;
}


function TimelinePuzzle({ onClose, onSolve }) {
  const eras = [
    { id: 'ptolemaic', name: 'Ptolemaic Period', date: '332–30 BCE' },
    { id: 'old', name: 'Old Kingdom', date: 'c. 2686–2181 BCE' },
    { id: 'new', name: 'New Kingdom', date: 'c. 1550–1070 BCE' },
    { id: 'middle', name: 'Middle Kingdom', date: 'c. 2055–1650 BCE' },
  ];
  const correct = ['old', 'middle', 'new', 'ptolemaic'];
  const [order, setOrder] = useState([]);
  const choose = era => {
    if (order.includes(era.id)) return;
    const next = [...order, era.id];
    setOrder(next);
    if (next.length === 4 && next.join() === correct.join()) setTimeout(onSolve, 650);
    else if (next.length === 4) setTimeout(() => setOrder([]), 900);
  };
  return <Panel title="The Fractured Timeline" subtitle="Restore the River of Time" onClose={onClose}><div style={{ textAlign: 'center' }}><p style={{ color: '#b9a888' }}>Select the periods from <strong>earliest to latest</strong>. The Nile flows only one way.</p><div className="sequence-display" style={{ fontSize: 14, letterSpacing: 0 }}>{order.length ? order.map(id => eras.find(e => e.id === id).name).join(' → ') : 'Awaiting the first era…'}</div><div className="quiz-options" style={{ gridTemplateColumns: '1fr 1fr', marginTop: 22 }}>{eras.map(e => <button key={e.id} className={`quiz-option ${order.includes(e.id) ? 'correct' : ''}`} disabled={order.includes(e.id)} onClick={() => choose(e)}>{e.name}<br /><small>{order.includes(e.id) ? e.date : 'Date hidden by the fracture'}</small></button>)}</div>{order.length === 4 && order.join() !== correct.join() && <div className="feedback">The eras collide and return to the pool. Try another order.</div>}<button className="ghost-btn" style={{ marginTop: 14 }} onClick={() => setOrder([])}>Reset Timeline</button></div></Panel>;
}


function StartScreen({ hasSave, onNew, onContinue, onHow }) {
  return <div className="title-screen"><div className="title-layout">
    <div><div className="world-chip">✦ World I · Ancient Egypt</div><h1 className="game-logo">HISTORY<span>LEGENDS</span></h1><p className="title-subtitle">Cross the golden sands of Giza. Enter lost monuments, recover forgotten knowledge, and recruit the remarkable people who shaped our world.</p>
      <div className="title-buttons">{hasSave && <button className="primary-btn" onClick={onContinue}>Continue Expedition</button>}<button className={hasSave ? 'secondary-btn' : 'primary-btn'} onClick={onNew}>{hasSave ? 'New Journey' : 'Begin the Expedition'}</button><button className="ghost-btn" onClick={onHow}>How to Play</button></div>
      <div className="save-note">Progress saves automatically to this browser.</div>
      <div className="feature-row"><span>Explore freely</span><span>Earn every hero</span><span>Turn-based battles</span></div>
    </div>
    <div className="title-visual"><div className="sun-disc" /><div className="pyramid-art"><div className="pyramid-main" /><div className="pyramid-small" /></div><div className="title-hieroglyphs">𓂀 𓋹 𓇳 𓆣</div></div>
  </div></div>;
}


function HowTo({ onClose }) {
  return <Panel title="Explorer’s Handbook" subtitle="How to play HISTORY LEGENDS" onClose={onClose}><div className="help-grid">
    <div className="help-item"><strong>Move</strong>Use WASD or arrow keys. On touch screens, drag the left joystick. You can also click the ground to walk.</div>
    <div className="help-item"><strong>Interact</strong>Click or tap buildings, NPCs, statues, tablets, chests, and doors. Then choose the interaction button. Press E near a selection.</div>
    <div className="help-item"><strong>Build a team</strong>Recruit heroes through exploration, puzzles, and quests. Open Legends to manage a party of up to five.</div>
    <div className="help-item"><strong>Battle</strong>Combat is turn-based and speed-ordered. Use attacks, skills, defense, support, and satchel items. Guardians unlock new paths.</div>
    <div className="help-item"><strong>Progress</strong>Quests, discoveries, quizzes, and victories grant XP and coins. Leveling up strengthens your recruited heroes.</div>
    <div className="help-item"><strong>Save</strong>Your journey saves automatically to local storage. No account, purchases, or loot boxes.</div>
  </div></Panel>;
}


function CombatantView({ unit, active, enemy = false }) {
  const pct = Math.max(0, unit.hp / unit.maxHp * 100);
  return <div className={`combatant ${active ? 'active' : ''} ${enemy ? 'enemy' : ''} ${unit.hp <= 0 ? 'defeated' : ''}`}>
    <div className="combat-avatar">{unit.icon}</div><div className="combatant-name">{unit.name}</div><div className="hp-bar"><span style={{ width: `${pct}%` }} /></div><div className="hp-text">{Math.max(0, Math.ceil(unit.hp))} / {unit.maxHp} HP</div><div className="status-effects">{unit.defending ? '🛡 Guarding ' : ''}{unit.shield ? `✦ ${unit.shield} shield ` : ''}{unit.effects?.length ? `◆ ${unit.effects.length} effect` : ''}</div>
  </div>;
}


function makeCombatUnits(save, partyBoosts = {}) {
  const party = save.party.map(id => byId(id)).filter(Boolean);
  const heroes = party.length ? party : CHARACTERS.slice(0, 1);
  return heroes.map((c, i) => {
    const boost = 1 + Math.max(0, save.player.level - 1) * .045;
    const hp = Math.round(c.stats.hp * boost * (partyBoosts.hp || 1));
    return { key: `ally-${c.id}`, id: c.id, name: c.name, icon: c.icon, maxHp: hp, hp, atk: Math.round(c.stats.atk * boost * (partyBoosts.atk || 1)), def: Math.round(c.stats.def * boost * (partyBoosts.def || 1)), int: Math.round(c.stats.int * boost * (partyBoosts.int || 1)), spd: Math.round(c.stats.spd * (partyBoosts.spd || 1)) + (c.passive.name === 'First to Strike' ? 30 : 0), support: c.stats.support, skills: c.skills, ultimate: c.ultimate, cooldowns: {}, defending: false, effects: [], shield: 0 };
  });
}


function BattlePanel({ encounterId, save, onClose, onWin }) {
  const encounter = ENCOUNTERS[encounterId];
  const [units, setUnits] = useState(() => {
    const allies = makeCombatUnits(save, { hp: partyHpBoost, atk: 1, def: 1, int: has('akhenaten') ? 1.15 : 1, spd: has('ahmose') ? 1.05 : 1 });
    const foes = encounter.enemies.map((id, i) => { const e = ENEMIES[id]; const scale = 1 + Math.max(0, save.player.level - 2) * .035; const hp = Math.round(e.hp * scale); return { key: `enemy-${i}`, id, name: e.name, icon: e.icon, maxHp: hp, hp, atk: Math.round(e.atk * scale), def: Math.round(e.def * scale), int: e.int, spd: e.spd, support: e.support, skills: [], cooldowns: {}, defending: false, effects: [], shield: 0, boss: e.boss }; });
    return [...allies, ...foes];
  });
  const [turn, setTurn] = useState(0);
  const [round, setRound] = useState(1);
  const [message, setMessage] = useState(`${encounter.title}: the battle begins!`);
  const [mode, setMode] = useState('command');
  const [pendingSkill, setPendingSkill] = useState(null);
  const [result, setResult] = useState(null);
  const timerRef = useRef(null);
  useEffect(() => () => clearTimeout(timerRef.current), []);
  const allies = units.filter(u => u.key.startsWith('ally'));
  const foes = units.filter(u => u.key.startsWith('enemy'));
  const livingAllies = allies.filter(u => u.hp > 0);
  const livingFoes = foes.filter(u => u.hp > 0);
  const order = useMemo(() => [...units].filter(u => u.hp > 0).sort((a, b) => b.spd - a.spd || a.key.localeCompare(b.key)), [units, round]);
  const active = order[turn % Math.max(1, order.length)];
  const isPlayerTurn = active?.key.startsWith('ally') && !result;


  const finish = useCallback((won, nextUnits = units) => {
    if (result) return;
    setResult(won ? 'win' : 'lose');
    setUnits(nextUnits);
    if (won) onWin(encounterId, encounter);
  }, [result, units, encounterId, encounter, onWin]);


  const nextTurn = useCallback((nextUnits, note) => {
    if (note) setMessage(note);
    const remainingFoes = nextUnits.filter(u => u.key.startsWith('enemy') && u.hp > 0);
    const remainingAllies = nextUnits.filter(u => u.key.startsWith('ally') && u.hp > 0);
    if (!remainingFoes.length) return finish(true, nextUnits);
    if (!remainingAllies.length) return finish(false, nextUnits);
    setUnits(nextUnits);
    const nextOrder = [...nextUnits].filter(u => u.hp > 0).sort((a, b) => b.spd - a.spd || a.key.localeCompare(b.key));
    const nextIndex = (turn + 1) % nextOrder.length;
    setTurn(nextIndex);
    if (nextIndex === 0) {
      setRound(r => r + 1);
      nextUnits.forEach(u => { Object.keys(u.cooldowns || {}).forEach(k => u.cooldowns[k] = Math.max(0, u.cooldowns[k] - 1)); u.effects = (u.effects || []).filter(e => --e.rounds > 0); });
    }
    setMode('command');
    setPendingSkill(null);
  }, [turn, finish]);


  useEffect(() => {
    if (!active || result || active.key.startsWith('ally')) return;
    setMode('waiting');
    timerRef.current = setTimeout(() => {
      const next = clone(units);
      const actor = next.find(u => u.key === active.key);
      const targets = next.filter(u => u.key.startsWith('ally') && u.hp > 0);
      if (!actor || !targets.length) return;
      actor.defending = false;
      const target = targets.sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
      const special = Math.random() < .38;
      const raw = actor.atk * (special ? 1.45 : .95);
      const variance = .9 + Math.random() * .2;
      let amount = Math.max(6, Math.round((raw * 100 / (100 + target.def * 1.35)) * variance));
      if (target.defending) amount = Math.round(amount * .48);
      if (target.shield > 0) { const absorbed = Math.min(target.shield, amount); target.shield -= absorbed; amount -= absorbed; }
      target.hp = Math.max(0, target.hp - amount);
      const skillName = ENEMIES[actor.id]?.skills?.[special ? 1 : 0] || 'Ancient Strike';
      nextTurn(next, `${actor.name} uses ${skillName} on ${target.name} for ${amount} damage.`);
    }, save.settings.reducedMotion ? 250 : 850);
    return () => clearTimeout(timerRef.current);
  }, [active?.key, round, result]);


  const playerAction = (kind, payload) => {
    if (!isPlayerTurn || mode === 'waiting') return;
    if (kind === 'skill-menu') return setMode('skills');
    if (kind === 'item-menu') return setMode('items');
    if (kind === 'back') { setMode('command'); setPendingSkill(null); return; }
    const next = clone(units);
    const actor = next.find(u => u.key === active.key);
    actor.defending = false;
    if (kind === 'defend') {
      actor.defending = true;
      nextTurn(next, `${actor.name} takes a defensive stance. Damage is greatly reduced until their next turn.`);
      return;
    }
    if (kind === 'support') {
      const weakest = next.filter(u => u.key.startsWith('ally') && u.hp > 0).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
      const amount = Math.round(actor.support * 1.35 * healingBoost);
      weakest.hp = Math.min(weakest.maxHp, weakest.hp + amount);
      nextTurn(next, `${actor.name} rallies the party, restoring ${amount} HP to ${weakest.name}.`);
      return;
    }
    if (kind === 'attack' || kind === 'skill' || kind === 'ultimate') {
      const skill = kind === 'attack' ? { name: 'Basic Attack', power: 1, stat: 'atk', cooldown: 0 } : payload;
      const targetAll = skill.target === 'enemies';
      const targetAllies = skill.target === 'allies';
      let targets;
      if (targetAll) targets = next.filter(u => u.key.startsWith('enemy') && u.hp > 0);
      else if (targetAllies) targets = next.filter(u => u.key.startsWith('ally') && u.hp > 0);
      else if (kind === 'skill' && skill.target === 'ally') targets = [next.find(u => u.key === payload.targetKey)];
      else targets = [next.find(u => u.key === (payload?.targetKey || mode.targetKey))].filter(Boolean);
      if (!targets.length) return;
      if (skill.cooldown) actor.cooldowns[skill.name] = skill.cooldown + 1;
      const notes = [];
      if (skill.effect === 'healAll') {
        next.filter(u => u.key.startsWith('ally') && u.hp > 0).forEach(t => { const h = Math.round(actor.support * .8 * healingBoost); t.hp = Math.min(t.maxHp, t.hp + h); });
        notes.push('The party is restored');
      }
      targets.forEach(target => {
        if (targetAllies || skill.target === 'ally') {
          const heal = Math.round(actor.support * (skill.power || 1) * healingBoost);
          target.hp = Math.min(target.maxHp, target.hp + heal);
          if (skill.effect?.includes('shield')) target.shield += Math.round(actor.support * .6);
          if (skill.effect) target.effects.push({ name: skill.effect, rounds: 2 });
          notes.push(`${target.name} recovers ${heal} HP`);
        } else {
          let stat = actor[skill.stat] || actor.atk;
          const ramsesBoost = actor.id === 'ramses' && actor.hp / actor.maxHp < .5 ? 1.2 : 1;
          const passiveBoost = (actor.id === 'nefertiti' && round === 1 ? 1.2 : 1) * ramsesBoost;
          let amount = Math.max(8, Math.round(stat * skill.power * passiveBoost * 100 / (100 + target.def * 1.25) * (.92 + Math.random() * .16)));
          if (target.defending) amount = Math.round(amount * .52);
          if (target.shield > 0) { const absorbed = Math.min(target.shield, amount); target.shield -= absorbed; amount -= absorbed; }
          target.hp = Math.max(0, target.hp - amount);
          if (skill.effect === 'weaken' || skill.effect === 'massWeaken') { target.atk = Math.round(target.atk * .85); target.effects.push({ name: 'weakened', rounds: 2 }); }
          if (skill.effect === 'selfDef') actor.def += 12;
          if (skill.effect === 'shield') next.filter(u => u.key.startsWith('ally')).forEach(a => a.shield += 35);
          notes.push(`${target.name} takes ${amount} damage`);
        }
      });
      nextTurn(next, `${actor.name} uses ${skill.name}! ${notes.join('; ')}.`);
      return;
    }
    if (kind === 'item') {
      const item = ITEMS[payload.itemId];
      const target = next.find(u => u.key === payload.targetKey);
      if (!target || !(save.inventory[payload.itemId] > 0)) return;
      if (item.kind === 'cleanse') target.effects = [];
      target.hp = Math.min(target.maxHp, target.hp + item.amount);
      onWin('item-used', { itemId: payload.itemId });
      nextTurn(next, `${actor.name} uses ${item.name} on ${target.name}, restoring ${item.amount} HP.`);
    }
  };


  const chooseTarget = (targetKey) => {
    if (pendingSkill) playerAction(pendingSkill.kind, { ...pendingSkill.skill, targetKey });
    else playerAction('attack', { targetKey });
  };


  return <div className="panel-backdrop"><section className="panel battle-panel" role="dialog" aria-label="Turn-based battle">
    <div className="battle-top"><div><div className="eyebrow">Round {round}</div><h2>{encounter.title}</h2></div><div className="turn-order">{order.slice(0, 6).map((u, i) => <span key={u.key} className={`turn-pip ${i === turn % order.length ? 'current' : ''}`}>{u.icon} {u.name.split(' ')[0]}</span>)}</div><button className="close-btn" onClick={onClose} aria-label="Retreat">×</button></div>
    {result ? <div className="battle-result"><h2>{result === 'win' ? 'Victory!' : 'The Party Has Fallen'}</h2><p>{result === 'win' ? 'Another legend is written into the River of Time.' : 'Your heroes retreat to recover. Explore, level up, and try again.'}</p>{result === 'win' && <div className="reward-row"><span>+{encounter.xp} XP</span><span>+{encounter.coins} coins</span></div>}<button className="primary-btn" onClick={onClose}>{result === 'win' ? 'Claim Victory' : 'Return to Safety'}</button></div> : <>
      <div className="battlefield"><div className="combat-side">{allies.map(u => <CombatantView key={u.key} unit={u} active={active?.key === u.key} />)}</div><div className="combat-side">{foes.map(u => <CombatantView key={u.key} unit={u} active={active?.key === u.key} enemy />)}</div></div>
      <div className="battle-command"><div className="battle-message">{isPlayerTurn ? `${active.name}: ${message}` : message}</div>
        {isPlayerTurn && mode === 'command' && <div className="command-grid"><button className="command-btn" onClick={() => setMode('target')}><span>⚔️</span>Attack</button><button className="command-btn" onClick={() => setMode('skills')}><span>✦</span>Skills</button><button className="command-btn" onClick={() => playerAction('defend')}><span>🛡️</span>Defend</button><button className="command-btn" onClick={() => playerAction('support')}><span>☀️</span>Support</button><button className="command-btn" onClick={() => setMode('items')}><span>🎒</span>Items</button></div>}
        {isPlayerTurn && mode === 'target' && <><div className="target-row">{livingFoes.map(u => <button key={u.key} className="target-btn" onClick={() => chooseTarget(u.key)}>{u.icon} {u.name} · {u.hp} HP</button>)}</div><button className="ghost-btn" style={{ marginTop: 10 }} onClick={() => setMode('command')}>Back</button></>}
        {isPlayerTurn && mode === 'skills' && <><div className="target-row">{active.skills.map(s => <button key={s.name} className="target-btn" disabled={(active.cooldowns[s.name] || 0) > 0} onClick={() => { if (s.target === 'allies' || s.target === 'enemies') playerAction('skill', { ...s, kind: 'skill', skill: s }); else if (s.target === 'ally') { setPendingSkill({ kind: 'skill', skill: s }); setMode('ally-target'); } else { setPendingSkill({ kind: 'skill', skill: s }); setMode('target'); } }}>{s.name} {(active.cooldowns[s.name] || 0) > 0 ? `(${active.cooldowns[s.name]})` : ''}</button>)}<button className="target-btn" style={{ borderColor: '#e2b452' }} disabled={(active.cooldowns[active.ultimate.name] || 0) > 0} onClick={() => {
            if (active.ultimate.target === 'enemies' || active.ultimate.target === 'allies') playerAction('ultimate', { ...active.ultimate, kind: 'ultimate', skill: active.ultimate });
            else { setPendingSkill({ kind: 'ultimate', skill: active.ultimate }); setMode('target'); }
          }}>Ult: {active.ultimate.name}</button></div><button className="ghost-btn" style={{ marginTop: 10 }} onClick={() => setMode('command')}>Back</button></>}
        {isPlayerTurn && mode === 'ally-target' && <><div className="target-row">{livingAllies.map(u => <button key={u.key} className="target-btn" onClick={() => playerAction('skill', { ...pendingSkill.skill, kind: 'skill', targetKey: u.key })}>{u.icon} {u.name}</button>)}</div><button className="ghost-btn" style={{ marginTop: 10 }} onClick={() => setMode('skills')}>Back</button></>}
        {isPlayerTurn && mode === 'items' && <><div className="target-row">{Object.entries(save.inventory).filter(([id, n]) => n > 0 && ITEMS[id]?.kind !== 'quest').map(([id, n]) => <button key={id} className="target-btn" onClick={() => { setPendingSkill({ itemId: id }); setMode('item-target'); }}>{ITEMS[id].icon} {ITEMS[id].name} × {n}</button>)}</div><button className="ghost-btn" style={{ marginTop: 10 }} onClick={() => setMode('command')}>Back</button></>}
        {isPlayerTurn && mode === 'item-target' && <><div className="target-row">{livingAllies.map(u => <button key={u.key} className="target-btn" onClick={() => playerAction('item', { itemId: pendingSkill.itemId, targetKey: u.key })}>{u.icon} {u.name} · {u.hp}/{u.maxHp}</button>)}</div><button className="ghost-btn" style={{ marginTop: 10 }} onClick={() => setMode('items')}>Back</button></>}
        {!isPlayerTurn && !result && <div className="turn-label">The enemy is preparing an action…</div>}
      </div></>}
  </section></div>;
}


export default function App() {
  const [screen, setScreen] = useState('title');
  const [save, setSave] = useState(initialSave);
  const [selected, setSelected] = useState(null);
  const [dialog, setDialog] = useState(null);
  const [panel, setPanel] = useState(null);
  const [battle, setBattle] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [location, setLocation] = useState({ place: 'Ancient Egypt', room: 'Giza · Nile Valley' });
  const [announcement, setAnnouncement] = useState(null);
  const [hasSave] = useState(() => !!localStorage.getItem(SAVE_KEY));
  const gameRef = useRef(null);
  const sceneRef = useRef(null);
  const joystick = useRef({ x: 0, y: 0 });
  const saveRef = useRef(save);
  const selectedRef = useRef(selected);
  const announcementTimer = useRef(null);
  const uiBlocked = screen !== 'game' || !!dialog || !!panel || !!battle;


  useEffect(() => { saveRef.current = save; }, [save]);
  useEffect(() => { selectedRef.current = selected; }, [selected]);
  useEffect(() => { if (screen !== 'game') return; const timer = setInterval(() => setSave(s => ({ ...s, playTime: s.playTime + 1 })), 1000); return () => clearInterval(timer); }, [screen]);
  useEffect(() => { const timer = setTimeout(() => { try { localStorage.setItem(SAVE_KEY, JSON.stringify({ ...save, lastSaved: new Date().toISOString() })); } catch (_) {} }, 400); return () => clearTimeout(timer); }, [save]);


  const toast = useCallback((title, text, kind = '') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts(t => [...t.slice(-3), { id, title, text, kind }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3900);
  }, []);


  const reward = useCallback((xp, coins = 0, label = 'Discovery') => {
    const adjustedCoins = Math.round(coins * (saveRef.current.recruited.includes('hatshepsut') ? 1.2 : 1));
    setSave(s => {
      let level = s.player.level;
      let totalXp = s.player.xp + xp;
      let levels = 0;
      while (totalXp >= xpForLevel(level)) { totalXp -= xpForLevel(level); level++; levels++; }
      if (levels) setTimeout(() => toast('Level Up!', `You reached explorer level ${level}. All recruited heroes grow stronger.`, 'reward'), 200);
      return { ...s, player: { ...s.player, xp: totalXp, level, coins: s.player.coins + adjustedCoins } };
    });
    toast(label, `+${xp} XP${adjustedCoins ? ` · +${adjustedCoins} coins` : ''}`, 'reward');
  }, [toast]);


  const completeQuestCheck = useCallback((questId, newSave) => {
    const q = QUESTS.find(x => x.id === questId);
    if (!q || newSave.completedQuests.includes(questId)) return newSave;
    const progress = newSave.questProgress[questId] || 0;
    if (progress < q.target) return newSave;
    setTimeout(() => { reward(q.xp, q.coins, `Quest Complete: ${q.title}`); }, 250);
    return { ...newSave, completedQuests: [...newSave.completedQuests, questId] };
  }, [reward]);


  const progressQuest = useCallback((type, amount = 1) => {
    setSave(s => {
      let next = { ...s, counters: { ...s.counters }, questProgress: { ...s.questProgress } };
      if (type in next.counters) next.counters[type] = (next.counters[type] || 0) + amount;
      QUESTS.filter(q => q.type === type).forEach(q => {
        const current = next.questProgress[q.id] || 0;
        if (!next.completedQuests.includes(q.id) && current < q.target) next.questProgress[q.id] = Math.min(q.target, current + amount);
      });
      QUESTS.filter(q => q.type === type).forEach(q => { next = completeQuestCheck(q.id, next); });
      return next;
    });
  }, [completeQuestCheck]);


  const recruitCheck = useCallback((after = {}) => {
    setSave(s => {
      const next = { ...s, ...after, recruited: [...s.recruited], party: [...s.party] };
      const newly = CHARACTERS.filter(c => !next.recruited.includes(c.id) && c.unlock(next));
      if (!newly.length) return next;
      newly.forEach(c => {
        next.recruited.push(c.id);
        if (next.party.length < 5) next.party.push(c.id);
        setTimeout(() => toast('Legend Recruited!', `${c.icon} ${c.name} joins your collection${next.party.includes(c.id) ? ' and party' : ''}.`, 'reward'), 450);
      });
      return next;
    });
  }, [toast]);


  const setFlag = useCallback((flag, value = true, shouldRecruit = true) => {
    setSave(s => ({ ...s, flags: { ...s.flags, [flag]: value } }));
    if (shouldRecruit) setTimeout(() => recruitCheck(), 100);
  }, [recruitCheck]);


  const grantItem = useCallback((itemId, amount = 1) => {
    setSave(s => ({ ...s, inventory: { ...s.inventory, [itemId]: (s.inventory[itemId] || 0) + amount } }));
    toast('Item Acquired', `${ITEMS[itemId].icon} ${ITEMS[itemId].name}`, 'reward');
  }, [toast]);


  const handleBattleWin = useCallback((id, encounter) => {
    if (id === 'item-used') {
      setSave(s => ({ ...s, inventory: { ...s.inventory, [encounter.itemId]: Math.max(0, s.inventory[encounter.itemId] - 1) } }));
      return;
    }
    reward(encounter.xp, encounter.coins, 'Battle Victory');
    if (id === 'guardian') {
      setSave(s => {
        let next = { ...s, flags: { ...s.flags, 'guardian-defeated': true }, questProgress: { ...s.questProgress, guardian: 1 } };
        next = completeQuestCheck('guardian', next);
        return next;
      });
      setTimeout(() => recruitCheck(), 250);
    }
    if (id === 'tomb') setFlag('tomb-guardians');
    if (id === 'sobek') {
      setFlag('sobek-defeated');
      setTimeout(() => toast('The Gate Is Open', 'The Nile grows calm. The Medieval World is now visible on your world map.', 'reward'), 800);
    }
  }, [reward, completeQuestCheck, recruitCheck, setFlag, toast]);


  const controller = useMemo(() => ({
    get joystick() { return joystick.current; },
    get selected() { return selectedRef.current; },
    getSave: () => saveRef.current,
    get uiBlocked() {
      // Read the live overlay state even though the Phaser bridge is stable.
      const root = document.querySelector('.ui-layer');
      return !!root?.querySelector('.dialog-wrap, .panel-backdrop');
    },
    sceneReady: scene => { sceneRef.current = scene; },
    setLocation: (place, room) => setLocation({ place, room }),
    announceLocation: (room, place) => {
      clearTimeout(announcementTimer.current);
      setAnnouncement({ room, place, key: Date.now() });
      announcementTimer.current = setTimeout(() => setAnnouncement(null), 2900);
    },
    selectObject: obj => { setSelected(obj); selectedRef.current = obj; },
    clearSelection: () => { setSelected(null); selectedRef.current = null; },
    activateSelected: () => { if (selectedRef.current) controller.interact(selectedRef.current); },
    interact: obj => {
      if (obj.requires && !saveRef.current.flags[obj.requires]) {
        toast('Passage Sealed', obj.lockedText || 'An ancient mechanism still holds this closed.', 'error');
        return;
      }
      if (obj.kind === 'building') controller.enterBuilding(obj.building);
      else if (obj.kind === 'roomExit') controller.enterRoom(obj.room);
      else if (obj.kind === 'exitBuilding') controller.exitBuilding();
      else controller.handleObject(obj);
    },
    enterBuilding: building => {
      setSelected(null); setPanel(null); setDialog(null);
      const room = firstRoom(building);
      gameRef.current?.scene.start('InteriorScene', { controller, building, room });
      if (building === 'pyramid') setTimeout(() => setFlag('pyramid-entered'), 350);
    },
    enterRoom: room => {
      const building = sceneRef.current?.building;
      if (!building) return;
      setSelected(null);
      gameRef.current?.scene.start('InteriorScene', { controller, building, room });
    },
    exitBuilding: () => {
      setSelected(null); setPanel(null); setDialog(null);
      gameRef.current?.scene.start('WorldScene', { controller });
    },
    getRoom, getBuildingName: id => BUILDING_INFO[id]?.name || 'Ancient Site',
    updateNearState: () => {},
    playerMoved: () => {},
    arrived: () => {},
    handleObject: obj => handleInteraction(obj),
  }), []);


  const handleInteraction = obj => {
    // Phaser keeps a stable bridge; always read the latest save through its ref.
    const save = saveRef.current;
    setSelected(null);
    if (obj.kind === 'inscription' || obj.kind === 'tablet') {
      const id = obj.inscriptionId;
      const first = !save.flags[`inscription-${id}`];
      const texts = {
        'imhotep-mark': '“The step touches heaven; the measure endures.” A tiny sign of Imhotep appears beneath the mason’s marks. This may be the clue the scholars sought.',
        'star-shaft': 'The shaft frames the imperishable stars. Its angle reveals a careful mathematical plan—not a random passage, but a map of belief.',
        'queen-wall': '“May the king’s name outlast the mountain.” Beside it, an architect’s cubit is divided into seven precise palms.',
        sarcophagus: 'The granite rings like a bell when touched. A cartouche on its inner edge reads: “Khufu, protected by the imperishable stars.”',
        'imhotep-relief': 'Imhotep holds a measuring cord beneath the stars. The inscription names him “Chancellor, Overseer of Works, and servant of Djoser.”',
        'karnak-columns': 'A festival calendar lists offerings to Amun-Ra. One damaged line has been restored in a later hand: history is a conversation across centuries.',
        'garden-hymn': '“The lotus opens; the river remembers.” Painted petals still hold traces of blue and green pigment.',
        'treaty-tablet': 'The tablet records a grain agreement with Cyrene. A missing shipment bears the same crocodile seal found on the market manifest.',
        'scribe-palette': '“A scribe’s office is greater than a monument: his reed pen makes him remembered.”',
        'market-manifest': 'A shipment from the western ruins was diverted by a crocodile-sealed gang. The final line reads: “Jar delivered beneath the sun-slab.”',
        'nile-hymn': '“Hail Hapi, who brings the green fields and fills the granaries.” The hymn celebrates the inundation as a gift, not a disaster.',
        'west-tablet': 'Three lines warn: “The sun disc opens what the river conceals.” A small crocodile is carved beneath the final sign.',
        'royal-cartouche': 'A royal name is enclosed within an oval cartouche. The painted plaster shows signs of careful ancient repair.',
        'tomb-wisdom': '“I have not stolen, I have not caused tears.” A passage from the declarations of innocence guides the soul toward Ma’at.',
      };
      setSave(s => {
        let next = { ...s, flags: { ...s.flags, [`inscription-${id}`]: true } };
        if (first) {
          const count = (s.counters.inscriptions || 0) + 1;
          next.counters = { ...s.counters, inscriptions: count };
          next.questProgress = { ...s.questProgress, inscriptions: Math.min(3, count) };
          next = completeQuestCheck('inscriptions', next);
        }
        return next;
      });
      if (first) reward(35, 12, 'Inscription Discovered');
      setDialog({ speaker: obj.name, icon: obj.icon || '𓏟', lines: [texts[id] || 'The ancient signs preserve a memory across thousands of years.'] });
      setTimeout(() => recruitCheck(), 150);
      return;
    }
    if (obj.kind === 'obelisk') {
      const index = obj.id === 'obelisk-0' ? 1 : 2;
      const first = !save.flags[`obelisk-${index}`];
      setSave(s => {
        const flags = { ...s.flags, [`obelisk-${index}`]: true };
        const count = [flags['obelisk-1'], flags['obelisk-2']].filter(Boolean).length;
        return { ...s, flags, counters: { ...s.counters, obelisks: count } };
      });
      if (first) reward(45, 20, 'Royal Dedication Read');
      setDialog({ speaker: obj.name, icon: '𓉶', lines: [`${index === 1 ? '“Thutmose, beloved of Amun, makes this monument so that his name may live.”' : '“Ra rises between the horizons; gold catches the first light for the god.”'}`, first ? 'The dedication has been recorded in your journal.' : 'You have already recorded this obelisk. Its twin may reveal more.'] });
      setTimeout(() => recruitCheck(), 200);
      return;
    }
    if (obj.kind === 'chest') {
      const key = obj.chestId;
      if (save.openedChests.includes(key)) return toast('Already Opened', 'Only a few grains of sand and a satisfied scarab remain.');
      const rewards = {
        sunken: { coins: 60, xp: 35, item: 'dates' }, merchant: { coins: 85, xp: 40, item: 'healing-draught' }, ruins: { coins: 110, xp: 65, item: 'natron' },
        'grand-gallery': { coins: 75, xp: 45, item: 'healing-draught' }, 'architect-chamber': { coins: 220, xp: 130, item: 'natron' },
        'market-docks': { coins: 65, xp: 35, item: 'dates' }, 'royal-treasury': { coins: 260, xp: 150, item: 'healing-draught' },
      }[key] || { coins: 50, xp: 30 };
      setSave(s => ({ ...s, openedChests: [...s.openedChests, key] }));
      reward(rewards.xp, rewards.coins + (save.recruited.includes('hatshepsut') ? 20 : 0), 'Treasure Recovered');
      if (rewards.item) grantItem(rewards.item);
      toast('Treasure Chest', `Recovered ${rewards.coins} coins${rewards.item ? ` and ${ITEMS[rewards.item].name}` : ''}.`, 'reward');
      return;
    }
    if (obj.kind === 'hidden') {
      if (save.counters.inscriptions >= 2 || save.flags['market-clue']) {
        setFlag('hidden-chamber');
        setSave(s => ({ ...s, questProgress: { ...s.questProgress, 'hidden-chamber': 1 }, flags: { ...s.flags, 'hidden-chamber': true } }));
        setTimeout(() => { completeQuestBridge('hidden-chamber'); controller.enterBuilding('tomb'); }, 650);
        setDialog({ speaker: 'The Sun-Slab', icon: '𓉐', lines: ['The slab turns on a hidden pivot. A stairway breathes cool air from below.', 'You have discovered a sealed royal tomb. The western ruins will never look the same again.'] });
      } else {
        setDialog({ speaker: 'Suspicious Stone Slab', icon: '𓉐', lines: ['A sun disc is carved beside a crocodile. The mechanism needs context: find two inscriptions or follow the marketplace rumor before disturbing it.'] });
      }
      return;
    }
    if (obj.kind === 'boat') {
      if (!save.flags['nile-voyage']) {
        setDialog({ speaker: obj.boatId === 'north' ? 'Captain of the Cedar Boat' : 'Captain of the Papyrus Ferry', icon: '⛵', lines: ['The captain points to a painted eye on the prow. “The river sees all. Stay between the green banks and you will reach the old landing.”', 'Would you like to make the complete north–south voyage?'], options: [{ label: 'Set Sail · 20 coins', action: () => {
          if (saveRef.current.player.coins < 20) { toast('Not Enough Coins', 'The captain needs 20 coins for provisions.', 'error'); return; }
          setSave(s => {
            let next = { ...s, player: { ...s.player, coins: s.player.coins - 20 }, flags: { ...s.flags, 'nile-voyage': true }, counters: { ...s.counters, boats: 1 }, questProgress: { ...s.questProgress, nile: 1 } };
            next = completeQuestCheck('nile', next);
            return next;
          });
          setFlag('nile-voyage');
          setTimeout(() => recruitCheck(), 250);
          toast('Voyage Complete', 'You have sailed the ancient Nile and learned its timeless rhythm.', 'reward');
        } }] });
      } else setDialog({ speaker: 'River Captain', icon: '⛵', lines: ['“The Nile flows north, but the wind usually blows south. That simple gift made two-way travel possible.”'] });
      return;
    }
    if (obj.kind === 'statue') {
      if (obj.statueId === 'nefertiti-palace' || obj.id === 'statue-nefertiti') {
        const hasClue = save.flags['rumor-nefertiti'];
        if (hasClue) {
          setFlag('nefertiti-restored');
          setTimeout(() => recruitCheck(), 100);
          setDialog({ speaker: 'The Veiled Statue', icon: '𓃘', lines: ['The base bears the cartouche of Nefertiti. You clean the dust from the blue crown and restore the offering flowers described in the market rumor.', 'A voice seems to carry on the garden breeze: “Let my name be spoken with beauty and truth.”'] });
        } else setDialog({ speaker: 'Veiled Royal Statue', icon: '𓃘', lines: ['The face is serene, the crown unmistakable. Without knowing what to look for, you cannot safely restore the damaged inscription. A storyteller in the market may know more.'] });
      } else setDialog({ speaker: obj.name, icon: '𓀾', lines: [obj.id === 'statue-0' ? 'The guardian’s left foot is polished by centuries of reverent touch. An inscription asks visitors to speak the name of Ma’at.' : 'A scribe sits cross-legged with a papyrus across his knees. His inlaid eyes still seem to follow the sunrise.'] });
      return;
    }
    if (obj.kind === 'bossGate') {
      if (!save.party.length) return toast('Build Your Party', 'Recruit at least one legend before challenging the gate.', 'error');
      setDialog({ speaker: 'Gate of Sobek', icon: '🐊', lines: ['The turquoise chains tighten. Beneath the water, two golden eyes open.', 'Sobek’s colossus guards the passage beyond Egypt. Victory requires a full team, supplies, and clever use of skills.'], options: [{ label: 'Begin Boss Battle', action: () => setBattle('sobek') }, ...(save.flags['sobek-defeated'] ? [{ label: 'View World Map', action: () => setPanel('worlds') }] : [])] });
      return;
    }
    if (obj.kind === 'guardian') {
      if (save.flags['guardian-defeated']) return toast('Trial Complete', 'The guardian kneels in recognition. The sanctuary is peaceful.');
      if (!save.party.length) return toast('No Party', 'Recruit Imhotep or another legend before entering the trial.', 'error');
      setDialog({ speaker: 'Temple Guardian', icon: '🗿', lines: ['“Only those who respect the past may carry its wisdom forward.”', 'The guardian offers a turn-based trial. Defend against heavy attacks and use Support to sustain your team.'], options: [{ label: 'Accept the Challenge', action: () => setBattle('guardian') }] });
      return;
    }
    if (obj.kind === 'battle') {
      if (obj.encounterId === 'tomb' && save.flags['tomb-guardians']) return toast('Sentinels Dormant', 'The shabti have returned to their eternal rest.');
      setBattle(obj.encounterId);
      return;
    }
    if (obj.kind === 'puzzle') {
      const configs = {
        'pyramid-stars': { title: 'Niche of Stars', hint: 'The inscription reads: “First the life-giving water, then the grain, then the lotus opens to eternal sunlight.” Choose the four symbols in that sacred order: ankh, djed, lotus, sun.', answer: ['☥', '𓊽', '𓆸', '𓇳'], symbols: ['𓇳', '𓆸', '☥', '𓊽'] },
        'karnak-offerings': { title: 'The Offering Circuit', hint: 'Begin with the river’s gift, follow with the harvest, then the blossom, and finish with the eternal sun. The order is ankh, djed, lotus, sun.', answer: ['☥', '𓊽', '𓆸', '𓇳'], symbols: ['𓆸', '𓇳', '☥', '𓊽'] },
      };
      setPanel({ type: 'sequence-puzzle', config: configs[obj.puzzleId], flag: obj.puzzleId });
      return;
    }
    if (obj.kind === 'quiz') return setPanel('quiz');
    if (obj.kind === 'timeline') {
      if (save.flags['timeline-complete']) return setDialog({ speaker: 'The River of Time', icon: '𓇳', lines: ['The timeline flows in harmony: Old Kingdom, Middle Kingdom, New Kingdom, Ptolemaic Period. Akhenaten’s fragment glows warmly.'] });
      return setPanel('timeline');
    }
    if (obj.kind === 'discovery') return handleDiscovery(obj);
    if (obj.kind === 'artifact') {
      if (save.flags['artifact-recovered']) return toast('Pedestal Empty', 'The recovered artifact is safe in the royal archive.');
      setSave(s => {
        let next = { ...s, flags: { ...s.flags, 'artifact-recovered': true }, inventory: { ...s.inventory, scarab: 1 }, questProgress: { ...s.questProgress, artifact: 1 } };
        next = completeQuestCheck('artifact', next);
        return next;
      });
      reward(90, 75, 'Lost Artifact Recovered');
      setDialog({ speaker: 'Lost Canopic Jar', icon: '🏺', lines: ['The jar bears the crocodile seal from the shipping manifest. Its lid is carved as a falcon, and its inscription names the western tomb.', 'You have recovered the lost artifact. Return it to Cleopatra’s archive for a diplomatic reward.'] });
      return;
    }
    if (obj.kind === 'npc') return handleNPC(obj.npcId);
  };


  const completeQuestBridge = questId => {
    setSave(s => completeQuestCheck(questId, s));
  };


  const handleDiscovery = obj => {
    const save = saveRef.current;
    const id = obj.discoveryId;
    if (save.flags[`discovery-${id}`]) return setDialog({ speaker: obj.name, icon: obj.icon, lines: [obj.description || 'A discovery already recorded in your expedition journal.'] });
    const effects = {
      'king-list': 'The list names rulers from several dynasties. Comparing it with temple records reveals a deliberate act of historical memory.',
      'sacred-barque': 'The shrine’s carrying poles are worn smooth. A tiny gold scarab rests in the stern, a votive gift from a forgotten priest.',
      'scarab-cache': 'Beneath the water you find blue faience scarabs, each inscribed with a wish for safe passage.',
      'medical-papyrus': 'The text distinguishes examination, diagnosis, and treatment—an important window into the practical side of Egyptian medicine.',
      'house-life': 'The papyrus describes treating wounds with honey and grease. Its careful observations connect ritual and practical care.',
      'amarna-relief': 'Rays ending in hands extend the ankh toward Akhenaten and Nefertiti. The intimate family scene is characteristic of Amarna art.',
      'golden-mask': 'The mask combines idealized royal features with protective spells. Its craftsmanship reveals an extraordinary command of gold and inlay.',
    };
    setSave(s => ({ ...s, flags: { ...s.flags, [`discovery-${id}`]: true, 'karnak-discovery': true } }));
    reward(60, 30, 'Historical Discovery');
    setDialog({ speaker: obj.name, icon: obj.icon || '𓂀', lines: [effects[id] || obj.description || 'You have added a significant discovery to the expedition record.'] });
    setTimeout(() => recruitCheck(), 200);
  };


  const handleNPC = id => {
    const save = saveRef.current;
    const npcs = {
      mira: { speaker: 'Mira · Fellow Explorer', icon: '🧭', lines: ['“Every monument has two histories: the one its builders intended and the one written by everyone who came after.”', '“Try the pyramid’s Queen’s Chamber. The niche there looks newer than the wall around it.”'] },
      scribe: { speaker: 'Royal Scribe', icon: '📜', lines: ['“Cleopatra speaks several languages and expects precision in every one. If you seek a diplomatic mission, bring a proper papyrus from the archive.”'] },
      worker: { speaker: 'Pyramid Mason', icon: '⚒️', lines: ['“The stones remember the mallet, but the spaces between them remember the architect. Look for Imhotep’s stepped sign inside.”'] },
      'pyramid-guide': { speaker: 'Sennefer the Guide', icon: '𓀀', lines: ['“Imhotep built for Djoser at Saqqara, centuries before Giza’s Great Pyramid. His methods inspired generations of builders.”', '“Read the walls and solve the Queen’s Chamber niche. A sealed shaft in the King’s Chamber responds to that mechanism.”'] },
      'karnak-priest': { speaker: 'Priestess Mutemwia', icon: '𓁐', lines: ['“Karnak was built and rebuilt for nearly two thousand years. No single pharaoh can claim all of it.”', '“The guardian responds to courage, but the offering basins respond to attention.”'] },
      vizier: { speaker: 'Vizier Sosibios', icon: '𓀀', lines: ['“A royal audience requires composure. A diplomatic mission requires preparation. Speak to the queen when you are ready.”'] },
      envoy: { speaker: 'Envoy of Cyrene', icon: '🏺', lines: ['“A shipment bearing our seal has vanished near the western ruins. If you recover it, the queen’s archive will reward you.”'] },
      tutor: { speaker: 'Didymus the Tutor', icon: '📜', lines: ['“Cleopatra was not the first ruler of her name, but the seventh. She was also the last Ptolemaic ruler of Egypt.”'] },
      'archive-scribe': { speaker: 'Archive Scribe', icon: '📜', lines: ['“A diplomatic gift must carry a true account, not flattery. Bring me the stolen canopic jar, and I will prepare the queen’s response.”'] },
      scholar: { speaker: 'Scholar Khaemwaset', icon: '𓀀', lines: ['“The House of Knowledge values questions more than easy answers. Complete the five-question trial, then restore the fractured timeline.”'] },
      merchant: { speaker: 'Merchant Nebseny', icon: '🏺', lines: ['“Dates for the road, natron for the tomb, and a fair price for both. What can I get you?”'] },
      rumor: { speaker: 'Nenet the Storyteller', icon: '𓁐', lines: ['“A veiled statue in the palace garden has lost its name. They say the beautiful one waits for someone to restore her flowers.”'] },
      'dock-captain': { speaker: 'Captain Ipu', icon: '⛵', lines: ['“The river road is older than any pyramid. If you seek Ahmose’s blessing, sail from the northern landing and complete the voyage.”'] },
      cleopatra: { speaker: 'Cleopatra VII', icon: '𓁐', lines: ['“You enter a court where every gift is also a message. Tell me: do you seek a crown, or the wisdom to know when not to wear one?”', '“Egypt endures because its people adapt without surrendering their memory. I will join your expedition—but I expect you to listen before you act.”'] },
    };
    const data = npcs[id] || { speaker: 'Ancient Egyptian', icon: '𓀀', lines: ['“May your steps be measured and your name remembered.”'] };
    if (id === 'cleopatra') {
      data.options = [{ label: 'Seek a Royal Audience', action: () => {
        const first = !saveRef.current.flags['cleopatra-audience'];
        setFlag('cleopatra-audience');
        if (first) reward(150, 100, 'Royal Audience');
        setTimeout(() => recruitCheck(), 150);
      } }, { label: 'Discuss Diplomacy', action: () => setDialog({ ...data, lines: ['“A diplomat studies what the other side needs, not merely what they demand. Return the lost jar to my archive and you will understand.”'], options: undefined }) }];
      if (save.inventory.scarab > 0 && !save.flags['artifact-delivered']) data.options.push({ label: 'Deliver the Lost Jar', action: () => {
        setSave(s => ({ ...s, inventory: { ...s.inventory, scarab: 0, papyrus: 1 }, flags: { ...s.flags, 'artifact-delivered': true } }));
        reward(180, 150, 'Diplomatic Mission Complete');
        toast('Mission Complete', 'The archive accepts the jar. You receive a royal papyrus and Cleopatra’s favor.', 'reward');
      } });
    }
    if (id === 'merchant') data.options = [{ label: 'Browse Wares', action: () => setPanel('market') }, { label: 'Ask about the Lost Jar', action: () => {
      setFlag('market-clue');
      setDialog({ speaker: 'Merchant Nebseny', icon: '🏺', lines: ['“A crocodile seal on the manifest, a sun-slab in the west. Follow those signs and you may find the stolen jar. The shipping manifest by my stall has the rest.”'] });
    } }];
    if (id === 'rumor') data.options = [{ label: 'Ask about the Veiled Statue', action: () => {
      setFlag('rumor-nefertiti');
      toast('Rumor Recorded', 'Restore the veiled statue in the palace garden.');
    } }];
    if (id === 'archive-scribe') data.options = [{ label: 'Request Mission Papyrus', action: () => {
      if (saveRef.current.flags['artifact-delivered']) grantItem('papyrus', 1);
      else toast('The Scribe Waits', 'The scribe needs proof from the western ruins before preparing the final accord.', 'error');
    } }];
    setDialog(data);
  };


  const buyItem = id => {
    const item = ITEMS[id];
    if (save.player.coins < item.price) return;
    setSave(s => ({ ...s, player: { ...s.player, coins: s.player.coins - item.price }, inventory: { ...s.inventory, [id]: (s.inventory[id] || 0) + 1 } }));
    toast('Purchase Complete', `${item.icon} ${item.name} added to your satchel.`);
  };
  const sellItem = id => {
    if (!(save.inventory[id] > 0)) return;
    const price = Math.floor(ITEMS[id].price / 2);
    setSave(s => ({ ...s, player: { ...s.player, coins: s.player.coins + price }, inventory: { ...s.inventory, [id]: s.inventory[id] - 1 } }));
    toast('Item Sold', `+${price} coins`);
  };
  const useOutside = id => {
    const item = ITEMS[id];
    if (!(save.inventory[id] > 0)) return;
    setSave(s => ({ ...s, inventory: { ...s.inventory, [id]: s.inventory[id] - 1 } }));
    reward(5, 0, 'Provisions Used');
    toast(item.name, 'Your party will begin its next battle refreshed. Items are most effective during combat.');
  };
  const toggleParty = id => {
    setSave(s => {
      if (s.party.includes(id)) return { ...s, party: s.party.filter(x => x !== id) };
      if (s.party.length >= 5) return s;
      return { ...s, party: [...s.party, id] };
    });
  };


  useEffect(() => {
    if (screen !== 'game' || gameRef.current) return;
    const parent = document.getElementById('game-container');
    if (!parent) return;
    const game = createGame(parent, controller);
    gameRef.current = game;
    return () => { game.destroy(true); gameRef.current = null; sceneRef.current = null; };
  }, [screen]);


  useEffect(() => { recruitCheck(); }, []);
  const activeQuest = QUESTS.find(q => !save.completedQuests.includes(q.id));
  const inspected = panel?.type === 'character' ? panel.character : null;


  if (screen === 'title') return <><StartScreen hasSave={hasSave} onContinue={() => setScreen('game')} onNew={() => { if (!hasSave || window.confirm('Begin a new journey? Your current saved expedition will be replaced.')) { const next = freshSave(); setSave(next); localStorage.setItem(SAVE_KEY, JSON.stringify(next)); setScreen('game'); } }} onHow={() => setPanel('how')} />{panel === 'how' && <HowTo onClose={() => setPanel(null)} />}</>;
  if (screen === 'loading') return <div className="loading-screen"><div><span className="ankh">☥</span>CROSSING THE RIVER OF TIME…</div></div>;


  return <div id="game-shell">
    <div id="game-container" aria-label="History Legends playable game world" />
    <div className="ui-layer">
      <div className="hud">
        <div className="hud-left"><div className="level-seal">{save.player.level}</div><div><div className="hud-name">HISTORY LEGENDS</div><div className="hud-location">{location.place} · {location.room}</div><div className="xp-track"><span style={{ width: `${save.player.xp / xpForLevel(save.player.level) * 100}%` }} /></div></div></div>
        <div className="hud-actions"><div className="coin-pill">𓋞 {save.player.coins}</div><button className="icon-btn" onClick={() => setPanel('quests')} title="Quest Journal" aria-label="Quest Journal">📜{!save.completedQuests.length && <span className="notification-dot" />}</button><button className="icon-btn" onClick={() => setPanel('characters')} title="Legends" aria-label="Character Collection">👥</button><button className="icon-btn" onClick={() => setPanel('inventory')} title="Satchel" aria-label="Inventory">🎒</button><button className="icon-btn" onClick={() => setPanel('worlds')} title="World Map" aria-label="World Map">🗺️</button></div>
      </div>
      {activeQuest && !announcement && <div className="quest-tracker"><div className="eyebrow">Current Quest</div><h3>{activeQuest.icon} {activeQuest.title}</h3><div className={`quest-line ${(save.questProgress[activeQuest.id] || 0) >= activeQuest.target ? 'done' : ''}`}><span>◆</span><span>{activeQuest.text}</span><b>{Math.min(activeQuest.target, save.questProgress[activeQuest.id] || 0)}/{activeQuest.target}</b></div></div>}
      {announcement && <div className="location-toast" key={announcement.key}><div className="eyebrow">{announcement.place}</div><h2>{announcement.room}</h2><p>ANCIENT WORLD · 2650 BCE</p></div>}
      <ToastStack toasts={toasts} />
      <InteractionCard selected={selected} onClose={() => setSelected(null)} onAction={obj => controller.interact(obj)} />
      <Dialog key={dialog ? `${dialog.speaker}-${dialog.lines?.[0] || dialog.text || ''}` : 'none'} dialog={dialog} onClose={() => setDialog(null)} />
      <TouchControls joystickRef={joystick} selected={selected} onAction={() => { if (selectedRef.current) controller.interact(selectedRef.current); else toast('Explore', 'Walk near an object or tap it to interact.'); }} />
      {panel === 'quests' && <QuestPanel save={save} onClose={() => setPanel(null)} />}
      {panel === 'characters' && <CharacterPanel save={save} onClose={() => setPanel(null)} onParty={toggleParty} onInspect={character => setPanel({ type: 'character', character })} />}
      {panel?.type === 'character' && <CharacterDetail character={panel.character} save={save} onBack={() => setPanel('characters')} onClose={() => setPanel(null)} onParty={toggleParty} />}
      {panel === 'worlds' && <WorldsPanel save={save} onClose={() => setPanel(null)} />}
      {panel === 'inventory' && <InventoryPanel save={save} onClose={() => setPanel(null)} />}
      {panel === 'market' && <MarketPanel save={save} onClose={() => setPanel(null)} onBuy={buyItem} onSell={sellItem} />}
      {panel === 'quiz' && <QuizPanel onClose={() => setPanel(null)} onCorrect={() => { setSave(s => { let next = { ...s, counters: { ...s.counters, quiz: (s.counters.quiz || 0) + 1 } }; const count = next.counters.quiz; next.questProgress = { ...s.questProgress, scholar: Math.min(5, count) }; next = completeQuestCheck('scholar', next); return next; }); reward(25, 10, 'Correct Answer'); setTimeout(() => recruitCheck(), 100); }} />}
      {panel?.type === 'sequence-puzzle' && <SequencePuzzle config={panel.config} onClose={() => setPanel(null)} onSolve={() => {
        setFlag(panel.flag === 'pyramid-stars' ? 'pyramid-puzzle' : 'karnak-offering-puzzle');
        reward(100, 60, 'Ancient Puzzle Solved');
        setPanel(null);
        toast('Mechanism Activated', panel.flag === 'pyramid-stars' ? 'A counterweight moves above the King’s Chamber.' : 'The sacred lake drains, revealing a submerged cache.', 'reward');
      }} />}
      {panel === 'timeline' && <TimelinePuzzle onClose={() => setPanel(null)} onSolve={() => {
        setFlag('timeline-complete'); reward(140, 80, 'Timeline Restored'); setPanel(null); setTimeout(() => recruitCheck(), 150);
        toast('River of Time Restored', 'The Amarna fragment resonates. A new legend may answer your call.', 'reward');
      }} />}
      {battle && <BattlePanel encounterId={battle} save={save} onClose={() => setBattle(null)} onWin={handleBattleWin} />}
    </div>
  </div>;
}