import { Search, Settings, Plus, ClipboardList } from 'lucide-react';
import { useClipboardStore } from '../store/useClipboardStore';
import { useClipboardMonitor } from '../hooks/useClipboardMonitor';

export function Header() {
  const {
    searchQuery,
    setSearchQuery,
    setIsSettingsOpen,
    isLoading,
  } = useClipboardStore();
  const { manualCapture } = useClipboardMonitor();

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-indigo-950/80 border-b border-violet-500/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute inset-0 bg-violet-500 blur-lg opacity-50 rounded-xl" />
              <div className="relative w-10 h-10 bg-gradient-to-br from-violet-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-violet-500/30">
                <ClipboardList className="w-5 h-5 text-white" />
              </div>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">
                Clipboard History
              </h1>
              <p className="text-xs text-violet-300/70">剪贴板历史管理器</p>
            </div>
          </div>

          <div className="flex-1 max-w-md">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-violet-400/60 group-focus-within:text-violet-400 transition-colors" />
              <input
                type="text"
                placeholder="搜索剪贴历史..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-indigo-900/50 border border-violet-500/20 rounded-lg text-sm text-white placeholder-violet-400/50 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={manualCapture}
              disabled={isLoading}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-sm font-medium rounded-lg shadow-lg shadow-cyan-500/20 transition-all hover:shadow-cyan-500/40 disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">手动添加</span>
            </button>
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="p-2 text-violet-400 hover:text-white hover:bg-violet-500/20 rounded-lg transition-colors"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
