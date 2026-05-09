import { Layout } from "@/components/layout";
import { useGetTrendingVideos } from "@workspace/api-client-react";
import { VideoCard } from "@/components/video-card";
import { Loader2 } from "lucide-react";

export default function Home() {
  const { data: trendingVideos, isLoading, isError } = useGetTrendingVideos();

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-white">المحتوى الرائج</h1>
        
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

        {trendingVideos && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {trendingVideos.items.map((video) => (
              <VideoCard key={video.videoId} video={video} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}