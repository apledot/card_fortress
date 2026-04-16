import './Screen.css';

export default function ShopScreen({ onBack }) {
  return (
    <div className="screen">
      <header className="screen-header row">
        <button type="button" className="btn ghost" onClick={onBack}>
          ← 뒤로
        </button>
        <h1 className="title shrink">상점</h1>
      </header>
      <div className="screen-body">
        <p className="muted">재화·패키지 상점 UI 자리입니다.</p>
      </div>
    </div>
  );
}
