# 亞麻日光

[開啟 WebGPU 舞台](https://gord992001.github.io/linen-live2d/)

單人全身立繪。移動滑鼠或輕觸畫面讓角色轉頭，使用下方按鈕眨眼、點頭、歪頭或暫停。縮放以頭部為中心。請使用支援 WebGPU 的瀏覽器。

## 製作與播放

使用 [Live2D Forge](https://github.com/pengx17/live2d-forge) v0.1.0 CLI、See-through 全身及頭部雙尺度分層、Marigold Fast 深度估算和額外嘴型引導圖。31 層 K2D 由原專案的 K2DStagePlayer 繪製。引擎透過 jsDelivr 載入，固定於 17dcb74ce6ca0384e6e6e0fb291ffa2cc2f65618。引擎授權見 LICENSE-Forge.txt。

網頁不要求鏡頭、麥克風或金鑰。自行選取的模型留在瀏覽器內，請只開啟可信來源。內建模型載入時檢查 SHA-256，更新模型時須同步修改 index.html。

## 已知限制

Forge 圖層檢查中有兩項未通過。髮緣有局部亮邊，胸部綁定比例超出預設檢查範圍。原圖靜止相似度檢查通過。角色採用 Forge K2D 格式，無法直接以 Cubism 專案開啟。
