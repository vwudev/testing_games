export class AssetManager {
  constructor(){ this.images = new Map(); this.json = new Map(); }
  async loadJSON(url){
    if(this.json.has(url)) return this.json.get(url);
    const res=await fetch(url); if(!res.ok) throw new Error(`JSON ${res.status}: ${url}`);
    const value=await res.json(); this.json.set(url,value); return value;
  }
  async loadImage(url){
    if(this.images.has(url)) return this.images.get(url);
    const image=await new Promise((resolve,reject)=>{
      const img=new Image(); img.onload=()=>resolve(img); img.onerror=()=>reject(new Error(`Image failed: ${url}`)); img.src=url;
    });
    this.images.set(url,image); return image;
  }
  async loadAnimationAtlas(indexUrl){
    const index=await this.loadJSON(indexUrl);
    const result={index,atlases:{},static:{}};
    for(const [id,path] of Object.entries(index.atlases)){
      const url=new URL(path,indexUrl).href;
      const meta=await this.loadJSON(url);
      if(id==="static"){
        for(const [category,atlas] of Object.entries(meta)){
          const imageUrl=new URL(atlas.image,url).href;
          result.static[category]={image:await this.loadImage(imageUrl),sprites:atlas.sprites};
        }
      }else{
        const base=new URL(".",url).href;
        for(const [name,clip] of Object.entries(meta.animations)){
          const imageUrl=new URL(clip.src,url).href;
          clip.image=await this.loadImage(imageUrl);
          clip.frameWidth=clip.image.width/clip.columns;
          clip.frameHeight=clip.image.height/clip.rows;
          result.atlases[id] ||= {};
          result.atlases[id][name]=clip;
        }
      }
    }
    return result;
  }
}
