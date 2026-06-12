import { useState } from 'react';
import { X, Download, Upload, Trash2, Save, XCircle } from 'lucide-react';
import { useClipboardStore } from '../store/useClipboardStore';
import { exportData, importData } from '../utils/storage';

export function SettingsPanel() {
  const {
    isSettingsOpen,
    setIsSettingsOpen,
    settings,
    updateSettings,
    clearAll,
    cleanupOldItems,
  } = useClipboardStore();
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleExport = async () => {
    try {
      const data = await exportData();
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `clipboard-history-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showMessage('success', '导出成功');
    } catch (error) {
      showMessage('error', '导出失败');
    }
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      try {
        const text = await file.text();
        await importData(text);
        showMessage('success', '导入成功');
        window.location.reload();
      } catch (error) {
        showMessage('error', '导入失败，请检查文件格式');
      }
    };
    input.click();
  };

  const handleClearAll = async () => {
    await clearAll();
    setShowClearConfirm(false);
    showMessage('success', '已清空所有记录');
  };

  const handleCleanup = async () => {
    const count = await cleanupOldItems();
    showMessage('success', `已清理 ${count} 条过期记录`);
  };

  if (!isSettingsOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      <div
        className="absolute inset-0 bg-indigo-950/80 backdrop-blur-sm"
        onClick={() => setIsSettingsOpen(false)}
      />
      <div className="relative ml-auto w-full max-w-md bg-gradient-to-b from-indigo-900 to-indigo-950 border-l border-violet-500/20 shadow-2xl overflow-hidden animate-slideIn">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-violet-500/50 to-transparent" />

        <div className="flex items-center justify-between p-4 border-b border-violet-500/20">
          <h2 className="text-lg font-semibold text-white">设置</h2>
          <button
            onClick={() => setIsSettingsOpen(false)}
            className="p-2 text-violet-400 hover:text-white hover:bg-violet-500/20 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-6 overflow-y-auto h-[calc(100vh-65px)]">
          {message && (
            <div
              className={`p-3 rounded-lg text-sm flex items-center gap-2 ${
                message.type === 'success'
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'bg-red-500/20 text-red-400 border border-red-500/30'
              }`}
            >
              <Save className="w-4 h-4" />
              {message.text}
            </div>
          )}

          <div className="space-y-4">
            <h3 className="text-sm font-medium text-violet-300 uppercase tracking-wider">
              常规设置
            </h3>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-white">自动捕获复制</p>
                  <p className="text-xs text-violet-400/70">监听系统复制事件</p>
                </div>
                <button
                  onClick={() => updateSettings({ autoCapture: !settings.autoCapture })}
                  className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${
                    settings.autoCapture ? 'bg-violet-500' : 'bg-indigo-800'
                  }`}
                >
                  <div
                    className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-lg transition-transform duration-300 ${
                      settings.autoCapture ? 'translate-x-7' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div>
                <label className="block text-sm text-white mb-2">
                  最大存储条数: {settings.maxItems}
                </label>
                <input
                  type="range"
                  min="100"
                  max="2000"
                  step="100"
                  value={settings.maxItems}
                  onChange={(e) =>
                    updateSettings({ maxItems: parseInt(e.target.value) })
                  }
                  className="w-full h-2 bg-indigo-800 rounded-lg appearance-none cursor-pointer accent-violet-500"
                />
                <p className="text-xs text-violet-400/70 mt-1">
                  超过后自动删除最早的非收藏记录
                </p>
              </div>

              <div>
                <label className="block text-sm text-white mb-2">
                  自动清理周期: {settings.cleanupDays} 天
                </label>
                <input
                  type="range"
                  min="1"
                  max="30"
                  step="1"
                  value={settings.cleanupDays}
                  onChange={(e) =>
                    updateSettings({ cleanupDays: parseInt(e.target.value) })
                  }
                  className="w-full h-2 bg-indigo-800 rounded-lg appearance-none cursor-pointer accent-violet-500"
                />
                <p className="text-xs text-violet-400/70 mt-1">
                  超过此天数的非收藏记录将被自动清理
                </p>
              </div>

              <div>
                <label className="block text-sm text-white mb-2">
                  图片压缩质量: {Math.round(settings.imageQuality * 100)}%
                </label>
                <input
                  type="range"
                  min="0.1"
                  max="1"
                  step="0.1"
                  value={settings.imageQuality}
                  onChange={(e) =>
                    updateSettings({ imageQuality: parseFloat(e.target.value) })
                  }
                  className="w-full h-2 bg-indigo-800 rounded-lg appearance-none cursor-pointer accent-violet-500"
                />
                <p className="text-xs text-violet-400/70 mt-1">
                  更高质量占用更多存储空间
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-medium text-violet-300 uppercase tracking-wider">
              数据管理
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleExport}
                className="flex items-center justify-center gap-2 px-4 py-3 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 rounded-lg transition-colors border border-cyan-500/30"
              >
                <Download className="w-4 h-4" />
                导出数据
              </button>
              <button
                onClick={handleImport}
                className="flex items-center justify-center gap-2 px-4 py-3 bg-violet-500/20 hover:bg-violet-500/30 text-violet-400 rounded-lg transition-colors border border-violet-500/30"
              >
                <Upload className="w-4 h-4" />
                导入数据
              </button>
            </div>

            <button
              onClick={handleCleanup}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 rounded-lg transition-colors border border-amber-500/30"
            >
              <Trash2 className="w-4 h-4" />
              立即清理过期记录
            </button>

            {!showClearConfirm ? (
              <button
                onClick={() => setShowClearConfirm(true)}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-colors border border-red-500/30"
              >
                <Trash2 className="w-4 h-4" />
                清空所有记录
              </button>
            ) : (
              <div className="p-4 bg-red-500/10 rounded-lg border border-red-500/30">
                <p className="text-sm text-red-400 mb-3">
                  确定要清空所有记录吗？此操作不可恢复。
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={handleClearAll}
                    className="flex-1 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
                  >
                    确认清空
                  </button>
                  <button
                    onClick={() => setShowClearConfirm(false)}
                    className="flex-1 px-4 py-2 bg-indigo-800 hover:bg-indigo-700 text-white rounded-lg transition-colors flex items-center justify-center gap-1"
                  >
                    <XCircle className="w-4 h-4" />
                    取消
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="p-4 bg-indigo-800/30 rounded-lg border border-violet-500/10">
            <h4 className="text-sm font-medium text-white mb-2">关于剪贴板权限</h4>
            <p className="text-xs text-violet-400/70 leading-relaxed">
              由于浏览器安全限制，剪贴板读取需要用户授权。
              当您在本页面内复制内容时会被自动捕获。
              其他页面的复制内容可通过"手动添加"按钮导入。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
