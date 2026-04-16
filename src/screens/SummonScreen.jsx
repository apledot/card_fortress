import './Screen.css';

export default function SummonScreen({ onBack }) {
  return (
    <div className="screen">
      <header className="screen-header row">
        <button type="button" className="btn ghost" onClick={onBack}>
          ← 뒤로
        </button>
        <h1 className="title shrink">소환</h1>
      </header>
      <div className="screen-body">
        <p className="muted">가챠·소환 UI 자리입니다.</p>
      </div>
    </div>
  );
}
