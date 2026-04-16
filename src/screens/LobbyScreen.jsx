import './Screen.css';

export default function LobbyScreen({
  onHero,
  onDeck,
  onSummon,
  onShop,
  onMission,
  onBattle,
}) {
  return (
    <div className="screen">
      <header className="screen-header">
        <h1 className="title">로비</h1>
      </header>
      <div className="screen-body grid-2">
        <button type="button" className="btn" onClick={onHero}>
          영웅
        </button>
        <button type="button" className="btn" onClick={onDeck}>
          덱
        </button>
        <button type="button" className="btn" onClick={onSummon}>
          소환
        </button>
        <button type="button" className="btn" onClick={onShop}>
          상점
        </button>
        <button type="button" className="btn" onClick={onMission}>
          미션
        </button>
        <button type="button" className="btn primary" onClick={onBattle}>
          전투
        </button>
      </div>
    </div>
  );
}
