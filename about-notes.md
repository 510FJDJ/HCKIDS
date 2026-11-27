# about.html 桌機修正備忘（待確認事項）

本次修正 10 個桌機版 bug，其中以下項目曾是在**沒有瀏覽器實測**、純靠原始碼與參考圖比對下做的判斷，待使用者實際預覽後再確認是否需要調整。

## 1.（已解決）`.jumpNav` 寬度與 `object-position` 判斷值

- 原先 `object-position: center 20%` 是未實測的判斷值；使用者實測後給出確切規格，確認原始值 `center 69%` 才是正確的，已改回。
- 使用者另外發現 `.jumpNav` 預設（非黏頂）狀態沒有跟 `.photoCard` 對齊——因為 `.jumpNav` 本身是 `<main>` 的直接子元素、沒有寬度限制，白底預設會撐到整個 viewport 寬、比被 `.innerHero` 內縮 40px 的照片卡更寬。已修正：`.jumpNav` 預設加 `margin-inline: $sp-40`（手機 `$sp-16`）對齊照片卡寬度，`.is-stuck` 時改回 `margin-inline: 0` 滿版（配合 `#goCenter` 新增 `overflow-anchor: none` 避免黏頂切換寬度時捲動跳動）。

## 2. `.jumpNav .inner` 排版方向（bug #1，先前已解決）

- 靜態分析 `_pageHero.scss` 原本的 `.inner`（無 flex）＋`.row`（`display:flex`）巢狀結構，推算出的桌機呈現已經是「科室介紹／承辦業務／聯絡電話一覽」橫向並排，與參考圖一致，並未發現實際跑版。
- 已將 `.row` 的 flex 屬性併入 `.inner`，刪除多餘的巢狀 `.row` div（結構簡化、非視覺修正），`.is-stuck .row` 改為 `.is-stuck .inner`，手機 media query 同步調整。
- 已確認 `js/all.js` 的 `data-jump-nav` 邏輯只用 `querySelectorAll('a[href^="#"]')`，不依賴 `.row`／`.inner` 的 class 名稱，故此結構簡化不影響互動。

## 3.（附帶說明）`.boxContact h3`「聯絡我們」文字顏色（bug #6 的一部分）

- 參考圖中 `.boxContact` 底色已從主綠 `$brand-green` 改為深綠 `$brand-green-deep`，但標題與內文文字仍維持白色（`#FFFFFF`），因參考圖對比不足以判斷是否需要改變文字顏色，故本次未調整文字色，僅調整底色、電話列排版（加入白色圓形撥號 icon）。
- **待確認**：若文字顏色需要調整，請告知。
