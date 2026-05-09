import { Layout } from "@/components/layout";
import { useSearchVideos, getSearchVideosQueryKey } from "@workspace/api-client-react";
import { VideoCard } from "@/components/video-card";
import { Loader2 } from "lucide-react";
import { useSearch } from "wouter";

export default function Search() {
  const search = useSearch();
  const searchParams = new URLSearchParams(search);
  const q = searchParams.get("q") || "";

  const { data: searchResults, isLoading, isError } = useSearchVideos({ q }, {
    query: {
      enabled: !!q,
      queryKey: getSearchVideosQueryKey({ q }),
    }
  });

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-white">نتائج البحث عن: {q}</h1>
        
        {isLoading && (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        )}

        {isError && (
          <div className="text-center text-red-500 py-12">
            حدث خطأ أثناء البحث.
          </div>
        )}

        {searchResults && searchResults.items.length === 0 && (
          <div className="text-center text-muted-foreground py-12">
            لا توجد نتائج مطابقة لبحثك.
          </div>
        )}

        {searchResults && searchResults.items.length > 0 && (
          <div className="flex flex-col gap-4 max-w-4xl mx-auto">
            {searchResults.items.map((video) => (
              <div key={video.videoId} className="flex flex-col sm:flex-row gap-4 group cursor-pointer" onClick={() => window.location.href = `/watch/${video.videoId}`}>
                <div className="w-full sm:w-64 sm:shrink-0 aspect-video rounded-xl overflow-hidden bg-muted relative">
                  <img src={video.thumbnail.url} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  {video.duration && <div className="absolute bottom-1.5 left-1.5 bg-black/80 px-1 text-xs rounded text-white">{video.duration}</div>}
                </div>
                <div className="flex-1 min-w-0 py-1">
                  <h3 className="font-semibold text-base sm:text-lg line-clamp-2 group-hover:text-primary transition-colors text-white leading-tight">
                    {video.title}
                  </h3>
                  <div className="text-xs text-muted-foreground mt-1 mb-2">
                    {video.channelTitle} • {video.viewCount} مشاهدة
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2">
                    {video.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}