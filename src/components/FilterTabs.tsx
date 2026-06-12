import { FileText, Image, Star, List } from 'lucide-react';
import { useClipboardStore } from '../store/useClipboardStore';
import type { FilterType } from '../types/clipboard';

const filters: { type: FilterType; label: string; icon: typeof List }[] = [
  { type: 'all', label: '全部', icon: List },
  { type: 'text', label: '文本', icon: FileText },
  { type: 'image', label: '图片', icon: Image },
  { type: 'favorite', label: '收藏', icon: Star },
];

export function FilterTabs() {
  const { filter, setFilter, items } = useClipboardStore();

  const getCount = (type: FilterType) => {
    if (type === 'all') return items.length;
    if (type === 'text') return items.filter((i) => i.type === 'text').length;
    if (type === 'image') return items.filter((i) => i.type === 'image').length;
    if (type === 'favorite') return items.filter((i) => i.isFavorite).length;
    return 0;
  };

  return (
    <div className="flex items-center gap-2 p-1 bg-indigo-900/30 rounded-xl backdrop-blur-sm">
      {filters.map(({ type, label, icon: Icon }) => {
        const isActive = filter === type;
        const count = getCount(type);

        return (
          <button
            key={type}
            onClick={() => setFilter(type)}
            className={`relative flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
              isActive
                ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/30'
                : 'text-violet-300/70 hover:text-white hover:bg-violet-500/10'
            }`}
          >
            {isActive && (
              <span className="absolute inset-0 rounded-lg bg-gradient-to-r from-violet-500/20 to-transparent animate-pulse" />
            )}
            <Icon className="w-4 h-4 relative z-10" />
            <span className="relative z-10">{label}</span>
            <span
              className={`relative z-10 px-2 py-0.5 text-xs rounded-full ${
                isActive
                  ? 'bg-white/20 text-white'
                  : 'bg-violet-500/20 text-violet-300'
              }`}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
