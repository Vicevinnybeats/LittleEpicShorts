// lf04 "You're stuck in a cable car for 100 days. The snow never stops." 1920x1080, 24 fps
import { SHOTS, TOTAL as TT, solve, finish, FPS } from './engine.js';
import './ch01.js'; import './ch02.js'; import './ch03.js'; import './ch04.js'; import './ch05.js'; import './ch06.js'; import './ch07.js'; import './ch08.js'; import './ch09.js'; import './ch10.js';
finish();
const TOTAL = Math.round(TT() * FPS); export { SHOTS, TOTAL, solve, FPS };
