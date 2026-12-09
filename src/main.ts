import './style.css';
import { HEIGHT, WIDTH } from './core/config';
import { Game } from './game/game';

const canvas = document.querySelector<HTMLCanvasElement>('#game');
if (!canvas) throw new Error('页面缺少 #game 画布');

canvas.width = WIDTH;
canvas.height = HEIGHT;

new Game(canvas).start();