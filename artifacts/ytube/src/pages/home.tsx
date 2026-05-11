import { useMemo } from "react";
import { Layout } from "@/components/layout";
import { useGetTrendingVideos, useSearchVideos } from "@workspace/api-client-react";
import { VideoCard } from "@/components/video-card";
import { Loader2 } from "lucide-react";

interface HistoryEntry {
  videoId?: string;
  channelTitle: string;
  title: string;
}

function buildRecommendationQuery(): string | null {
  try {
    const stored = localStorage.getItem("ytube_watch_history");
    if (!stored) return null;
    const history: HistoryEntry[] = JSON.parse(stored);
    if (!history.length) return null;

    // Count channel frequency to find what the user watches most
    const freq: Record<string, number> = {};
    for (const h of history) {
      if (h.channelTitle) freq[h.channelTitle] = (freq[h.channelTitle] || 0) + 1;
    }

    // Pick the most-watched channel, falling back to most recent
    const topChannel = Object.entries(freq).sort((a, b) => b[1] - a[1])[0]?.[0];
    return topChannel || history[0].channelTitle;
  } catch {
    return null;
  }
}

export default function Home() {
  const recommendationQuery = useMemo(() => buildRecommendationQuery(), []);
  const hasHistory = !!recommendationQuery;

  const {
    data: trendingVideos,
    isLoading: trendingLoading,
    isError: trendingError,
  } = useGetTrendingVideos({ query: { enabled: !hasHistory } });

  const {
    data: recommendedVideos,
    isLoading: recLoading,
    isError: recError,
  } = useSearchVideos(
    { q: recommendationQuery ?? "", maxResults: 24 },
    { query: { enabled: hasHistory } }
  );

  const isLoading = hasHistory ? recLoading : trendingLoading;
  const isError = hasHistory ? recError : trendingError;
  const videos = hasHistory ? recommendedVideos?.items : trendingVideos?.items;
  const title = hasHistory ? "مقترح لك" : "المحتوى الرائج";

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-white">{title}</h1>

        {isLoading && (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        )}

        {isError && (
          <div className="text-center text-red-500 py-12">
            حدث خطأ أثناء تحميل الفيديوهات.
          </div>
        )}

        {videos && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {videos.map((video) => (
              <VideoCard key={video.videoId} video={video} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
