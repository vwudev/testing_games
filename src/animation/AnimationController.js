export class AnimationController {
  constructor(clip){this.clip=clip;this.elapsed=0;this.finished=false;}
  set(clip){if(this.clip!==clip){this.clip=clip;this.elapsed=0;this.finished=false;}}
  update(dt){
    if(!this.clip||this.finished)return;
    this.elapsed+=dt;
    const total=this.clip.frameCount/this.clip.fps;
    if(!this.clip.loop&&this.elapsed>=total){this.elapsed=total;this.finished=true;}
  }
  get frame(){
    if(!this.clip)return 0;
    const raw=Math.floor(this.elapsed*this.clip.fps);
    return this.clip.loop?raw%this.clip.frameCount:Math.min(raw,this.clip.frameCount-1);
  }
}
