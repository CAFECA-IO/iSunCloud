'use strict';
// Runs from file:// with no network or account access. All user choices live in memory.
const $ = id => document.getElementById(id);
const main = $('main');
const topics = {
  home:['網路總覽',''],
  join:['加入網路','將電腦設為 Runner，選擇分享時段與資源。這個示範不會讀取你的裝置。'],
  network:['全球節點','依洲別或地點探索節點分布，點選名單或地球上的光點，比較各地資源。'],
  coin:['算力幣 BOLT','分享資源取得 BOLT，再用 BOLT 租用其他主機。1 BOLT 代表整個 iSunCloud 算力網路運行 1 秒的費用。'],
  vps:['VPS','建立一台能透過 SSH 登入的虛擬私人伺服器，自行安裝軟體、管理網路與磁碟。'],
  storage:['Storage','建立私有物件儲存空間，保存網站素材、備份或模型檔案，並管理版本與存取權。'],
  deploy:['Deploy','從 GitHub 匯入專案，讓每次推送觸發建置與測試。驗證通過才切換正式網址。'],
  aihub:['AIHub','將資料轉成向量索引與知識圖譜，由教練模型建立訓練素材，再交給 Runner 微調並部署為私有 API。']
};
const ids = Object.keys(topics);
const demoRegions = ['台灣','東京','新加坡','倫敦','紐約'];
const total = (list,field)=>list.reduce((sum,p)=>sum+p[field],0);
const fmt=(n,d=2)=>Number(n).toLocaleString('en-US',{maximumFractionDigits:d});
const when = observedAt.slice(0,16).replace('T',' ')+' UTC';
const allNodes=total(places,'n');
let locationChoice = places.find(p=>p.en==='Taiwan');
let globe = null;
const work = {
  join:{path:'client',mode:'shared',cpu:4,ram:8,disk:120,net:100,gpu:true,schedule:0,status:0},
  vps:{region:0,image:0,key:0,size:1,hours:6,name:'support-api',status:'draft',keep:true},
  storage:{name:'support-assets',region:0,capacity:1,replicas:1,days:7,status:0,version:0,history:0,shared:false},
  deploy:{repo:0,branch:0,source:0,runner:0,status:0},
  aihub:{path:'data',model:1,method:0,budget:30,gate:92,limit:24,status:0,question:0,reply:false,
    dataset:{stage:0,rights:1,example:0,decision:0,onlySearch:false}},
  coin:{supply:100,quantity:1,seconds:3600,fee:10}
};
const esc = str => String(str).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const titleOf = id => topics[id][0];
const link = (id,text,cls='textlink')=>`<a href="#${id}" class="${cls}">${text} ${icon('arrow')}</a>`;
const button = (id,text,cls='primary',symbol='')=>`<button type="button" id="${id}" class="${cls}">${text}${symbol?icon(symbol):''}</button>`;
const act = (id,fn)=>{ if($(id)) $(id).onclick=fn; };
const badge = text=>`<span class="badge">${text}</span>`;
function showInfo(){ $('info').showModal(); }
$('observed').textContent=`資料擷取於 ${when}。以官網公開 API 的 ${fmt(allNodes)} 筆節點為基準，按 ${places.length} 個地點彙總並四捨五入。僅保留統計資料，未保存主機識別資訊。`;
$('sourceHelp').onclick=showInfo;
function menu(open){ $('nav').classList.toggle('open',open);$('menu').setAttribute('aria-expanded',String(open)); }
$('menu').onclick=()=>menu(!$('nav').classList.contains('open'));
document.addEventListener('keydown',e=>{ if(e.key==='Escape') menu(false); });
document.addEventListener('click',e=>{ if(e.target.closest('a') || !e.target.closest('header')) menu(false); });
function stats(list){
  const values=[
    ['server','節點數',total(list,'n'),'個'],
    ['cpu','運算效能',total(list,'f'),'TFLOPS'],
    ['ram','記憶體',total(list,'r'),'GB'],
    ['disk','儲存容量',total(list,'t'),'TB']
  ];
  return `<div class="stats">${values.map(([id,text,n,u])=>`<div class="stat"><div class="inline">${icon(id)}${text}</div><b>${fmt(n)} <span>${u}</span></b></div>`).join('')}</div>`;
}
const caption=()=>`<div class="row caption"><button type="button" id="dataHelp">${icon('info')}官網展示快照 · 含模擬資料，非即時庫存</button><span>${when}</span></div>`;
function planet(){
  return `<div class="planet">
    <canvas id="globe" width="600" height="600" role="img" aria-label="可旋轉的地球，地點以發光標記顯示。也可使用下方按鈕或地點清單。"></canvas>
    <div class="planetTools"><button id="before" aria-label="上一個地點">${icon('left')}</button><button id="after" aria-label="下一個地點">${icon('right')}</button></div>
  </div>`;
}
const ordered = list => [...list].sort((a,b)=>b.n-a.n);
function handlePlanet(listFn,choose) {
  const step=delta=>{
    const list=listFn();
    if(list.length) choose(list[(list.indexOf(locationChoice)+delta+list.length)%list.length]);
  };
  act('before',()=>step(-1));act('after',()=>step(1));
  globe=createGlobe($('globe'),locationChoice,choose);
}
function home(){
  const services = [
    ['vps','租用虛擬主機，自行管理作業系統與應用程式。'],
    ['storage','保存檔案、管理副本，隨時還原歷史版本。'],
    ['deploy','連結 GitHub，從程式碼推送到網站上線。'],
    ['aihub','從資料建庫、微調模型到部署推論 API。']
  ];
  main.innerHTML=`<section class="hero">
    <div class="heroCopy">
      <div class="overline">P2P COMPUTE NETWORK</div>
      <h1>分享閒置算力<br><span>打造你的雲端</span></h1>
      <p>透過區塊鏈串聯世界各地的電腦。把電腦變成 Runner 賺取算力幣 BOLT，或租用算力，部署網站與 AI 服務。</p>
      <div class="actions">${link('join','加入 iSunCloud','primary')}<a class="btn" href="#network">${icon('globe')} 探索全球節點</a></div>
    </div>
    ${planet()}
  </section>
  <section class="statsbox" aria-label="全球節點統計">${stats(places)}
    <div class="row caption"><button type="button" id="dataHelp">${icon('info')}官網展示快照 · 含模擬資料 · ${when}</button>
    <a id="current" aria-live="polite" href="#network"></a></div>
  </section>
  <section class="catalog">
    <div class="row"><h2>選擇雲端服務</h2>${link('coin','試算算力幣')}</div>
    <div class="servicegrid">${services.map(([id,text])=>`<a class="service" data-tone="${id}" href="#${id}">
      <div class="row">${art(id)}<span>↗</span></div><h3>${titleOf(id)}</h3><p>${text}</p></a>`).join('')}</div>
  </section>`;
  function choose(p){
    locationChoice=p;
    globe.focus(p);
    $('current').innerHTML=`${icon('pin')}${p.name} · ${fmt(p.n)} 個節點　查看分布 ${icon('arrow')}`;
  }
  handlePlanet(()=>ordered(places),choose);
  choose(locationChoice); act('dataHelp',showInfo);
}
function shell(id){
  const i=ids.indexOf(id);
  const prev=ids[i-1], next=ids[(i+1)%ids.length];
  const name=['join','coin','network'].includes(id)?titleOf(id):`iSunCloud <span>${titleOf(id)}</span>`;
  main.innerHTML=`<div data-tone="${id}">
    <div class="breadcrumb"><a class="crumb" href="#home">首頁</a>${icon('right')}<span>${titleOf(id)}</span></div>
    <div class="intro">${art(id)}<div><h1>${name}</h1><p>${topics[id][1]}</p></div></div>
    <div id="screen"></div>
    <nav class="bottomnav" aria-label="上下篇"><a href="#${prev}">${icon('left')}${titleOf(prev)}</a><a href="#${next}">接下來　${titleOf(next)} ${icon('right')}</a></nav>
  </div>`;
}
function network(){
  let zone='全球',subset=ordered(places);
  const zones=['全球','亞洲','北美洲','歐洲','南美洲','非洲','大洋洲'];
  const resourceText=[
   ['CPU','運算效能用於比較工作量，無法直接換算成可租的 vCPU 數量。'],
   ['RAM','以 GB 彙總記憶體。部署時還要確認單台主機能否容納整個服務。'],
   ['DISK','儲存容量以 TB 表示。多副本與檔案版本會占用額外空間。'],
   ['Network','頻寬與每月流量決定傳輸上限。官網快照沒有提供這兩項。'],
   ['GPU','訓練與推論需確認卡型與顯示記憶體。快照未提供可用卡數。']
  ];
  $('screen').innerHTML=`<div class="filters" id="zones" aria-label="洲別">${zones.map(z=>`<button type="button" aria-pressed="${z===zone}">${z}</button>`).join('')}</div>
  <section class="statsbox"><div id="regional" aria-live="polite"></div>${caption()}</section>
  <section class="explorer">
    ${planet()}
    <div class="panel">
      <div class="row"><h2 id="regionTitle">地點分布</h2><small id="count"></small></div>
      <div class="fields">
        <label>排序依據<select id="metric"><option value="n">節點數</option><option value="f">效能 TFLOPS</option><option value="r">記憶體 GB</option><option value="t">儲存 TB</option></select></label>
        <label>搜尋地點<input type="search" id="query" placeholder="台灣、Tokyo、New York…" autocomplete="off"></label>
      </div>
      <div class="geoList" id="geoList" aria-label="地點清單"></div>
      <div class="place" id="detail" aria-live="polite"></div>
    </div>
  </section>
  <section class="resourceInfo"><h2>五種可共享資源</h2><div class="resourceKey">${resourceText.map(([name,text])=>`<div><b>${name}</b><p>${text}</p></div>`).join('')}</div>
    <p>統計來自官網展示資料。服務設定頁的地區和規格是獨立示範，不能據此推斷當地有可租庫存。</p>
  </section>`;
  function choose(p){
    locationChoice=p;
    globe.focus(p,subset);
    for (const b of $('geoList').querySelectorAll('button')){
      const chosen=+b.dataset.index===subset.indexOf(p);
      b.setAttribute('aria-pressed',String(chosen));
      if(chosen){
        const outer=$('geoList').getBoundingClientRect(),inner=b.getBoundingClientRect();
        if(inner.bottom>outer.bottom)$('geoList').scrollTop+=inner.bottom-outer.bottom;
        if(inner.top<outer.top)$('geoList').scrollTop-=outer.top-inner.top;
      }
    }
    $('detail').innerHTML=`<div class="row"><h3>${icon('pin')} ${p.name} <small>${p.zone}</small></h3><small>${fmt(p.n)} 個節點 · 全球 ${fmt(p.n/allNodes*100)}%</small></div>
      <div class="fields three">${[['運算 TFLOPS',p.f],['記憶體 GB',p.r],['儲存 TB',p.t]].map(([k,v])=>`<div><small>${k}</small><b>${fmt(v)}</b></div>`).join('')}</div>`;
  }
  function filter(){
    const metric=$('metric').value,q=$('query').value.trim().toLowerCase();
    const group=places.filter(p=>zone==='全球'||p.zone===zone);
    subset=group.filter(p=>(p.name+' '+p.en).toLowerCase().includes(q)).sort((a,b)=>b[metric]-a[metric]);
    $('regionTitle').textContent=zone+'分布';
    $('regional').innerHTML=stats(group);
    $('count').textContent=`顯示 ${subset.length} / ${group.length} 個地點`;
    $('geoList').innerHTML=subset.map((p,i)=>`<button class="geoButton" data-index="${i}" aria-pressed="false"><span>${p.name}<small>${p.zone}</small></span>
       <span class="meter"><i style="width:${100*p[metric]/Math.max(.01,subset[0][metric])}%"></i></span><b>${fmt(p[metric])}</b></button>`).join('');
    if(!subset.length){
      $('geoList').innerHTML='<p class="caption">找不到地點，請改用其他關鍵字或切換洲別。</p>';
      $('detail').innerHTML=button('clear','清除搜尋','quiet');act('clear',()=>{$('query').value='';filter();});
      globe.focus(locationChoice,[]);return;
    }
    for (const b of $('geoList').querySelectorAll('button')) b.onclick=()=>choose(subset[b.dataset.index]);
    choose(subset.includes(locationChoice)?locationChoice:subset[0]);
  }
  handlePlanet(()=>subset,choose);
  $('query').oninput=filter;$('metric').onchange=filter;
  for(const b of $('zones').children) b.onclick=()=>{
    zone=b.textContent;$('query').value='';
    for(const z of $('zones').children)z.setAttribute('aria-pressed',String(z===b));
    filter();
  };
  filter();act('dataHelp',showInfo);
}

// Render each workspace with help alongside the interactive example.
function section(title,content,steps,hint,tag='操作示範'){
  const lastFocus=document.activeElement?.id;
  const previous=$('screen').querySelector('h2')?.textContent;
  $('screen').innerHTML=`<div class="work">
    <section class="panel">
      <div class="sectionTitle row"><h2>${title}</h2>${badge(tag)}</div>
      <div class="stack">${content}</div>
    </section>
    <aside>
      <div class="steps"><h2>操作說明</h2><ol>${steps.map(([name,text])=>`<li><b>${name}</b><p>${text}</p></li>`).join('')}</ol></div>
      ${hint}
    </aside>
  </div>`;
  if (previous && previous!==title) {
    const heading=$('screen').querySelector('h2');
    heading.tabIndex=-1;
    heading.focus({preventScroll:true});
    if(heading.getBoundingClientRect().top<95) $('screen').scrollIntoView({block:'start'});
  } else if(lastFocus && lastFocus!=='main' && $(lastFocus)) $(lastFocus).focus({preventScroll:true});
}
const note=(title,body,symbol='info')=>`<div class="note"><b>${icon(symbol)}${title}</b>${body}</div>`;
const status=(msg,type='')=>`<div class="status ${type}" role="status">${icon(type==='ok'?'check':'info')}<span>${msg}</span></div>`;
const line=(key,val)=>`<div class="labelrow"><span>${key}</span><strong>${val}</strong></div>`;
const lines=items=>`<div class="dataList">${items.map(i=>line(...i)).join('')}</div>`;
const tabs=(id,current,opts)=>`<div class="tabs">${opts.map(([key,label])=>`<button type="button" id="${id}-${key}" aria-pressed="${current===key}">${label}</button>`).join('')}</div>`;
const select=(id,label,options,current)=>`<label>${label}<select id="${id}">${options.map((v,i)=>`<option value="${i}" ${current===i?'selected':''}>${v}</option>`).join('')}</select></label>`;
const field=(id,label,value)=>`<label>${label}<input id="${id}" maxlength="32" value="${esc(value)}" autocomplete="off" spellcheck="false"></label>`;
function range(id,label,value,min,max,unit,step=1){
  return `<label><span class="row"><span>${label}</span><output for="${id}" id="${id}-value">${fmt(value)} ${unit}</output></span>
    <input type="range" min="${min}" max="${max}" step="${step}" id="${id}" value="${value}" data-unit="${unit}" aria-valuetext="${fmt(value)} ${unit}"></label>`;
}
function bindRange(s,key,update=()=>{}){
  if(!$(key))return;
  $(key).oninput=e=>{
    const el=e.target;s[key]=el.valueAsNumber;
    const str=fmt(s[key])+' '+el.dataset.unit;
    $(key+'-value').textContent=str;el.setAttribute('aria-valuetext',str);
    update();
  };
}
function bindSelect(s,key,update=()=>{}){
  if($(key)) $(key).onchange=e=>{ s[key]=+e.target.value;update(); };
}
function bindTabs(s,key,options,render){
  for (const [value] of options) act(key+'-'+value,()=>{ s[key]=value;render(); });
}
function bindName(s){
  if($('name'))$('name').oninput=e=>{s.name=e.target.value;$('name').setCustomValidity('');};
}
function validName(s){
  if(!/^[a-z0-9][a-z0-9-]{1,30}[a-z0-9]$/.test(s.name)){
    $('name').setCustomValidity('請使用 3 到 32 個小寫英文字母、數字或連字號，首尾須為英數字。');
    $('name').reportValidity();return false;
  }
  return true;
}
const price=(amt,summary,action)=>`<div class="cost"><div aria-live="polite"><b id="price">${fmt(amt,4)} <small>BOLT</small></b><span class="hint" id="priceNote">${summary}</span></div>${action}</div>`;
const timeline=(stages,done,failed=-1)=>`<div class="timeline">${stages.map((text,i)=>`<div class="${i===failed?'error':i<done?'done':''}">${i===failed?'× ':i<done?'✓ ':''}${text}</div>`).join('')}</div>`;
function render(){
  const routes={home,network,join,coin,vps,storage,deploy,aihub};
  const name=location.hash.slice(1);
  const current=ids.includes(name)?name:'home';
  menu(false);
  globe?.dispose();globe=null;
  document.title=titleOf(current)+' · iSunCloud 互動導覽';
  for(const a of document.querySelectorAll('header a')){
    if(a.hash==='#'+current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  }
  if (current!=='home') shell(current);
  routes[current]();
  main.focus({preventScroll:true});window.scrollTo(0,0);
}
document.querySelector('.skip').onclick=e=>{ e.preventDefault(); main.focus(); };
window.addEventListener('hashchange',render);
window.addEventListener('DOMContentLoaded',render);

function join(){
  const s=work.join;
  const paths=[['client','安裝 iSunCloud'],['ssh','Ubuntu Server 26.04']];
  const modes=[['shared','分享給其他人'],['private','只供自己使用']];
  const schedules=['每天 22:00 – 08:00','週末全天','全天 24 小時'];
  const shared=s.mode==='shared';
  const pathInfo=s.path==='client'?
    '在電腦安裝用戶端，登入同一工作區，確認配對碼。用戶端會主動連回平台，適合沒有固定 IP 的主機。':
    '在可連線的 Ubuntu Server 26.04 LTS 主機確認 SSH 指紋，用管理者金鑰授權單次安裝。工作結束後撤銷臨時權限。';
  const steps=[
    ['確認管理權限',s.path==='client'?'使用你有權管理的電腦。安裝前檢查系統需求，並核對工作區與裝置名稱。':'由管理者在自己的終端核對主機指紋，再授予安裝專用的短效公鑰。長期 SSH 私鑰留在本機。'],
    ['保留日常需要的資源','調整 CPU、RAM、磁碟及頻寬上限。GPU 是選配，顯示記憶體及驅動須通過檢查。'],
    ['完成檢測並加入',shared?'確認供應時段與節點身分。受邀節點完成登記後才接收相容工作，按履約收據結算。':'自用節點只接受自己工作區的任務，不列入可出租的全網總量。']
  ];
  const hint=note('退出前先排空','排空會停止接收新工作。現有工作完成或移轉後，再解除配對並撤銷節點憑證。','server');
  const limits=`${s.cpu} vCPU · ${s.ram} GiB RAM · ${s.disk} GiB SSD · ${s.net} Mbps${s.gpu?' · 1 GPU':''}`;
  const content=s.status===0?`
    ${tabs('path',s.path,paths)}
    <p>${pathInfo}</p>
    <div class="alloc">${s.path==='client'?line('範例裝置','studio-01 · Linux x86_64')+line('一次性配對碼','DEMO-0426'):line('範例主機','runner.example · admin')+line('授權方式','臨時 SSH 公鑰 · 限本次安裝')}</div>
    ${tabs('mode',s.mode,modes)}
    <div class="fields">
      ${range('cpu','CPU',s.cpu,1,8,'vCPU')+range('ram','RAM',s.ram,2,24,'GiB',2)}
      ${range('disk','磁碟',s.disk,20,480,'GiB',20)+range('net','網路頻寬',s.net,10,500,'Mbps',10)}
    </div>
    <div class="fields">${select('schedule','可用時段（台灣時間）',schedules,s.schedule)}
      <label class="check"><input type="checkbox" id="gpu" ${s.gpu?'checked':''}>提供 GPU · 24 GiB</label>
    </div>
    ${button('pair',s.path==='client'?'模擬配對與檢測':'模擬授權安裝與檢測','primary','arrow')}`:`
    ${timeline(['配對','隔離檢查','資源驗證','註冊'],s.status===1?3:4)}
    ${status(['','裝置通過模擬檢測。請確認資源與授權範圍。',shared?'Runner 已加入共享池，可接收相容的租約。':'Runner 已加入自用池，僅工作區成員可使用。','已停止接單，範例工作已移轉，可以解除配對。'][s.status],'ok')}
    ${lines([['節點名稱','studio-01'],['加入方式',s.path==='client'?'本機配對':'Ubuntu · 短效授權已撤銷'],['用途',shared?'共享':'自用'],['可用時段',schedules[s.schedule]],['資源上限',limits]])}
    ${shared?status('只有實際履約才取得 BOLT 租金。試營運採邀請制，此處不會綁定錢包或寫入區塊鏈。'):''}
    <div class="buttons">${s.status===1?button('edit','調整設定','quiet')+button('register','確認加入 Runner','primary','check'):s.status===2?button('drain','排空節點','quiet')+link(shared?'coin':'deploy',shared?'試算租金':'部署服務','primary'):button('edit','解除配對並重新設定')}</div>`;
  section(s.status===0?'設定 Runner':s.status===1?'檢查資源與授權':'管理 Runner',content,steps,hint);
  bindTabs(s,'path',paths,join);bindTabs(s,'mode',modes,join);
  ['cpu','ram','disk','net'].forEach(k=>bindRange(s,k));bindSelect(s,'schedule');
  if($('gpu'))$('gpu').onchange=e=>{s.gpu=e.target.checked;};
  for(const [id,n] of [['pair',1],['register',2],['drain',3],['edit',0]])act(id,()=>{s.status=n;join();});
}

function coin(){
  const s=work.coin;
  section('租金與收益試算',`
    ${range('supply','全網有效供給',s.supply,10,500,'份',10)}
    ${range('quantity','租用資源',s.quantity,1,10,'份')}
    ${range('seconds','有效服務時間',s.seconds,60,7200,'秒',60)}
    ${range('fee','假設服務費率',s.fee,0,20,'%')}
    <div id="math" class="stack" aria-live="polite"></div>
    <div class="buttons">${button('reset','還原範例','quiet','refresh')+button('double','全網供給加倍','primary','arrow')}</div>`,
    [
      ['選擇供給和需求','份額取決於硬體效能、容量與權重。資源不同的兩台電腦可能有不同份額，節點數不能直接當作分母。'],
      ['查看費用如何分配','租金 ＝ 租用份額 ÷ 全網份額 × 有效秒數。平台從中收取服務費，提供者取得餘額。未出租不產生租金。'],
      ['比較網路成長前後','當有效供給增加，同樣 1 BOLT 可以租用更久。新報價適用新租約，原先的租約仍按約定費率計算。']
    ],note('算力幣可以用在哪裡？','算力幣就是 Boltchain 的 BOLT，可支付 VPS、儲存、建置與 AI 運算租金。鏈上交易費另列。AIHub 既有 API 額度另記。試算不涉及真實轉帳。','lock'),'範例費率');
  function update(){
    const gross=s.quantity*s.seconds/s.supply;
    const cut=gross*s.fee/100;
    const seconds=s.supply/s.quantity;
    $('math').innerHTML=`<div class="alloc">
      <div class="row"><span>租用者支付</span><span class="amount">${fmt(gross,4)} <small>BOLT</small></span></div>
      <small>${s.quantity} ÷ ${fmt(s.supply)} × ${fmt(s.seconds)} 秒</small>
      <div class="meter"><i class="net" style="width:${100-s.fee}%"></i><i class="cut" style="width:${s.fee}%"></i></div>
      ${line('<i class="dot"></i>提供者獲得',fmt(gross-cut,4)+' BOLT')+line('<i class="dot fee"></i>平台服務費',fmt(cut,4)+' BOLT')}
    </div>
    <div class="compare">
      <b>用 1 BOLT 租 ${s.quantity} 份資源，可用多久？</b>
      ${line('目前 '+fmt(s.supply)+' 份',fmt(seconds)+' 秒')}<div class="meter"><i style="width:50%"></i></div>
      ${line('加倍至 '+fmt(s.supply*2)+' 份',fmt(seconds*2)+' 秒')}<div class="meter"><i style="width:100%"></i></div>
    </div>`;
    $('double').disabled=s.supply>250;
    $('double').textContent=s.supply>250?'已達滑桿加倍上限':'全網供給加倍';
  }
  ['supply','quantity','seconds','fee'].forEach(k=>bindRange(s,k,update));
  act('reset',()=>{Object.assign(s,{supply:100,quantity:1,seconds:3600,fee:10});coin();});
  act('double',()=>{s.supply*=2;coin();});
  update();
}

function vps(){
  const s=work.vps;
  const plans=[
    ['輕量型','1 vCPU · 2 GiB','20 GiB SSD',0.5],
    ['通用型','2 vCPU · 4 GiB','40 GiB SSD',1],
    ['運算型','4 vCPU · 8 GiB','80 GiB SSD',2]
  ];
  const images=['Ubuntu Server 26.04 LTS','Debian 13'];
  const plan=plans[s.size],hourly=plan[3],totalPrice=s.hours*hourly;
  const running=s.status==='on';
  const stateTitle={draft:'建立虛擬主機',review:'確認租約',on:'主機運行中',off:'已關機 · 保留磁碟',end:'租約已結束',confirm:'釋放主機'};
  const form=`
    <div class="fields">${field('name','主機名稱',s.name)}${select('region','部署地區',demoRegions,s.region)}</div>
    <div class="fields">${select('image','作業系統',images,s.image)}${select('key','登入公鑰（示範）',['studio-key · Ed25519','team-key · Ed25519'],s.key)}</div>
    <div><div class="fieldlabel">選擇規格</div><div class="options" style="margin-top:8px">${plans.map(([title,cpu,disk,fee],i)=>`<button type="button" class="option" id="plan${i}" aria-pressed="${s.size===i}"><b>${title}</b><small>${cpu}<br>${disk}</small><strong>${fee} BOLT / 小時</strong></button>`).join('')}</div></div>
    ${range('hours','最長租期',s.hours,1,48,'小時')}
    ${price(totalPrice,'預留上限 · '+hourly+' BOLT / 小時',button('review','檢查設定','primary','arrow'))}`;
  const overview=lines([['主機',esc(s.name)+' · '+demoRegions[s.region]],['映像',images[s.image]],['登入公鑰',s.key?'team-key':'studio-key'],['規格',plan[1]+' · '+plan[2]],['運行費率',hourly+' BOLT / 小時'],['原租約上限',s.hours+' 小時 · '+fmt(totalPrice)+' BOLT']]);
  const summary={
    review:`${status('只開放示範 SSH 金鑰登入。預留租金會限制可用額度，未使用的部分可在結束後釋放。')}<div class="buttons">${button('revise','返回調整','quiet')+button('start','模擬建立主機','primary','server')}</div>`,
    on:`${status('開機與連線檢查通過。下方為示意連線指令，未建立實際主機。','ok')}
      <div class="console">ssh ${s.image===0?'ubuntu':'debian'}@${esc(s.name)}.example</div>
      <div class="buttons">${button('stop','關機保留磁碟','quiet')+button('end','結束租約','quiet')+link('storage','建立備份空間','primary')}</div>`,
    off:`${status('已釋放運算資源。保留 '+plan[2]+' 的示例費率為每小時 '+fmt(hourly*0.05,3)+' BOLT。重新開機前需確認容量。','warn')}
      <div class="buttons">${button('end','結束租約','quiet')+button('start','模擬重新開機')}</div>`,
    confirm:`${status('結束後會釋放 IP 與虛擬磁碟。這次操作只清除導覽中的範例主機。','warn')}<div class="buttons">${button('back','取消','quiet')+button('release','確認釋放')}</div>`,
    end:`${status('已停止計費並釋放示範主機。重新設定可開始下一次試算。','ok')}${button('revise','重新設定')}`
  };
  section(stateTitle[s.status],s.status==='draft'?form:overview+summary[s.status],[
    ['選擇地區和主機規格','依訪客所在地、軟體需求和預算選擇。2 vCPU、4 GiB RAM 可作為小型 API 的試算起點。'],
    ['設定登入與網路','把自己的 SSH 公鑰指派給虛擬機，私鑰保留在本機。上線前只開放必要連接埠。'],
    ['確認上限後開機','檢查費率與期限，建立後透過 SSH 安裝應用。租約生效後，即使沒有訪客也在保留資源。']
  ],note('關機與結束租約','關機後保留的磁碟仍按儲存費率收費，示例為運行費率的 5%。結束租約前，先備份要保留的檔案。','disk'),running?'運行示範':'範例主機');
  bindName(s);bindSelect(s,'key');bindSelect(s,'image');bindSelect(s,'region');
  bindRange(s,'hours',()=>{$('price').innerHTML=fmt(s.hours*hourly)+' <small>BOLT</small>';});
  plans.forEach((_,i)=>act('plan'+i,()=>{s.size=i;vps();}));
  const go=next=>{s.status=next;vps();};
  act('review',()=>{if(validName(s))go('review');});
  act('end',()=>{s.previous=s.status;go('confirm');});
  act('back',()=>go(s.previous));
  for(const [id,next] of [['revise','draft'],['start','on'],['stop','off'],['release','end']])act(id,()=>go(next));
}

function storage(){
  const s=work.storage, caps=[50,100,500],cap=caps[s.capacity], replicas=s.replicas+1;
  // Illustrative tariff: each 100 GiB copy costs 0.1 shares.
  const hourly=cap/100*replicas*.1,charge=hourly*s.days*24;
  const buckets=['50 GiB','100 GiB','500 GiB'];
  const steps=[
    ['建立私有儲存桶','選擇放置地區、可用容量與副本數。上傳前加密，只有取得授權的工作區能存取。'],
    ['保存並還原版本','放入一份示範檔案，再更新同一路徑。還原會建立新版本，原本的歷史紀錄仍可查閱。'],
    ['授予最小存取權','將指定路徑授權給 Deploy 供建置時讀取，或隨時撤銷。應用程式不需要取得管理者金鑰。']
  ];
  const hint=note('副本、版本與備份','多副本可分散單一節點故障風險。版本紀錄可處理誤改。若要因應整個區域失效，還要另做異地備份與還原測試。','disk');
  const form=`<div class="fields">${field('name','儲存桶名稱',s.name)+select('region','資料地區',demoRegions,s.region)}</div>
    <div class="fields">${select('capacity','可用容量',buckets,s.capacity)+select('replicas','副本總數',['1 份','2 份','3 份'],s.replicas)}</div>
    ${range('days','預計租期',s.days,1,30,'天')}
    <div class="alloc">${line('物理配置（含副本）',fmt(cap*replicas)+' GiB')+line('存取權','私有 · 加密 · 版本紀錄開啟')+line('每 100 GiB 每份副本','0.1 BOLT / 小時')}</div>
    ${s.replicas===0?status('僅保留一份，節點失效時可能無法復原。','warn'):''}
    ${price(charge,fmt(hourly,3)+' BOLT / 小時 · 按保留容量計算',button('create','模擬建立儲存桶','primary','plus'))}`;
  const detail=`${lines([['私有儲存桶',esc(s.name)+' · '+demoRegions[s.region]],['容量',cap+' GiB × '+replicas+' 份'],['租期與費用',s.days+' 天 · '+fmt(charge)+' BOLT']])}
    ${s.version===0?status('儲存桶已建立。此處只使用示範物件，不會讀取本機檔案。','ok'):`<div class="alloc">
      <div class="row"><b>assets/faq.json</b>${badge('v'+s.version)}</div>
      ${line('檔案內容',s.version===2?'新版常見問題':'原版常見問題')}
      ${line('版本紀錄',s.version+' 個版本')}
      <small>${s.version===3?'已從 v1 還原為 v3，保留 v2 供比對。':'每次更新會保留舊版本，直到到達保留期限。'}</small></div>
      <label class="check"><input type="checkbox" id="grant" ${s.shared?'checked':''}>允許 Deploy 唯讀存取 assets/</label>
      <small id="access" role="status">${s.shared?'已授權，下一次建置可以讀取此路徑。':'只有儲存桶擁有者可讀取。'}</small>`}
    <div class="buttons">${button('back','重新設定','quiet')}
    ${s.version<3?button('upload',['放入示範檔案','更新為 v2','還原 v1'][s.version],'primary',s.version===2?'refresh':'plus'):''}
    ${s.version?link('deploy','前往 Deploy','btn'):''}</div>`;
  section(s.status?'管理檔案與版本':'建立儲存桶',s.status?detail:form,steps,hint,'物件儲存示範');
  bindName(s);bindSelect(s,'region');
  for (const k of ['capacity','replicas'])bindSelect(s,k,storage);
  bindRange(s,'days',()=>{$('price').innerHTML=fmt(hourly*s.days*24)+' <small>BOLT</small>';});
  act('create',()=>{if(validName(s)){s.status=1;storage();}});
  act('upload',()=>{s.version++;storage();});
  if($('grant'))$('grant').onchange=e=>{s.shared=e.target.checked;$('access').textContent=s.shared?'已授權，下一次建置可以讀取此路徑。':'已撤銷授權，下一次建置將無法讀取。';};
  act('back',()=>{s.status=0;s.version=0;s.shared=false;storage();});
}

function deploy(){
  const s=work.deploy,store=work.storage;
  const repos=[
    ['sun-team/support-web','Next.js','npm ci → npm run build','npm start · 3000'],
    ['sun-team/docs-site','Vite','npm ci → npm run build','dist/ · 靜態網站'],
    ['sun-team/api','Python','pip install -r requirements.txt','uvicorn app:api · 8000']
  ];
  const repo=repos[s.repo],branch=['main','production'][s.branch];
  const host=repo[0].split('/')[1]+'.example';
  const source=store.shared && store.version>0;
  const sourceText=source?esc(store.name)+'/assets/faq.json · v'+store.version:'未授權';
  const missingAsset=s.source===1 && !source;
  const missingHost=s.runner===1 && (work.join.mode!=='private' || work.join.status!==2);
  const missing=missingAsset || missingHost;
  const target=s.runner===0?'平台受管 Runner':'自用 studio-01';
  const blocker=missingHost?status('請先將 studio-01 以「只供自己使用」加入並保持可用，或改選平台受管 Runner。','warn')+link('join','設定自用 Runner','btn'):
    status('缺少素材權限。請在 Storage 放入範例檔並授權 Deploy，或重新匯入並只使用儲存庫。','warn')+link('storage','設定 Storage 權限','btn');
  const config=`
    <div class="fields">${select('repo','GitHub 儲存庫（示範）',repos.map(v=>v[0]),s.repo)}${select('runner','部署目標',['平台受管 Runner','自用 studio-01'],s.runner)}</div>
    <div class="fields">${select('branch','正式分支',['main','production'],s.branch)}${select('source','建置素材',['只使用儲存庫','讀取 Storage 的 assets/'],s.source)}</div>
    <div class="alloc">${line('自動辨識',repo[1])+line('建置',repo[2])+line('啟動或輸出',repo[3])+line('環境',target+' · 無正式密鑰')+line('素材來源',s.source?sourceText:'GitHub')}</div>
    ${missing?blocker:button('preview','模擬建立 PR 預覽','primary','branch')}`;
  const stages=['建置','測試','健康檢查','切換流量'];
  const events=['','預覽就緒','正式版已上線','新版本遭攔截','新版已上線','已回滾'];
  const sha=['','a7c401e','a7c401e','cc93d02','f3ad8b9','a7c401e'][s.status];
  const isPR=s.status===1,bad=s.status===3;
  const live=s.status===4?'f3ad8b9':'a7c401e';
  const log=bad?'✓ 建置成功\n× GET /health → 500，預期 200\n– 取消發布，維持現有服務':isPR?'✓ 測試與啟動檢查通過\n✓ GitHub Check 已回報，預覽與正式環境隔離':s.status===5?'✓ 重新啟用已驗證的 a7c401e\n✓ 確認正式流量已回到舊版':'✓ 建置、測試與健康檢查通過\n✓ HTTPS 路由指向 '+live;
  const actions=[
    '',button('merge','合併並自動發布','primary','arrow'),
    button('fail','模擬測試失敗','quiet')+button('fix','推送新版本'),
    button('diagnose','請 AI 分析','quiet','spark')+button('fix','修正後重新推送'),
    button('rollback','回滾至上一版','primary','refresh'),
    button('fix','重新發布新版')
  ];
  const panel=`
    ${lines([['專案',repo[0]],['部署目標',target],['分支',isPR?'feature/faq · PR #42':branch],['本次版本',sha],['線上版本',isPR?'尚未發布':live],['建置時的素材',s.material||'GitHub']])}
    ${timeline(stages,isPR?3:bad?1:4,bad?1:-1)}
    <div class="console">${log}</div>
    ${status((isPR?'預覽網址　https://pr-42.':'正式網址　https://')+host,bad?'warn':'ok')}
    ${missing?blocker:''}
    <div class="buttons">${button('edit','重新匯入','quiet')}${actions[s.status]}</div>
    <div id="result" aria-live="polite"></div>`;
  section(events[s.status]||'匯入 GitHub 專案',s.status?panel:config,[
    ['授權指定儲存庫','透過 GitHub App 選擇允許讀取的專案。確認自動解析的框架、建置指令與服務連接埠。'],
    ['先預覽，再發布','對 PR 執行隔離測試，通過後用預覽網址檢查。合併至正式分支就會觸發 CI/CD。'],
    ['失敗時保留舊版','試著模擬一次失敗，再請 AI 解讀日誌。修正後重新推送，或將已發布的新版回滾。']
  ],note('AI 與 MCP 權限','可授權外部 AI 助理讀取遮蔽後的日誌或建立預覽。正式發布與回滾必須符合工作區政策。範例網址不會連往真實服務。','lock'),'GitHub 示範');
  ['repo','branch','source','runner'].forEach(k=>bindSelect(s,k,deploy));
  for(const [id,n] of [['edit',0],['preview',1],['merge',2],['fail',3],['fix',4],['rollback',5]]){
    if($(id) && n>0 && (missingHost || (missingAsset && n!==5))) $(id).disabled=true;
    act(id,()=>{
      if(n>0 && n<5)s.material=s.source?sourceText:'GitHub';
      if(n===2)s.first=s.material;
      if(n===5)s.material=s.first;
      s.status=n;deploy();
    });
  }
  act('diagnose',()=>{$('result').innerHTML=note('AI 分析示範','cc93d02 的測試收到 HTTP 500。請先比對 /health 的變更與測試環境設定。這次發布沒有切換流量，正式版仍為 a7c401e。','spark');$('result').scrollIntoView({block:'nearest'});});
}

function aihub(){
  const s=work.aihub,train=s.path==='train';
  const paths=[['data','資料準備'],['train','自主訓練'],['import','匯入模型']];
  if(s.path==='data')return prepareDataset(s,paths);
  const approved=s.dataset.decision===1&&s.dataset.stage===3&&s.dataset.rights===1;
  const methods=['LoRA · 低秩微調','QLoRA · 量化微調','訓練新分類器 · 固定文字向量模型'];
  const memory=[24,16,8][s.method];
  const objective=s.method===2?'分類器訓練':'模型微調';
  const models=['工單分類 · 小型模型','工單分類 · 標準模型'];
  const runtime=[[2,3.5],[2.25,3.75],[1.25,1.5]][s.method][s.model],expense=8*runtime;
  const accuracy=[[90,94],[89,93],[86,88]][s.method][s.model];
  const passed=!train || accuracy>=s.gate;
  const enough=!train||s.budget>=expense;
  const name=train?'support-router-v3'+['','-q','-cls'][s.method]+(s.model?'':'-s'):'support-router-v2';
  const questions=[['同一張訂單扣款兩次，請幫我確認。','帳務'],['更新後網站一直顯示錯誤訊息。','技術'],['下一個版本支援匯出報表嗎？','產品']];
  const stages=train?['規劃','訓練','獨立評估','部署 API']:['匯入','相容檢查','部署 API'];
  const titles=['建立模型服務',train?'確認訓練計畫':'確認模型來源',passed?'模型已就緒':'未達驗收門檻','確認推論租約','測試模型 API','推論已停止','Runner 中斷，等待續跑'];
  const inputs=`${tabs('path',s.path,paths)}
    ${train?`<div class="alloc"><b>將客服工單分派給正確部門</b><small>${approved?'已連結本次審核的素材 v3。資料準備共 2 BOLT，另列明細。':'使用預先審核的示範素材 v3，也可從「資料準備」建立新素材。'}輸出限定帳務、產品、技術或其他。</small></div>
      ${select('method','訓練方式',methods,s.method)}
      ${select('model','允許使用的基礎模型',models,s.model)}
      ${range('budget','訓練與評估總預算',s.budget,10,60,'BOLT')}
      ${range('gate','測試準確率門檻',s.gate,85,99,'%')}

`:`${lines([['工作區模型','support-router-v2'],['來源','私有模型目錄 · 已授權'],['執行環境','受管 GPU · 24 GiB']])}
      ${status('匯入已驗收版本，跳過訓練。仍須檢查檔案摘要、相容性及推論權限。')}`}
    ${button('plan',train?'產生訓練計畫':'檢查匯入設定','primary','spark')}`;
  const plan=`${timeline(stages,1)}
    ${train?lines([['基礎模型',models[s.model]],['訓練方式',methods[s.method]],['資源','受管 GPU Runner · '+memory+' GiB'],['素材版本',approved?'本次審核 v3':'預審範例 v3'],['預估訓練與評估',runtime+' 小時 × 8 BOLT'],['支出上限',s.budget+' BOLT'],['準確率門檻',s.gate+'%']]):lines([['候選模型',name],['來源授權','已核對'],['權重摘要','與已驗收版本一致']])}
    ${!enough?status('預估需要 '+expense+' BOLT，超過本次預算。請調整上限或選擇其他模型，未啟動訓練。','warn'):status(train?objective+'期間只依驗證集調整參數。預留最終評估時間，遇斷線可從檢查點續跑。':'匯入過程只使用指定版本，預設不公開權重。')}
    <div class="buttons">${button('back','重新設定','quiet')}${train&&enough?button('interrupt-run','模擬斷線','quiet'):''}${enough?button('run',train?'模擬執行 · '+expense+' BOLT':'模擬匯入並檢查','primary','arrow'):''}</div>`;
  const paused=`${timeline(stages,1,1)}
    ${lines([['執行狀態','已保存檢查點 · 第 1 小時'],['已用額度','8 BOLT'],['剩餘預算',s.budget-8+' BOLT'],['預計尚需',expense-8+' BOLT'],['接手節點','同區受管 GPU · '+memory+' GiB']])}
    ${status('已核對基礎模型、素材版本與檢查點摘要。等待與斷線時間不計租金，接手後沿用原預算。','warn')}
    <div class="buttons">${button('cancel-run','結束並交付紀錄','quiet')+button('resume-run','從檢查點續跑','primary','arrow')}</div>`;
  const cancelled=`${status('計畫已停止，已用 8 BOLT，釋放 '+(s.budget-8)+' BOLT。舊版繼續服務，本次沒有發布新版本。','ok')}
    ${button('back','建立新計畫','quiet')}`;
  titles.push('已取消訓練');
  const result=`${timeline(stages,train?3:2,passed?-1:2)}
    ${train?lines([['候選版本',name],['測試準確率',accuracy+'% · 門檻 '+s.gate+'%'],['訓練與評估',expense+' BOLT'],['釋放額度',Math.max(0,s.budget-expense)+' BOLT']]):lines([['匯入版本',name],['相容性測試','已通過'],['訓練費用','0 BOLT']])}
    ${passed?status('已登錄工作區私有模型。推論服務需另外確認費用和授權。','ok'):status('測試結果低於門檻。已停止本次計畫，保留舊版。請建立新的訓練計畫與獨立測試集。','warn')}
    <div class="buttons">${button('back','建立新計畫','quiet')+ (passed?button('inference','設定推論服務','primary','arrow'):'')}</div>`;
  const rental=`${lines([['模型版本',name],['推論端點','team/support-router'],['服務範圍','工作區私有 · 1 個副本'],['每小時租金','2 BOLT']])}
    ${range('limit','運行時數上限',s.limit,1,48,'小時')}
    ${status('這是獨立於訓練的新租約。按常駐時間收費，工作區內的 token 用量僅作統計。')}
    ${price(s.limit*2,'推論預留上限',button('publish','核准並模擬部署','primary','arrow'))}
    ${button('return','返回模型','quiet')}`;
  const service=`${timeline(stages,stages.length)}
    ${lines([['運行版本',name],['服務上限',s.limit+' 小時 · '+s.limit*2+' BOLT']])}
    <div class="console">POST /v1/chat/completions\nmodel = team/support-router\n<b>工作區推論金鑰 · 已遮蔽</b></div>
    ${select('question','選一筆工單進行測試',questions.map(q=>q[0]),s.question)}
    <div id="answer" aria-live="polite">${s.reply?status('示範回應　分類為「'+questions[s.question][1]+'」 · '+name,'ok'):''}</div>
    <div class="buttons">${button('ask','模擬呼叫 API','primary','spark')+button('stop','停止推論','quiet')}</div>`;
  section(titles[s.status],[inputs,plan,result,rental,service,status('已停止推論並釋放 GPU。模型版本仍保存在工作區，可重新架設。','ok')+button('inference','再次部署')+button('back','建立新計畫','quiet'),paused,cancelled][s.status],[
    ['選擇起點','可匯入模型、使用預審素材，或從「資料準備」建立新版本。新增知識可先試檢索，改善分類再做微調。'],
    ['檢查計畫並驗收','LoRA 訓練小型適配器，QLoRA 先量化基礎模型。也可固定向量模型，只訓練分類器。評估未達標就保留舊版。'],
    ['提供模型 API','確認推論租期及權限，啟動服務後選一筆測試工單。使用穩定模型名稱，便於日後升級或回滾。']
  ],note('訓練和推論分開計費','標準模型的 LoRA 試算為 28 BOLT，另租一天推論需 48 BOLT。各方案耗時、GPU 記憶體、成績和回應皆為預設示範，無法用於方法排名。','spark'),'模擬結果');
  bindTabs(s,'path',paths,aihub);
  bindSelect(s,'method');bindSelect(s,'model');bindRange(s,'budget');bindRange(s,'gate');
  bindRange(s,'limit',()=>{$('price').innerHTML=s.limit*2+' <small>BOLT</small>';});
  bindSelect(s,'question',()=>{s.reply=false;$('answer').replaceChildren();});
  act('ask',()=>{s.reply=true;aihub();});
  for(const [id,n] of [['back',0],['plan',1],['run',2],['interrupt-run',6],['resume-run',2],['cancel-run',7],['inference',3],['publish',4],['return',2],['stop',5]]){
    act(id,()=>{s.status=n;s.reply=false;aihub();});
  }
}
