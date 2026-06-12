import { ClipboardList, Search, Star } from 'lucide-react';
import { useClipboardStore } from '../store/useClipboardStore';

export function EmptyState() {
  const { filter, searchQuery } = useClipboardStore();

  let title = '暂无剪贴记录';
  let description = '开始复制内容，这里会自动记录你的剪贴板历史';
  let Icon = ClipboardList;

  if (searchQuery.trim()) {
    title = '未找到匹配结果';
    description = `没有找到包含 "${searchQuery}" 的记录`;
    Icon = Search;
  } else if (filter === 'text') {
    title = '暂无文本记录';
    description = '复制一些文本内容后会显示在这里';
  } else if (filter === 'image') {
    title = '暂无图片记录';
    description = '截图或复制图片后会显示在这里';
  } else if (filter === 'favorite') {
    title = '暂无收藏';
    description = '点击卡片上的星星图标收藏重要内容';
    Icon = Star;
  }

  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="relative mb-6">
        <div className="absolute inset-0 bg-violet-500/30 blur-3xl rounded-full scale-150" />
        <div className="relative w-20 h-20 bg-gradient-to-br from-violet-500/20 to-indigo-600/20 rounded-3xl flex items-center justify-center border border-violet-500/30">
          <Icon className="w-10 h-10 text-violet-400" />
        </div>
      </div>
      <h3 className="text-xl font-semibold text-white mb-2">{title}</h3>
      <p className="text-violet-400/70 max-w-md">{description}</p>

      <div className="mt-8 grid grid-cols-3 gap-4 max-w-lg">
        <div className="flex flex-col items-center gap-2 p-4 bg-indigo-900/30 rounded-xl border border-violet-500/10">
          <div className="w-10 h-10 bg-cyan-500/20 rounded-lg flex items-center justify-center">
            <span className="text-cyan-400 text-lg">⌘</span>
          </div>
          <span className="text-xs text-violet-300/70">复制文本</span>
        </div>
        <div className="flex flex-col items-center gap-2 p-4 bg-indigo-900/30 rounded-xl border border-violet-500/10">
          <div className="w-10 h-10 bg-pink-500/20 rounded-lg flex items-center justify-center">
            <span className="text-pink-400 text-lg">📷</span>
          </div>
          <span className="text-xs text-violet-300/70">截图保存</span>
        </div>
        <div className="flex flex-col items-center gap-2 p-4 bg-indigo-900/30 rounded-xl border border-violet-500/10">
          <div className="w-10 h-10 bg-amber-500/20 rounded-lg flex items-center justify-center">
            <span className="text-amber-400 text-lg">⭐</span>
          </div>
          <span className="text-xs text-violet-300/70">收藏重要</span>
        </div>
      </div>
    </div>
  );
}
