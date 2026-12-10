'use client';

import { useCallback, useEffect, useState } from 'react';
import ChatWindow from '@/components/ChatWindow';
import IngestForm from '@/components/IngestForm';
import VideoList from '@/components/VideoList';
import { deleteVideo, listVideos, type Video } from '@/lib/api';

export default function Home() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const refresh = useCallback(async () => {
    try {
      setVideos(await listVideos());
      setLoadError('');
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Could not load videos');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  function toggle(videoId: string) {
    setSelected((prev) =>
      prev.includes(videoId) ? prev.filter((id) => id !== videoId) : [...prev, videoId],
    );
  }

  async function remove(videoId: string) {
    try {
      await deleteVideo(videoId);
      setSelected((prev) => prev.filter((id) => id !== videoId));
      await refresh();
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Could not delete the video');
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 md:h-screen md:overflow-hidden">
      <main className="mx-auto flex max-w-6xl flex-col gap-6 p-6 md:h-full md:flex-row">
        <aside className="flex w-full flex-col gap-6 md:h-full md:min-h-0 md:w-96 md:shrink-0">
          <header className="shrink-0">
            <h1 className="text-xl font-semibold">CreatorJoy Video Intelligence</h1>
            <p className="text-sm text-slate-600">
              Turn YouTube and Instagram videos into a knowledge base you can chat with.
            </p>
          </header>

          <section className="shrink-0 rounded-xl border border-slate-200 bg-white p-4">
            <IngestForm onIngested={() => refresh()} />
          </section>

          <section className="flex flex-col md:min-h-0 md:flex-1">
            <h2 className="mb-2 shrink-0 text-sm font-semibold text-slate-700">
              Your videos {selected.length > 0 && `(${selected.length} selected)`}
            </h2>
            {loadError && <p className="mb-2 shrink-0 text-sm text-red-600">{loadError}</p>}
            <div className="md:min-h-0 md:flex-1 md:overflow-y-auto md:pr-1">
              <VideoList
                videos={videos}
                selected={selected}
                loading={loading}
                onToggle={toggle}
                onDelete={remove}
              />
            </div>
          </section>
        </aside>

        <section className="h-[80vh] overflow-hidden rounded-xl border border-slate-200 bg-white md:h-full md:min-h-0 md:flex-1">
          <ChatWindow selectedVideoIds={selected} hasVideos={videos.length > 0} />
        </section>
      </main>
    </div>
  );
}