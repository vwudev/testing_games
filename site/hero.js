/* Placeholder hero: đảo isometric vẽ bằng code (chưa cần assets). */
(function(){'use strict';
var cv=document.getElementById('hero-canvas');if(!cv)return;
var g=cv.getContext('2d',{alpha:false}),S=3,W=0,H=0,N=0,map=[],best=[0,0],raf=0,on=false,T0=performance.now();
var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
var SKY=['#0b1220','#10192e','#16213c','#1f2a4c','#2e3458','#45406a','#6a4a78','#9a5a7e','#c9707a'];
var SEA=['#2b5a78','#234d6a','#1c4059','#163449','#102a3a','#0c2030'];
var C={g:['#5fbf5a','#56b552','#8a5a3a','#6e452c'],s:['#e8d08a','#e0c47c','#c4a766','#a68a52'],r:['#9aa5b5','#8d98a9','#6b7587','#566073']};
function rnd(i,j){var h=Math.imul(i+101,374761393)^Math.imul(j+57,668265263);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}
function build(){map=[];var c=(N-1)/2,m=-9,i,j,v;
  for(j=0;j<N;j++){map[j]=[];for(i=0;i<N;i++){
    v=1-Math.hypot(i-c,j-c)/(N/2)+(rnd(i,j)-.5)*.25+Math.sin(i*.7)*.06+Math.cos(j*.6)*.06;
    map[j][i]=v<.2?null:{e:v<.62?1:v<.8?2:3,k:v<.32?'s':v<.8?'g':'r'};
    if(v>m){m=v;best=[i,j]}}}}
function size(){var w=innerWidth,n=w<760?11:15;S=w<1100?2:w>1700?4:3;W=Math.ceil(w/S);H=Math.ceil(innerHeight/S);cv.width=W;cv.height=H;if(n!==N){N=n;build()}}
function tile(x,y,c,e,alt){var h=e*3+2,d,r,f;
  g.fillStyle=c[2];for(d=0;d<8;d++)g.fillRect(x-1-d,y+8-(d>>1),1,h);
  g.fillStyle=c[3];for(d=0;d<8;d++)g.fillRect(x+d,y+8-(d>>1),1,h);
  g.fillStyle=alt?c[1]:c[0];for(r=0;r<8;r++){f=r<4?(r+1)*2:(8-r)*2;g.fillRect(x-f,y+r,f*2,1)}}
function tree(x,y,t,i){var s=Math.round(Math.sin(t*1.5+i)*.6);
  g.fillStyle='#6b4426';g.fillRect(x-1,y-3,2,4);
  g.fillStyle='#2f8f4a';g.fillRect(x-3,y-6,7,2);g.fillRect(x-2+s,y-8,5,2);
  g.fillStyle='#4db35c';g.fillRect(x-1+s,y-10,3,2)}
function crystal(x,y,t){var p=.5+.5*Math.sin(t*2),b=Math.round(Math.sin(t*2)),k=y-14+b;
  g.globalAlpha=.12+.18*p;g.fillStyle='#5ee0d0';g.fillRect(x-8,k-2,16,18);g.fillRect(x-5,k-4,10,22);g.globalAlpha=1;
  g.fillStyle='#5ee0d0';g.fillRect(x-1,k,2,1);g.fillRect(x-2,k+1,4,1);g.fillRect(x-3,k+2,6,5);g.fillRect(x-2,k+7,4,1);g.fillRect(x-1,k+8,2,1);
  g.fillStyle='#c8fff5';g.fillRect(x-2,k+2,1,3);g.fillStyle='#2aa59a';g.fillRect(x+1,k+3,2,4)}
function frame(now){var t=(now-T0)/1000,nar=innerWidth<760,ox=Math.round(nar?W/2:W*.68),mid=nar?H*.27:H*.5,
  oy=Math.round(mid-(N-1)*4-6),hz=Math.round(mid-30),i,j,s,bh=Math.ceil(hz/SKY.length),sh=Math.ceil((H-hz)/SEA.length),m;
  for(i=0;i<SKY.length;i++){g.fillStyle=SKY[i];g.fillRect(0,i*bh,W,bh+1)}
  g.fillStyle='#fff';for(i=0;i<50;i++){g.globalAlpha=.3+.7*Math.abs(Math.sin(t*1.2+i));g.fillRect((rnd(i,1)*W)|0,(rnd(i,2)*hz*.8)|0,1,1)}
  g.globalAlpha=1;m=Math.round(W*.86);g.fillStyle='#ffe9b0';g.fillRect(m-4,hz*.3-6,8,12);g.fillRect(m-6,hz*.3-4,12,8);
  for(i=0;i<SEA.length;i++){g.fillStyle=SEA[i];g.fillRect(0,hz+i*sh,W,sh+1)}
  g.fillStyle='#9fd8ff';for(i=0;i<45;i++){g.globalAlpha=Math.max(0,Math.sin(t*1.5+i*1.7))*.6;g.fillRect((rnd(i,7)*W)|0,(hz+2+rnd(i,8)*(H-hz-2))|0,3,1)}
  g.globalAlpha=1;
  for(s=0;s<2*N-1;s++)for(i=Math.max(0,s-N+1);i<=Math.min(s,N-1);i++){j=s-i;var c=map[j][i];if(!c)continue;
    var x=ox+(i-j)*8,y=oy+s*4-c.e*3;tile(x,y,C[c.k],c.e,(i+j)&1);
    if(i===best[0]&&j===best[1])crystal(x,y+4,t);
    else if(c.k==='g'&&rnd(i,j)>.78)tree(x,y+4,t,i)}}
function loop(n){frame(n);raf=requestAnimationFrame(loop)}
addEventListener('resize',function(){if(on){size();if(still)frame(T0)}});
window.PWHero={start:function(){if(on)return;on=true;size();still?frame(T0):raf=requestAnimationFrame(loop)},stop:function(){on=false;cancelAnimationFrame(raf)}};
})();
