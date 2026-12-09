import { CompassCollimatorGame } from './game.js';

const canvas = document.getElementById('game-canvas');
const game = new CompassCollimatorGame(canvas);

window.__compassCollimator = game;
game.start();
