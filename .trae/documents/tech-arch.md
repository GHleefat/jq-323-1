## 1. 架构设计

```mermaid
graph TD
    subgraph "浏览器层"
        A["Clipboard API"]
        B["copy事件监听"]
        C["IndexedDB存储"]
    end
    
    subgraph "应用层"
        D["useClipboardMonitor Hook"]
        E["useClipboardStore (Zustand)"]
        F["图片压缩工具"]
        G["搜索过滤工具"]
        H["自动清理定时器"]
    end
    
    subgraph "UI层"
        I["App.tsx 主组件"]
        J["Header 顶部导航"]
        K["FilterTabs 筛选标签"]
        L["ClipboardList 列表"]
        M["ClipboardCard 卡片"]
        N["SettingsPanel 设置面板"]
        O["ImagePreview 图片预览"]
    end
    
    A --> D
    B --> D
    D --> F
    F --> E
    E <--> C
    E --> G
    H --> E
    E --> I
    I --> J
    I --> K
    I --> L
    L --> M
    J --> N
    M --> O
```

## 2. 技术描述

- **前端框架**: React@18 + TypeScript + Vite
- **样式方案**: Tailwind CSS@3
- **状态管理**: Zustand
- **图标库**: lucide-react
- **数据存储**: IndexedDB (idb库封装)
- **初始化工具**: vite-init
- **后端**: 无 (纯前端应用，本地存储)

## 3. 目录结构

```
src/
├── components/
│   ├── Header.tsx          # 顶部导航栏
│   ├── FilterTabs.tsx      # 筛选标签
│   ├── ClipboardList.tsx   # 历史记录列表
│   ├── ClipboardCard.tsx   # 记录卡片
│   ├── SettingsPanel.tsx   # 设置面板
│   ├── ImagePreview.tsx    # 图片预览模态框
│   └── EmptyState.tsx      # 空状态提示
├── hooks/
│   ├── useClipboardMonitor.ts  # 剪贴板监听Hook
│   └── useAutoCleanup.ts       # 自动清理Hook
├── store/
│   └── useClipboardStore.ts    # Zustand状态管理
├── utils/
│   ├── imageCompressor.ts   # 图片压缩工具
│   ├── storage.ts          # IndexedDB封装
│   ├── timeFormatter.ts    # 时间格式化工具
│   └── deduplicator.ts     # 内容去重工具
├── types/
│   └── clipboard.ts        # 类型定义
├── App.tsx
├── main.tsx
└── index.css
```

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    CLIPBOARD_ITEM {
        string id PK "主键，时间戳+随机数"
        string type "类型: text/image"
        string content "文本内容 或 Base64图片数据"
        boolean isFavorite "是否收藏"
        number timestamp "创建时间戳"
        number size "内容大小(字节)"
        string preview "文本预览(前100字符)"
    }
    
    SETTINGS {
        string id PK "主键，固定为'settings'"
        number maxItems "最大存储条数"
        number cleanupDays "自动清理天数"
        boolean autoCapture "是否自动捕获复制"
        number imageQuality "图片压缩质量"
    }
```

### 4.2 TypeScript 类型定义

```typescript
interface ClipboardItem {
  id: string;
  type: 'text' | 'image';
  content: string;
  isFavorite: boolean;
  timestamp: number;
  size: number;
  preview: string;
}

interface Settings {
  id: string;
  maxItems: number;
  cleanupDays: number;
  autoCapture: boolean;
  imageQuality: number;
}

type FilterType = 'all' | 'text' | 'image' | 'favorite';
```

## 5. 核心功能实现要点

### 5.1 剪贴板监听
- 监听全局 `copy` 事件，使用 `navigator.clipboard.read()` API 获取剪贴板内容
- 支持 `ClipboardItem` 类型判断，区分文本和图片
- 提供手动添加按钮，支持从剪贴板主动读取

### 5.2 图片处理
- 使用 Canvas API 对图片进行压缩，默认质量 0.7
- 最大尺寸限制：宽度或高度不超过 1920px
- 转换为 Base64 字符串存储

### 5.3 数据去重
- 新内容添加前，对比最近 10 条记录的内容 hash
- 文本内容直接对比，图片对比内容 hash
- 重复内容不重复存储，更新时间戳

### 5.4 自动清理
- 应用启动时检查并清理过期记录
- 清理规则：超过 `cleanupDays` 天且未收藏的记录
- 超过 `maxItems` 条数时，删除最早的非收藏记录

### 5.5 搜索功能
- 实时搜索，对文本内容进行关键词匹配
- 支持模糊匹配，忽略大小写
- 搜索结果高亮显示匹配关键词

### 5.6 一键复制
- 文本类型：使用 `navigator.clipboard.writeText()`
- 图片类型：将 Base64 转换为 Blob，使用 `navigator.clipboard.write()`
- 复制成功后显示视觉反馈
