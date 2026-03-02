# need friends! - 名片管理工具

個人名片管理桌面應用程式。透過拖放上傳名片圖片，裁切後自動 OCR 辨識名片內容（姓名、電話、Email 等），支援標籤分類與搜尋，方便日後查找與應用。

## 技術架構

| 項目 | 技術 |
|------|------|
| 前端 | React 19 + TypeScript + Tailwind CSS v4 + Vite |
| 後端 | Express 5 + Node.js |
| 桌面 | Electron 33 |
| OCR | OpenAI GPT-4o Vision |
| 圖片處理 | react-easy-crop、自製透視校正 |
| 資料儲存 | 本地檔案系統 (`data/cards/`) |
| 打包 | esbuild + electron-builder |

## 專案結構

```
peopleCard/
├── electron/
│   └── main.ts                  # Electron 主進程（啟動 Express + BrowserWindow）
├── server/
│   ├── index.ts                 # Express app factory（createApp）
│   ├── standalone.ts            # 開發模式入口（獨立啟動 server）
│   └── routes/
│       ├── ocr.ts               # POST /api/ocr → OpenAI GPT-4o Vision
│       └── cards.ts             # CRUD /api/cards（檔案系統儲存）
├── src/
│   ├── App.tsx                  # 主元件（狀態管理、路由）
│   ├── main.tsx                 # React 入口
│   ├── index.css                # Tailwind CSS
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Layout.tsx       # 頁面框架
│   │   │   └── Header.tsx       # 頂部導覽列 + 搜尋
│   │   ├── cards/
│   │   │   ├── CardGrid.tsx     # 名片網格顯示
│   │   │   ├── CardDetail.tsx   # 名片詳情（檢視/編輯模式切換）
│   │   │   └── CardForm.tsx     # OCR 結果編輯表單
│   │   ├── upload/
│   │   │   ├── UploadFlow.tsx   # 上傳流程控制器（6 步驟）
│   │   │   ├── DropZone.tsx     # 拖放上傳區
│   │   │   ├── ImagePreview.tsx # 圖片預覽
│   │   │   ├── ImageCropper.tsx # 矩形裁切（縮放/旋轉/自由比例）
│   │   │   └── PerspectiveCropper.tsx # 四點透視校正裁切
│   │   ├── tags/
│   │   │   ├── TagInput.tsx     # 標籤輸入（autocomplete）
│   │   │   └── TagFilter.tsx    # 標籤篩選列
│   │   └── ui/
│   │       ├── Modal.tsx        # 通用 Modal
│   │       └── LoadingSpinner.tsx
│   ├── hooks/
│   │   ├── useCards.ts          # 名片 CRUD + 本地狀態
│   │   ├── useOCR.ts            # OCR 呼叫 + loading/error
│   │   ├── useSearch.ts         # 文字搜尋 + 標籤篩選
│   │   └── useTags.ts           # 聚合所有標籤
│   ├── services/
│   │   ├── cardService.ts       # 名片 API client
│   │   └── ocrService.ts        # OCR API client
│   └── utils/
│       ├── cropUtils.ts         # Canvas 裁切（旋轉 + 縮放）
│       └── perspectiveTransform.ts # 透視變換（8 參數求解 + 雙線性插值）
├── data/cards/                  # 名片資料儲存
├── public/                      # 靜態資源 + App 圖示
├── .env                         # OPENAI_API_KEY
├── package.json
├── vite.config.ts
└── tsconfig.json
```

## 資料儲存

每張名片存為一個資料夾，ID 由電話號碼純數字產生（無電話則用 UUID）：

```
data/cards/{id}/
├── meta.json       # 名片欄位資料
├── original.jpg    # 原始圖片
└── cropped.jpg     # 裁切後圖片
```

**meta.json 結構：**
```json
{
  "id": "0937889937",
  "name": "王大明",
  "title": "經理",
  "company": "某某公司",
  "phone": "0937-889-937",
  "email": "wang@example.com",
  "website": "",
  "address": "台北市信義區...",
  "otherInfo": "",
  "tags": ["客戶", "台北"],
  "createdAt": "2026-03-01T16:30:58.301Z",
  "updatedAt": "2026-03-01T16:30:58.301Z"
}
```

## API 端點

| 方法 | 路徑 | 說明 |
|------|------|------|
| GET | `/api/cards` | 取得所有名片 |
| POST | `/api/cards` | 新增名片（含 base64 圖片） |
| PUT | `/api/cards/:id` | 更新名片資料 |
| DELETE | `/api/cards/:id` | 刪除名片 |
| POST | `/api/ocr` | OCR 辨識（base64 圖片 → 結構化 JSON） |
| GET | `/data/cards/:id/cropped.jpg` | 取得裁切圖片 |
| GET | `/data/cards/:id/original.jpg` | 取得原始圖片 |

## 操作流程

```
拖放圖片 → 預覽 → 裁切（矩形 or 四點透視）→ OCR 辨識
→ 編輯欄位 + 加標籤 → 儲存 → 首頁自動更新
```

**裁切模式：**
- **矩形裁切**：自由比例拖拉、旋轉、縮放，可設定輸出寬度
- **四點透視裁切**：拖曳 4 個錨點到名片四角，自動校正透視變形

## 開發指令

```bash
# 安裝依賴
npm install

# 開發模式（Vite + Express 同時啟動）
npm run dev

# Electron 開發測試
npm run electron:dev

# 打包 macOS App（.dmg，支援 Intel + Apple Silicon）
npm run dist
```

## 環境設定

在專案根目錄建立 `.env`：

```
OPENAI_API_KEY=sk-...
```

打包為桌面 App 後，`.env` 存放於：
- macOS: `~/Library/Application Support/people-card/.env`

## 系統需求

- macOS 12 (Monterey) 以上
- Node.js 20+（開發用）
- OpenAI API Key（OCR 功能需要）

## 支持我們

如果你覺得這個專案有幫助，歡迎請我喝杯咖啡 ☕

<a href="https://buymeacoffee.com/apinrece" target="_blank"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" style="height: 60px !important;width: 217px !important;" ></a>
