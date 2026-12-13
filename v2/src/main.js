import {Game} from './game.js';
const canvas=document.getElementById('world');
try{new Game(canvas);}catch(error){console.error(error);const toast=document.getElementById('toast');toast.textContent='Не удалось запустить 3D-мир: '+error.message;toast.classList.add('show');}
