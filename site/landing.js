(function(){'use strict';
var D=document,R=D.documentElement,cfg=window.PW_SITE||{},$=function(s){return D.querySelector(s)},
  $$=function(s){return Array.prototype.slice.call(D.querySelectorAll(s))},
  toastEl=$('#toast'),tt=0;

function bind(k,v){$$('[data-bind="'+k+'"]').forEach(function(e){e.textContent=v})}
function href(k,u){$$('[data-href="'+k+'"]').forEach(function(a){
  if(u){a.href=u;a.target='_blank';a.rel='noopener noreferrer';a.classList.remove('is-disabled');a.removeAttribute('aria-disabled');a.removeAttribute('tabindex')}
  else{a.removeAttribute('href');a.classList.add('is-disabled');a.setAttribute('aria-disabled','true');a.tabIndex=-1}})}
function toast(msg){toastEl.textContent=msg;toastEl.hidden=false;clearTimeout(tt);tt=setTimeout(function(){toastEl.hidden=true},6000)}

/* GitHub: ưu tiên config.js, nếu trống thì tự nhận diện từ owner.github.io/repo */
function repoInfo(){var g=cfg.github||{},o=g.owner,r=g.repo,m=/^([a-z0-9-]+)\.github\.io$/i.exec(location.hostname),auto=false;
  if((!o||!r)&&m){var seg=location.pathname.split('/')[1];o=o||m[1];r=r||(seg&&!/\.html?$/.test(seg)&&seg!=='app'?seg:m[1]+'.github.io');auto=true}
  return o&&r?{o:o,r:r,b:g.branch||'main',auto:auto}:null}

function fill(){
  var a=cfg.author||{},ri=repoInfo(),base=ri&&'https://github.com/'+ri.o+'/'+ri.r;
  bind('vtag','v'+(cfg.version||'0.0.0'));bind('stage',cfg.stage||'Pre-alpha');bind('build',cfg.build||'–');
  bind('author',a.name||(ri?ri.o:'Chưa cập nhật'));
  if(ri){bind('repo',ri.o+'/'+ri.r);bind('branch',ri.b);bind('ghhint',ri.auto?'Tự nhận diện từ địa chỉ GitHub Pages.':'')}
  else bind('ghhint','Chưa biết repo: điền github.owner / github.repo trong app/config.js (hoặc deploy lên GitHub Pages để tự nhận).');
  href('repo',base);href('issues',base&&base+'/issues');href('releases',base&&base+'/releases');
  var rm=cfg.roadmap||[],ol=$('#roadmap-list'),done=0,lbl={done:'XONG',doing:'ĐANG LÀM',todo:'CHỜ'};
  rm.forEach(function(it){var li=D.createElement('li'),sp=D.createElement('span'),b=D.createElement('b');
    li.className=it.s;sp.textContent=it.t;b.textContent=lbl[it.s]||lbl.todo;li.appendChild(sp);li.appendChild(b);ol.appendChild(li);if(it.s==='done')done++});
  $('#bar-fill').style.width=(rm.length?done/rm.length*100:0)+'%';
  $('#bar-text').textContent=done+'/'+rm.length+' hạng mục hoàn thành';
}

/* Chuyển hướng: ?play=1 -> vào thẳng game; ?from=/đường-dẫn-lỗi (từ 404.html) -> báo đã về trang chính */
(function(){var q=new URLSearchParams(location.search),from=q.get('from'),play=q.get('play');
  if(play!==null&&play!=='0'){q.delete('play');var u=new URL('./app/index.html',location.href);u.search=q.toString();u.hash=location.hash;location.replace(u.href);return}
  if(from===null)return;
  q.delete('from');history.replaceState(null,'',location.pathname+(q.toString()?'?'+q:'')+location.hash);
  toast('Không tìm thấy “'+from.slice(0,60)+'”. Đã đưa bạn về trang chính.')})();

fill();PWHero.start();
})();
