import { useClipboardStore } from '../store/useClipboardStore';
import { ClipboardCard } from './ClipboardCard';
import { EmptyState } from './EmptyState';
import { Loader2 } from 'lucide-react';

export function ClipboardList() {
  const { getFilteredItems, isLoading } = useClipboardStore();
  const filteredItems = getFilteredItems();

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-violet-400 animate-spin mb-4" />
        <p className="text-violet-400/70 text-sm">加载中...</p>
      </div>
    );
  }

  if (filteredItems.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {filteredItems.map((item, index) => (
        <div
          key={item.id}
          style={{
            animation: `fadeInUp 0.5s ease-out ${index * 0.05}s both`,
          }}
        >
          <ClipboardCard item={item} />
        </div>
      ))}
    </div>
  );
}
