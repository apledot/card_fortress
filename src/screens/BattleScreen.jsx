import { useCallback, useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import BattleScene from '../game/BattleScene.js';
import UIScene from '../game/UIScene.js';
import './BattleScreen.css';

const W = 390;
const H = 844;

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function HpBar({ current, max, color, label }) {
  const pct = Math.max(0, (current / max) * 100);
  return (
    <div className="hp-bar-wrap">
      <span className="hp-bar-label">{label}</span>
      <div className="hp-bar-track">
        <div className="hp-bar-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="hp-bar-text">{current}/{max}</span>
    </div>
  );
}

function ManaBar({ current, max }) {
  return (
    <div className="mana-bar-wrap">
      <span className="mana-bar-label">MANA</span>
      <div className="mana-segments">
        {Array.from({ length: max }, (_, i) => (
          <div key={i} className={`mana-seg ${i < current ? 'active' : ''}`} />
        ))}
      </div>
      <span className="mana-bar-text">{current}/{max}</span>
    </div>
  );
}

function CardHand({ hand, mana, onPlay }) {
  return (
    <div className="card-hand">
      {hand.map((card, i) => {
        const canPlay = mana >= card.cost;
        return (
          <button
            key={`${card.id}-${i}`}
            className={`card-slot ${canPlay ? 'playable' : 'disabled'}`}
            style={{ borderColor: card.color }}
            onClick={() => canPlay && onPlay(i)}
          >
            <div className="card-cost" style={{ background: card.color }}>{card.cost}</div>
            <div className="card-name">{card.name}</div>
            <div className="card-desc">{card.description}</div>
          </button>
        );
      })}
    </div>
  );
}

export default function BattleScreen({ onExit }) {
  const hostRef = useRef(null);
  const gameRef = useRef(null);
  const sceneRef = useRef(null);
  const [state, setState] = useState(null);

  useEffect(() => {
    const parent = hostRef.current;
    if (!parent) return;

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent,
      width: W,
      height: H,
      backgroundColor: '#1a0d2e',
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: W,
        height: H,
      },
      scene: [BattleScene, UIScene],
    });

    gameRef.current = game;

    const onReady = (manager) => {
      sceneRef.current = game.scene.getScene('BattleScene');
      setState(manager.getSnapshot());
      manager.on('state', () => setState(manager.getSnapshot()));
    };

    game.events.on('battle-ready', onReady);

    return () => {
      game.events.off('battle-ready', onReady);
      game.destroy(true);
      gameRef.current = null;
      sceneRef.current = null;
    };
  }, []);

  const handlePlayCard = useCallback((index) => {
    sceneRef.current?.playCardFromUI(index);
  }, []);

  const handlePause = useCallback(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (scene.manager.paused) {
      scene.resumeBattle();
    } else {
      scene.pauseBattle();
    }
  }, []);

  if (!state) {
    return (
      <div className="battle-screen">
        <div ref={hostRef} className="battle-canvas-host" />
        <div className="battle-loading">로딩 중...</div>
      </div>
    );
  }

  return (
    <div className="battle-screen">
      <div ref={hostRef} className="battle-canvas-host" />

      {/* Top HUD */}
      <div className="battle-hud-top">
        <div className="hud-wave">WAVE {state.wave}/{state.maxWaves}</div>
        <div className="hud-timer">{formatTime(state.timer)}</div>
        <button type="button" className="hud-pause" onClick={handlePause}>
          {state.paused ? '▶' : '⏸'}
        </button>
        <button type="button" className="battle-exit-btn" onClick={onExit}>
          나가기
        </button>
      </div>

      {/* HP & Mana overlay */}
      <div className="battle-hud-mid">
        <HpBar current={state.heroHp} max={state.heroMaxHp} color="#44aaff" label="HERO" />
        <HpBar
          current={state.castleHp}
          max={state.castleMaxHp}
          color={state.castleShielded ? '#66ddff' : '#ff6644'}
          label={state.castleShielded ? 'CASTLE 🛡' : 'CASTLE'}
        />
        <ManaBar current={state.mana} max={state.maxMana} />
      </div>

      {/* Bottom: Cards + deck info */}
      <div className="battle-hud-bottom">
        <CardHand hand={state.hand} mana={state.mana} onPlay={handlePlayCard} />
        <div className="deck-info">
          <span className="deck-count">덱: {state.deckCount}</span>
          <span className="discard-count">버림: {state.discardCount}</span>
        </div>
      </div>

      {/* Battle over overlay */}
      {state.battleOver && (
        <div className="battle-result-overlay">
          <div className="battle-result-box">
            <h2>{state.result === 'win' ? '승리!' : '패배...'}</h2>
            <p>{state.result === 'win' ? `${state.maxWaves}웨이브 클리어!` : '성벽이 파괴되었습니다'}</p>
            <button type="button" className="result-exit-btn" onClick={onExit}>
              로비로 돌아가기
            </button>
          </div>
        </div>
      )}

      {/* Pause overlay */}
      {state.paused && !state.battleOver && (
        <div className="battle-pause-overlay" onClick={handlePause}>
          <div className="pause-text">일시정지</div>
          <div className="pause-sub">탭하여 재개</div>
        </div>
      )}
    </div>
  );
}
