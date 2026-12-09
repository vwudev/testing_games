import {AssetManager} from "./AssetManager.js";
import {AtlasRegistry} from "./AtlasRegistry.js";
import {AnimationController} from "../animation/AnimationController.js";
import {SpriteRenderer} from "../render/SpriteRenderer.js";

export function createGame({canvas}){
  const ctx=canvas.getContext("2d",{alpha:false});
  const assets=new AssetManager(); let running=false, raf=0, last=0, data, registry, renderer;
  const keys=new Set(), state={x:0,z:0,walk:false,dir:0,mode:"idle",time:0};
  const keydown=e=>{if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key))e.preventDefault();keys.add(e.key.toLowerCase());};
  const keyup=e=>keys.delete(e.key.toLowerCase());
  const bindTouch=()=>document.querySelectorAll("#mobile-controls [data-key]").forEach(btn=>{const k=btn.dataset.key;const down=e=>{e.preventDefault();keys.add(k);};const up=e=>{e.preventDefault();keys.delete(k);};btn.addEventListener("pointerdown",down);btn.addEventListener("pointerup",up);btn.addEventListener("pointercancel",up);btn.addEventListener("pointerleave",up);});
  const resize=()=>{const dpr=Math.min(devicePixelRatio||1,2),w=canvas.clientWidth,h=canvas.clientHeight;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);};
  let playerAnim, finnAnim, fishAnim, vfxAnim;
  function drawGround(w,h){
    ctx.fillStyle="#172c2c";ctx.fillRect(0,0,w,h);
    const cx=w/2,cy=h*.56,step=44;
    for(let z=-12;z<13;z++)for(let x=-18;x<19;x++){
      const px=cx+(x-z)*step,py=cy+(x+z)*step*.48;
      ctx.beginPath();ctx.moveTo(px,py-step*.48);ctx.lineTo(px+step,py);ctx.lineTo(px,py+step*.48);ctx.lineTo(px-step,py);ctx.closePath();
      ctx.fillStyle=((x+z)&1)?"#29443b":"#2d4b40";ctx.fill();
      ctx.strokeStyle="rgba(130,170,125,.12)";ctx.stroke();
    }
  }
  function render(){
    const w=canvas.clientWidth,h=canvas.clientHeight;drawGround(w,h);
    const cx=w/2,cy=h*.56;
    const world=(x,z)=>({x:cx+(x-z)*44,y:cy+(x+z)*21});
    const oak=registry.staticSprite("world","tree_oak");
    const bush=registry.staticSprite("world","bush_berry");
    const rock=registry.staticSprite("world","rock_boulder");
    const p=world(state.x,state.z);
    if(oak)renderer.drawStatic(oak,cx-210,cy-110,112,116);
    if(bush)renderer.drawStatic(bush,cx+190,cy-55,58,56);
    if(rock)renderer.drawStatic(rock,cx+230,cy+55,54,52);
    const finn=world(-2,1);
    renderer.drawClip(finnAnim.clip,finnAnim.frame,finn.x,finn.y-66,0.62);
    renderer.drawClip(fishAnim.clip,fishAnim.frame,cx+210,cy+145,0.42);
    const pf=state.walk?(playerAnim.clip===registry.animation("player","run_8dir")?((state.dir*4)+(playerAnim.frame%4)):((state.dir*3)+(playerAnim.frame%3))):playerAnim.frame;
    renderer.drawClip(playerAnim.clip,pf,p.x,p.y-126,0.72,state.dir===2||state.dir===3);
    if(vfxAnim.clip&&vfxAnim.elapsed< vfxAnim.clip.frameCount/vfxAnim.clip.fps)
      renderer.drawClip(vfxAnim.clip,vfxAnim.frame,p.x,p.y-80,.48);
    // top HUD
    ctx.fillStyle="rgba(9,18,22,.78)";ctx.fillRect(14,14,Math.min(330,w-28),54);
    ctx.fillStyle="#e8f3e7";ctx.font="600 14px system-ui";ctx.fillText("PIXEL WORLD  ·  P12.1",28,36);
    ctx.fillStyle="#a9c7b3";ctx.font="12px system-ui";ctx.fillText("WASD / phím mũi tên để di chuyển",28,55);
  }
  function tick(now){
    if(!running)return;
    const dt=Math.min((now-last)/1000||0,.05);last=now;
    const dx=(keys.has("d")||keys.has("arrowright")?1:0)-(keys.has("a")||keys.has("arrowleft")?1:0);
    const dz=(keys.has("s")||keys.has("arrowdown")?1:0)-(keys.has("w")||keys.has("arrowup")?1:0);
    state.walk=!!(dx||dz);
    if(state.walk){const len=Math.hypot(dx,dz);state.x+=dx/len*dt*(keys.has("shift")?3.6:2.4);state.z+=dz/len*dt*(keys.has("shift")?3.6:2.4);const dirs=[[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1],[1,0],[1,1]];state.dir=dirs.findIndex(([a,b])=>a===Math.sign(dx)&&b===Math.sign(dz));if(state.dir<0)state.dir=dz>0?0:4;}
    const clip=registry.animation("player",state.walk?"walk_8dir":"idle");
    playerAnim.set(clip);playerAnim.update(dt);finnAnim.update(dt);fishAnim.update(dt);vfxAnim.update(dt);
    if(state.walk&&Math.floor(now/220)!==Math.floor((now-dt*1000)/220)){}
    render();raf=requestAnimationFrame(tick);
  }
  async function start(){
    if(running)return;
    const indexUrl=new URL("../../assets/metadata/index.json",import.meta.url).href;
    data=await assets.loadAnimationAtlas(indexUrl);registry=new AtlasRegistry(data);renderer=new SpriteRenderer(ctx);
    playerAnim=new AnimationController(registry.animation("player","idle"));
    finnAnim=new AnimationController(registry.animation("npc_angler_finn","idle"));
    fishAnim=new AnimationController(registry.animation("creatures_fish","amber_swim"));
    vfxAnim=new AnimationController(registry.animation("vfx","sparkle_burst"));
    // one-shot visual feedback on interaction
    window.addEventListener("keydown",keydown);window.addEventListener("keyup",keyup);bindTouch();
    window.addEventListener("resize",resize);resize();running=true;last=performance.now();raf=requestAnimationFrame(tick);
    const hint=document.querySelector("#loading-status");if(hint)hint.remove();
  }
  function stop(){running=false;cancelAnimationFrame(raf);window.removeEventListener("keydown",keydown);window.removeEventListener("keyup",keyup);window.removeEventListener("resize",resize);}
  return {start,stop};
}
