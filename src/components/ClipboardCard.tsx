import { useState } from 'react';
import { Copy, Star, Trash2, Check, FileText, Image, Clock, HardDrive } from 'lucide-react';
import { useClipboardStore } from '../store/useClipboardStore';
import type { ClipboardRecord } from '../types/clipboard';
import { formatRelativeTime, formatExactTime, formatSize } from '../utils/timeFormatter';
import { twMerge } from 'tailwind-merge';

interface ClipboardCardProps {
  item: ClipboardRecord;
}

export function ClipboardCard({ item }: ClipboardCardProps) {
  const { toggleFavorite, copyToClipboard, deleteItem, copiedId, setPreviewImage } =
    useClipboardStore();
  const [showExactTime, setShowExactTime] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const isCopied = copiedId === item.id;

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    copyToClipboard(item);
  };

  const handleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavorite(item.id);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    deleteItem(item.id);
  };

  const handleImageClick = () => {
    if (item.type === 'image') {
      setPreviewImage(item.content);
    }
  };

  const highlightText = (text: string) => {
    const { searchQuery } = useClipboardStore.getState();
    if (!searchQuery.trim()) return text;

    const regex = new RegExp(`(${searchQuery})`, 'gi');
    const parts = text.split(regex);

    return parts.map((part, i) =>
      part.toLowerCase() === searchQuery.toLowerCase() ? (
        <mark key={i} className="bg-yellow-500/40 text-yellow-200 px-0.5 rounded">
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={twMerge(
        'group relative bg-gradient-to-br from-indigo-900/40 to-indigo-950/60 backdrop-blur-sm rounded-xl border transition-all duration-300 overflow-hidden',
        isCopied
          ? 'border-emerald-500/60 shadow-lg shadow-emerald-500/20'
          : 'border-violet-500/20 hover:border-violet-500/40 hover:shadow-lg hover:shadow-violet-500/10 hover:-translate-y-0.5'
      )}
    >
      {isCopied && (
        <div className="absolute inset-0 bg-emerald-500/10 animate-pulse pointer-events-none" />
      )}

      {item.isFavorite && (
        <div className="absolute top-2 right-2 z-10">
          <div className="w-2 h-2 bg-amber-500 rounded-full shadow-lg shadow-amber-500/50" />
        </div>
      )}

      <div className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <div
            className={twMerge(
              'w-8 h-8 rounded-lg flex items-center justify-center',
              item.type === 'text'
                ? 'bg-cyan-500/20 text-cyan-400'
                : 'bg-pink-500/20 text-pink-400'
            )}
          >
            {item.type === 'text' ? (
              <FileText className="w-4 h-4" />
            ) : (
              <Image className="w-4 h-4" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 text-xs">
              <span
                className={twMerge(
                  'px-2 py-0.5 rounded-full font-medium',
                  item.type === 'text'
                    ? 'bg-cyan-500/10 text-cyan-400'
                    : 'bg-pink-500/10 text-pink-400'
                )}
              >
                {item.type === 'text' ? '文本' : '图片'}
              </span>
              <span
                className="text-violet-400/60 flex items-center gap-1"
                onMouseEnter={() => setShowExactTime(true)}
                onMouseLeave={() => setShowExactTime(false)}
              >
                <Clock className="w-3 h-3" />
                {showExactTime ? formatExactTime(item.timestamp) : formatRelativeTime(item.timestamp)}
              </span>
            </div>
          </div>
        </div>

        {item.type === 'text' ? (
          <div className="relative">
            <div className="text-sm text-violet-100/90 font-mono leading-relaxed line-clamp-3 whitespace-pre-wrap break-all">
              {highlightText(item.content)}
            </div>
          </div>
        ) : (
          <div
            onClick={handleImageClick}
            className="relative aspect-video bg-indigo-950/50 rounded-lg overflow-hidden cursor-zoom-in group/image"
          >
            <img
              src={item.content}
              alt="Clipboard"
              className="w-full h-full object-cover transition-transform duration-300 group-hover/image:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-indigo-950/60 to-transparent opacity-0 group-hover/image:opacity-100 transition-opacity flex items-end justify-center pb-2">
              <span className="text-xs text-white/80">点击放大</span>
            </div>
          </div>
        )}

        <div className="mt-3 flex items-center justify-between text-xs text-violet-400/60">
          <span className="flex items-center gap-1">
            <HardDrive className="w-3 h-3" />
            {formatSize(item.size)}
          </span>

          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={handleCopy}
              className={twMerge(
                'p-2 rounded-lg transition-all duration-200',
                isCopied
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : 'hover:bg-violet-500/20 text-violet-400 hover:text-white'
              )}
              title="复制"
            >
              {isCopied ? (
                <Check className="w-4 h-4" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
            <button
              onClick={handleFavorite}
              className={twMerge(
                'p-2 rounded-lg transition-all duration-200 hover:scale-110',
                item.isFavorite
                  ? 'text-amber-400'
                  : 'hover:bg-violet-500/20 text-violet-400 hover:text-amber-400'
              )}
              title={item.isFavorite ? '取消收藏' : '收藏'}
            >
              <Star
                className={twMerge(
                  'w-4 h-4 transition-transform',
                  item.isFavorite && 'fill-current animate-bounce'
                )}
              />
            </button>
            <button
              onClick={handleDelete}
              className="p-2 rounded-lg hover:bg-red-500/20 text-violet-400 hover:text-red-400 transition-all"
              title="删除"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
