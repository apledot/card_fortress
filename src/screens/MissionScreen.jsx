import './Screen.css';

export default function MissionScreen({ onBack, onStartBattle }) {
  return (
    <div className="screen">
      <header className="screen-header row">
        <button type="button" className="btn ghost" onClick={onBack}>
          ← 뒤로
        </button>
        <h1 className="title shrink">미션</h1>
      </header>
      <div className="screen-body">
        <p className="muted">스테이지·보상 선택 UI 자리입니다.</p>
        <button type="button" className="btn primary mt" onClick={onStartBattle}>
          전투 시작
        </button>
      </div>
    </div>
  );
}
