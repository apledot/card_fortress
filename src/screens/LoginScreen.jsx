import './Screen.css';

export default function LoginScreen({ onEnter }) {
  return (
    <div className="screen">
      <header className="screen-header">
        <h1 className="title">Card Fortress</h1>
        <p className="subtitle">모바일 카드 디펜스</p>
      </header>
      <div className="screen-body center">
        <button type="button" className="btn primary" onClick={onEnter}>
          입장
        </button>
      </div>
    </div>
  );
}
