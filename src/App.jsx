import { useCallback, useState } from 'react';
import LoginScreen from './screens/LoginScreen.jsx';
import LobbyScreen from './screens/LobbyScreen.jsx';
import HeroScreen from './screens/HeroScreen.jsx';
import DeckScreen from './screens/DeckScreen.jsx';
import SummonScreen from './screens/SummonScreen.jsx';
import ShopScreen from './screens/ShopScreen.jsx';
import MissionScreen from './screens/MissionScreen.jsx';
import BattleScreen from './screens/BattleScreen.jsx';
import './App.css';

const VIEWPORT_W = 390;
const VIEWPORT_H = 844;

export default function App() {
  const [screen, setScreen] = useState('login');

  const go = useCallback((next) => setScreen(next), []);

  return (
    <div className="app-shell">
      <div
        className="app-viewport"
        style={{ width: VIEWPORT_W, height: VIEWPORT_H }}
      >
        {screen === 'login' && <LoginScreen onEnter={() => go('lobby')} />}
        {screen === 'lobby' && (
          <LobbyScreen
            onHero={() => go('hero')}
            onDeck={() => go('deck')}
            onSummon={() => go('summon')}
            onShop={() => go('shop')}
            onMission={() => go('mission')}
            onBattle={() => go('battle')}
          />
        )}
        {screen === 'hero' && <HeroScreen onBack={() => go('lobby')} />}
        {screen === 'deck' && <DeckScreen onBack={() => go('lobby')} />}
        {screen === 'summon' && <SummonScreen onBack={() => go('lobby')} />}
        {screen === 'shop' && <ShopScreen onBack={() => go('lobby')} />}
        {screen === 'mission' && (
          <MissionScreen
            onBack={() => go('lobby')}
            onStartBattle={() => go('battle')}
          />
        )}
        {screen === 'battle' && <BattleScreen onExit={() => go('lobby')} />}
      </div>
    </div>
  );
}
