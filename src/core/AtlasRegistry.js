export class AtlasRegistry {
  constructor(data){this.data=data;}
  animation(category,name){return this.data.atlases?.[category]?.[name] || null;}
  staticSprite(category,name){const atlas=this.data.static?.[category];const sprite=atlas?.sprites?.[name];return atlas&&sprite?{image:atlas.image,...sprite}:null;}
}
