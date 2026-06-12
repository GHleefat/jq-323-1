import { Header } from '@/components/Header';
import { FilterTabs } from '@/components/FilterTabs';
import { ClipboardList } from '@/components/ClipboardList';
import { SettingsPanel } from '@/components/SettingsPanel';
import { ImagePreview } from '@/components/ImagePreview';
import { useAutoCleanup } from '@/hooks/useAutoCleanup';

export default function Home() {
  useAutoCleanup();

  return (
    <div className="relative z-10 min-h-screen">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-6">
          <FilterTabs />
        </div>

        <ClipboardList />
      </main>

      <SettingsPanel />
      <ImagePreview />
    </div>
  );
}