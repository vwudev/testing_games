export class SpriteRenderer {
  constructor(ctx){this.ctx=ctx;this.pixelRatio=1;}
  drawClip(clip,frame,x,y,scale=1,flipX=false,alpha=1){
    if(!clip?.image)return;
    const c=this.ctx, col=frame%clip.columns, row=Math.floor(frame/clip.columns);
    const sx=Math.floor(col*clip.frameWidth), sy=Math.floor(row*clip.frameHeight);
    const sw=Math.ceil(clip.frameWidth), sh=Math.ceil(clip.frameHeight);
    const dw=clip.frameWidth*scale, dh=clip.frameHeight*scale;
    c.save();c.globalAlpha=alpha;
    if(flipX){c.translate(x+dw/2,y);c.scale(-1,1);c.drawImage(clip.image,sx,sy,sw,sh,-dw/2,0,dw,dh);}
    else c.drawImage(clip.image,sx,sy,sw,sh,x-dw/2,y,dw,dh);
    c.restore();
  }
  drawStatic(sprite,x,y,w,h){
    if(!sprite)return;
    this.ctx.drawImage(sprite.image,sprite.srcX,sprite.srcY,sprite.width,sprite.height,x-w/2,y-h,w,h);
  }
}
