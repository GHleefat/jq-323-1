import { X, Download } from 'lucide-react';
import { useClipboardStore } from '../store/useClipboardStore';

export function ImagePreview() {
  const { previewImage, setPreviewImage } = useClipboardStore();

  if (!previewImage) return null;

  const handleDownload = () => {
    const a = document.createElement('a');
    a.href = previewImage;
    a.download = `clipboard-image-${Date.now()}.jpg`;
    a.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-indigo-950/95 backdrop-blur-md"
      onClick={() => setPreviewImage(null)}
    >
      <div className="relative max-w-5xl max-h-[90vh] m-4">
        <button
          onClick={() => setPreviewImage(null)}
          className="absolute -top-4 -right-4 z-10 p-2 bg-violet-600 hover:bg-violet-500 text-white rounded-full shadow-lg transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            handleDownload();
          }}
          className="absolute -top-4 -left-4 z-10 p-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-full shadow-lg transition-colors"
        >
          <Download className="w-5 h-5" />
        </button>

        <img
          src={previewImage}
          alt="Preview"
          className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        />
      </div>
    </div>
  );
}
