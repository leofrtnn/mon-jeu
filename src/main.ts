import './ui/styles.css';
import { initApp, go } from './ui/app';
import './ui/screens/onboarding';
import './ui/screens/home';
import './ui/screens/team';
import './ui/screens/training';
import './ui/screens/recruit';
import './ui/screens/matches';
import './ui/screens/ranking';
import { load, getState } from './core/state';
import { setSoundEnabled } from './game/sound';

const app = document.getElementById('app')!;
initApp(app);

const saved = load();
if (saved) {
  setSoundEnabled(getState().settings.sound);
  go({ name: 'home' }, false);
} else {
  go({ name: 'onboarding' }, false);
}

// Prevent pinch-zoom / double-tap zoom on iOS Safari.
document.addEventListener('gesturestart', (e) => e.preventDefault());
