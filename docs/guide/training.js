'use strict';
// This offline walkthrough uses fixed, fictitious examples. It never reads user files.
function prepareDataset(s,paths){
  const d=s.dataset;
  const allowed=d.rights===1;
  const stage=d.stage;
  const verbs=['上傳','資料檢查','知識庫','素材審核'];
  const titles=['從原始資料開始','檢查資料與授權','檢視向量與知識圖譜','審核教練模型的素材'];
  const docs=[
    ['PDF','分流手冊.pdf','保留章節與頁碼','第 4 頁 · 第 2 段'],
    ['CSV','客服工單.csv','去識別、合併重複工單','1,000 組 · 已分組'],
    ['WAV','客服錄音.wav','轉錄並保留時間碼','辨識存疑 · 待覆核'],
    ['BIN','舊系統匯出.bin','檢查檔案格式','缺少解析器 · 待轉檔']
  ];
  const manifest=`<div class="manifest">${docs.map(([ext,name,action,result],i)=>`<div><span>${ext}</span><div><b>${name}</b><small>${action}</small></div>${stage?`<strong class="${i<2?'pass':'pending'}">${result}</strong>`:''}</div>`).join('')}</div>`;
  const switcher=tabs('path',s.path,paths);
  const steps=timeline(verbs,stage);
  const reset=button('fresh-data','重新選擇資料','quiet');
  const graphSample=[
    ['同一訂單被收了兩次錢，該找誰？','同一訂單重複扣款，由帳務組處理。','重複扣款','帳務組','0.91','第 4 頁 · 第 2 段'],
    ['更新之後網頁打不開，怎麼辦？','更新後發生連線錯誤，請交技術組。','連線錯誤','技術組','0.87','第 6 頁 · 第 1 段']
  ];
  const [query,source,event,team,score,location]=graphSample[d.example];
  const intro=`${switcher}<div class="sampleHead">${icon('disk')}<div><b>客服工單分流</b><small>私有工作區　/　示範資料 4 份</small></div></div>
    ${manifest}
    ${select('rights','示範資料的使用授權',['僅允許檢索','允許檢索、產生素材及訓練'],d.rights)}
    ${button('parse-demo','模擬上傳與解析','primary','arrow')}`;
  const validate=`${steps}${manifest}
    ${status(allowed?'只有手冊和工單通過檢查。錄音與未知格式檔案暫不納入。':'僅授權查詢。工單不進入訓練流程，也不會呼叫教練模型。','warn')}
    ${allowed?`<div class="alloc"><b>原始工單依對話分組</b><div class="splitMeter"><i></i><i></i><i></i></div><small>訓練 800 組　／　驗證 100 組　／　封存測試 100 組</small></div>`:''}
    ${price(1,'本次解析與索引試算',button('build-knowledge','模擬向量化與建圖','primary','spark'))}${reset}`;
  const graph=`${steps}${select('example','測試檢索',graphSample.map(g=>g[0]),d.example)}
    <div class="evidence"><div class="row"><b>向量檢索</b><small>相似度 ${score}</small></div>
    <p>${source}</p><small>分流手冊 v3　/　${location}</small></div>
    <div class="evidence"><b>知識圖譜</b>
    <div class="kg" role="img" aria-label="工單涉及${event}，由${team}處理"><span>工單</span><em>涉及</em><span>${event}</span><em>交由</em><span>${team}</span></div>
    <small>關係可追溯到手冊原文。相似度僅用於排序。</small></div>
    ${allowed?(d.onlySearch?status('已選擇只用知識庫。可查到手冊段落與來源，沒有訓練租約。','ok'):price(1,'教練模型製作素材試算',button('coach','產生訓練素材','primary','spark'))):status('目前只有檢索權限，可查閱附有來源的答案。產生素材需要另外授權。','warn')}
    <div class="buttons">${reset}${allowed?button('only-search',d.onlySearch?'返回訓練選項':'只用知識庫','quiet'):''}</div>`;
  const result=`${steps}<div class="evidence">
    <div class="row"><b>合成樣本 01</b><small>教練模型 v1　/　待審</small></div>
    <p>${d.example?'升級後一直無法連線，請幫忙。':'我只買了一次，為什麼帳單有兩筆扣款？'}</p>
    <div class="labelrow"><span>預期分類</span><strong>${team.slice(0,2)}</strong></div>
    <small>分流手冊 v3　/　${location}　/　${source}</small></div>
    ${status('另一筆樣本聲稱「已退款」，原文沒有依據，已排除。','warn')}
    ${select('decision','覆核這筆示範樣本',['尚未決定','核對原文後採用','退回修訂'],d.decision)}
    ${d.decision===1?status('已核准示範批次，保留來源、標籤與審核紀錄。可交給 GPU Runner。','ok'):d.decision===2?status('已退回修訂。這一批暫不送入訓練。','warn'):''}
    <div class="buttons">${button('preview-graph','回看證據','quiet')}${d.decision===1?button('to-train','使用素材設定訓練','primary','arrow'):''}</div>`;
  const guide=[
    [['選擇來源','示範將手冊、工單、錄音和舊系統檔案放到同一個工作區。可分別授權查詢和模型訓練。'],['確認可用範圍','能解析且授權相符的資料才會建立向量與圖譜。未知格式須提供轉檔結果或核准的解析器。'],['決定是否訓練','更新查詢內容可只用知識庫。要改善分類結果，再交由教練模型建立訓練素材。']],
    [['核對資料品質','錄音中的關鍵詞辨識存疑，先送人工覆核。舊檔可另外轉成 CSV，再重新檢查。'],['先隔離評估資料','原始對話和近似內容放在同一組。教練模型與訓練索引均看不到驗證及測試工單。'],['建立索引','本例以 1 份資源處理 1 小時，包含解析、向量化與關係抽取。選擇不同授權可比較後續流程。']],
    [['比較兩種檢索','更換問題，核對相近段落、事件、承辦組別和原文位置。相似度高仍可能找錯資料。'],['更新知識庫','資料有變動時，只重建受影響的片段和關係。每次查詢重驗來源權限。'],['準備例題','教練模型依訓練區內的證據改寫工單。試算占 4 份資源、運行 15 分鐘，另需 1 BOLT。']],
    [['核對標籤','教練模型負責改寫和標註。逐一檢查事件與部門是否吻合，避免把沒有根據的推測當成答案。'],['審核素材','先去重、檢查敏感內容與跨組重疊。這裡用一筆樣本示範批次抽查，退回時不啟動訓練。'],['建立訓練計畫','採用後固定素材版本，再設定訓練方法與預算。資料準備試算共 2 BOLT，與 GPU 訓練分開。']]
  ];
  section(titles[stage],[intro,validate,graph,result][stage],guide[stage],
    note('離線操作示範','使用內建虛構資料，不讀取本機檔案。向量、圖譜、生成結果與費用均為教學範例。','lock'),'AIHub 示範');
  bindTabs(s,'path',paths,aihub);
  bindSelect(d,'rights');
  bindSelect(d,'example',()=>{d.decision=0;aihub();});
  bindSelect(d,'decision',aihub);
  const redraw=(step)=>{d.stage=step;aihub();};
  act('parse-demo',()=>redraw(1));
  act('build-knowledge',()=>redraw(2));
  act('only-search',()=>{d.onlySearch=!d.onlySearch;aihub();});
  act('coach',()=>{if(allowed&&!d.onlySearch)redraw(3);});
  act('preview-graph',()=>{d.decision=0;redraw(2);});
  act('fresh-data',()=>{Object.assign(d,{stage:0,decision:0,onlySearch:false,example:0});aihub();});
  act('to-train',()=>{if(allowed&&d.decision===1){s.path='train';s.status=0;aihub();}});
}
