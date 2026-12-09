import {createGame} from "./core/Game.js";
const canvas=document.querySelector("#world-canvas");
const status=document.querySelector("#loading-status");
const game=createGame({canvas});
game.start().catch(error=>{console.error(error);if(status)status.textContent="Không tải được assets: "+error.message;});
