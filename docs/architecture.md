# 系統設計與資料契約

[產品計畫](../README.md) · [驗收表](delivery.md)

以下圖示描述目標架構。市場、鏈上登記、收據、內建 AI 和跨主機成品交付均為新增設計。實作時優先擴充 Caloud 的 API 與 agent，不修改 Boltchain 共識。

```mermaid
flowchart TB
  GH[GitHub App] -->|push / PR| C[Caloud 控制面]
  UI[isuncloud.com 主控台] --> C
  AI[內建 AI / 外部 MCP] --> P[工具授權與核准] --> C
  C --> B[受管建置與驗證] --> I[簽章成品庫]
  C <-->|保留容量 / 租約| M[iSunCloud 市場與帳本]
  M <-->|登記 / 租約 / 收據根| L[Boltchain]
  R1[提供者 A Runner] <-->|主動連線| C
  R2[提供者 B Runner] <-->|主動連線| C
  I -->|按 digest 下載| R1
  I -->|按 digest 下載| R2
  V[訪客] --> E[HTTPS Edge]
  C -->|路由版本| E
  E -->|目前版本| R1
  E -.切換後.-> R2
  E -->|探測與服務時間| M
```

## 1. 控制、執行與鏈上紀錄

- **Caloud** 保存專案、環境、驗證與實際發布狀態。每個環境只允許一個有效路由版本。延伸既有 [agent 與服務模組](https://github.com/CAFECA-IO/caloud/tree/ca0ee17198351a07d7f935a69086a8148a54cc3d/crates/caloud-api/src/service)，以外連通道支援 NAT 後方的主機。首版由 Edge 轉送，跨提供者不開放任意互連。
- **iSunCloud** 保存工作區、市場、報價、預算、保留容量與雙方明細。開局可共用部署單元，分開資料表與責任。透過交易式 outbox 發送事件，消費者按 event_id 去重。市場不能直接改寫 Caloud 路由。
- **Boltchain** 保存公開承諾與先後順序。新增一般應用合約，先驗證測試網 8018 的部署、事件索引與確認條件。主網 8017 使用獨立金鑰、RPC 和合約清單，預設關閉。環境未核對 chain ID、genesis hash 與合約 code hash 時停用寫入。
- **故障界線**：控制面無法排程時保留既有路由至授權到期，Edge 快取須有期限。鏈中斷時停止新共享租約，現有服務僅運行至已確認期限或預算耗盡。帳本暫存簽章收據，恢復後補登。自有服務及既有租約內的普通更新不逐次等出塊。

### 既有合約的用途

| 原始碼 | 適合銜接的工作 | 還缺什麼 |
|---|---|---|
| [ComputeMarket.sol](https://github.com/CAFECA-IO/boltchain/blob/96b688075f836b1a9978b91282295b733433a459/contracts/src/ComputeMarket.sol) | 有指定模型與 token 計量的推論工作 | 一般 Web 服務需要容量、服務時段和中斷規則 |
| [EnclaveLease.sol](https://github.com/CAFECA-IO/boltchain/blob/96b688075f836b1a9978b91282295b733433a459/contracts/src/EnclaveLease.sol) | 後續評估經證明的 TEE Agent | 須先驗證映像、證明、密鑰交付和維運能力，不能涵蓋一般 Runner |
| [SwarmStorage.sol](https://github.com/CAFECA-IO/boltchain/blob/96b688075f836b1a9978b91282295b733433a459/contracts/src/SwarmStorage.sol) | 後續試驗加密快照副本 | 需另做應用一致性、金鑰復原、還原時間與完整性測試 |

## 2. 節點與排程

1. 提供者以錢包簽署含網路、合約、節點公鑰、nonce 和到期時間的綁定。agent 另外證明持有節點私鑰。驗證一次性加入權杖與提供者授權，建立可撤銷的節點身分。節點不必兼任驗證者。
2. 狀態為「待驗證 → 試跑 → 可接單 → 排空 → 退出」。失聯與檢查失敗進隔離，重新通過檢查才能接新單。自報容量需經試跑、資源上限和持續探測校正。錢包簽名只能證明控制權。
3. 先過濾工作區授權、資料類型、地區、架構、隔離、時段、版本、剩餘容量、報價與預算。候選人按履約率、延遲、總價排序，同分輪替。新節點只分配小額試跑，顯示每個淘汰原因。
4. 在同一交易內檢查可售量、扣預算可用額、寫入限時保留。可售量等於實測上限扣除主機保留、有效配置與未過期預約。agent 接單後等待鏈確認，逾時釋放。晚到的確認須撤銷或讓租約到期，不可自行啟動。
5. 每次交接遞增環境 generation。新節點通過探測後，Edge 以舊 generation 為條件原子切換。舊節點回線時拒收過期命令與計量，先清理殘留副本。第三方離線副本無法保證已實體刪除。

### 最小資料模型與新增介面

| 物件 | 必要欄位與限制 |
|---|---|
| Workspace / Policy | org_id、成員、角色、允許池、區域、支出上限、policy_version。所有資料查詢先驗工作區 |
| Runner / Offer | provider_id、node_pubkey、pool、容量、保留量、時段、price_version、expires_at。改價不影響生效中租約 |
| Release | project_id、env、commit_sha、build_id、image_digest、config_version、驗證結果、generation。回滾保留版本歷史 |
| Lease | lease_id、offer_hash、雙方身分、規格、起訖、上限、node_id、狀態、chain_ref。換提供者建立關聯新約 |
| Receipt / Ledger | lease_id、generation、seq、時間區間、有效秒、證據摘要、簽名、整數金額、狀態。更正使用沖銷分錄 |
| Approval | actor、org、project、env、action、參數摘要、policy_version、有效期、使用時間。限一次 |

下列路徑是擬新增的市場 API，並非現有 Caloud 路徑。寫入要求 Idempotency-Key，同一主體重送同一請求回傳原結果，參數不同則拒絕。

| 請求 | 回傳或副作用 |
|---|---|
| POST /v1/offers | 驗證節點歸屬與時段，回傳有期限的 offer_id |
| POST /v1/quotes | 帶入環境、規格、地區、時長與預算，回傳候選、最高總額及淘汰理由，不占容量 |
| POST /v1/leases | 綁定 quote_id、環境及 policy_version，回傳待確認租約。報價過期或容量衝突須重新試算 |
| POST /v1/leases/{id}/stop | 記錄停止時間，撤路由、回收資源、產生尾段收據 |
| GET /v1/leases/{id}/receipts | 依角色提供區間、簽章、批次證明與費用，隱藏另一方非必要資訊 |
| POST /v1/receipts/{id}/disputes | 固定爭議區間、原因及證據版本，凍結對應分錄 |

## 3. GitHub 到正式服務

沿用 [Caloud webhook](https://github.com/CAFECA-IO/caloud/blob/ca0ee17198351a07d7f935a69086a8148a54cc3d/crates/caloud-api/src/github/webhook.rs) 的 HMAC 驗簽與去重，對照 [GitHub webhook 指引](https://docs.github.com/en/webhooks/using-webhooks/best-practices-for-using-webhooks) 測試重送。新增以下跨節點保證。

- 驗簽後核對 installation、repo、事件與分支，持久化再回應。以 delivery ID 去重，按環境保存最新目標 SHA。收到亂序 push 時向 GitHub 核對分支 HEAD，過期任務只更新自己的 Check。
- PR 在用完即銷毀的隔離環境驗證，不注入正式密鑰。建置留在可信池，驗證最終映像，簽署 SHA、digest 和驗證報告的關聯。社群 Runner 僅取得指定成品的短期下載權，禁止取得 GitHub 權杖、原始工作目錄或建置快取。
- 公開靜態服務由 Edge 比對受管建置產生的簽章檔案清單與回應內容，僅允許列明的檔案、狀態與標頭。校驗失敗拒絕回應、隔離節點、切換副本。一般動態服務先留在可信池。
- 切流前再次確認目標 SHA、政策、租約和健康狀態。藍綠重疊由平台吸收，不向租戶重複收費。回滾使用先前已驗證 digest 和相容設定，禁止重新抓取可變標籤。
- [Caloud failover](https://github.com/CAFECA-IO/caloud/blob/ca0ee17198351a07d7f935a69086a8148a54cc3d/crates/caloud-api/src/service/failover.rs) 有無狀態重建基礎。跨提供者需再核對授權與價差，限定同池、同區且符合預授權上限。無候選時顯示中斷與通知，禁止靜默降低信任等級。

## 4. 共享租約與核帳範例

測試合約先做三件事：登記或撤銷節點公鑰、記錄雙方授權的租約摘要與期限、提交收據 Merkle root。明細使用固定版本的編碼和隨機鹽，雙方可下載明細、鹽、簽章及包含證明。公鏈不存 repo、IP、網域、log、密鑰或使用者資料。公開地址與時間仍可能產生關聯。

**計費基準**是已配置規格可正常提供服務的時間，即使沒有使用者流量也會計費。首版每 60 秒一張收據，起訖採左閉右開 UTC 區間，按秒截斷尾段。以 Edge 路由有效期、健康探測與節點簽章心跳的交集計算。缺證據區間先待核對，確認中斷則不收費。這套方式依賴平台見證，鏈上摘要無法獨立證明運算正確。

> 測試情境：租用 1 vCPU、2 GiB，整組每小時 120 測試點，最多 2 小時。預留 240 點。90 分鐘後停止，含已確認中斷 5 分鐘。有效 5,100 秒，費用 170 點。假設服務費率 10%，提供者 153 點、平台 17 點、釋放 70 點。上述數字僅供測試。

- 全程使用整數最小單位。每筆扣款為累計應收向下取整減去已入帳額，費率同法，避免每分鐘重複捨入。帳本保證預留等於已分配、爭議凍結與剩餘可釋放之和。
- 到達 80% 通知，預估下一段超限則縮短至可付秒數。未續約時撤路由並停機。切換提供者前先結清舊區間的可用額，爭議部分繼續凍結。只以唯一有效 generation 計費。
- 每日批次上鏈。索引器記錄 chain_id、block_hash、tx_hash、log_index，遇重組先撤回未確認狀態再重播。按業務收據 ID 去重，鏈確認後才標示已存證。
- 建議提供 48 小時異議期，從雙方可取證時起算。開案後凍結爭議部分，營運比對雙方簽章、Edge 探測與時間線，記錄理由與沖銷。測試期不轉移真實資金。正式託管、逾期裁決、提款與費用歸屬需另立規格與審查。

## 5. AI、安全與營運

沿用 [Caloud MCP](https://github.com/CAFECA-IO/caloud/blob/ca0ee17198351a07d7f935a69086a8148a54cc3d/crates/caloud-api/src/mcp.rs) 的 get_project_status、get_verification、get_issues、get_logs、deploy_staging。網頁助理與外部 OAuth 或個人權杖的有效權限均取使用者角色、專案授權、工具範圍和環境政策交集。預設唯讀，工具執行時重驗權限。

- repo、PR、log 和工具結果都視為不可信資料，不能授權。送模型前最小化與遮蔽，預設不外送原始碼。工作區可關閉外部模型，保留來源、工具、參數摘要、核准人、結果與追蹤 ID。
- 正式發布、回滾與網域變更由 AI 建立提案，在可信網頁確認確切版本、目標和成本。核准建議 5 分鐘失效，版本或政策改變即作廢。GitHub 自動發布另用事先授權的分支規則。
- 依 [gVisor 安全模型](https://gvisor.dev/docs/architecture_guide/security/) 評估沙箱。平台需同時保護主機和租戶。共享池限制出站、隔離租戶網路、禁止主機掛載及管理介面，設定 CPU、記憶體、程序與流量上限。提供者無權讀取平台保存的租戶 log。
- 營運記錄部署、節點、路由、租約與收據的關聯 ID。監測驗證排隊時間、健康失敗、可用容量、失聯、未對帳金額與 RPC 落後。提供濫用通報入口、停派與撤路由開關，隔離後保留最少必要證據。
