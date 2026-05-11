import { useEffect, useState, useRef } from "react";
import { Layout } from "@/components/layout";
import { 
  useGetVideoDetails, 
  useGetTrendingVideos,
  useGetMyPlaylists,
  useAddVideoToPlaylist,
  getGetVideoDetailsQueryKey,
  getGetMyPlaylistsQueryKey
} from "@workspace/api-client-react";
import { VideoCard } from "@/components/video-card";
import { Loader2, Plus, Check } from "lucide-react";
import { useRoute } from "wouter";
import { Show, useUser } from "@clerk/react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

export default function Watch() {
  const [, params] = useRoute("/watch/:videoId");
  const videoId = params?.videoId || "";
  const [isHidden, setIsHidden] = useState(false);
  const [descExpanded, setDescExpanded] = useState(false);
  const { isSignedIn } = useUser();

  const { data: video, isLoading, isError } = useGetVideoDetails(videoId, {
    query: {
      enabled: !!videoId,
      queryKey: getGetVideoDetailsQueryKey(videoId)
    }
  });

  const { data: trendingVideos } = useGetTrendingVideos();
  const { data: playlists } = useGetMyPlaylists({ query: { enabled: !!isSignedIn, queryKey: getGetMyPlaylistsQueryKey() } });
  
  const addToPlaylistMutation = useAddVideoToPlaylist();

  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsHidden(document.hidden);
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  // Save to watch history for personalised recommendations & history page
  useEffect(() => {
    if (!video) return;
    try {
      const MAX = 30;
      const stored = localStorage.getItem("ytube_watch_history");
      const history: Array<{
        videoId: string;
        title: string;
        channelTitle: string;
        thumbnailUrl: string;
        duration: string | null;
        viewCount: string | null;
        publishedAt: string;
        watchedAt: string;
      }> = stored ? JSON.parse(stored) : [];

      const entry = {
        videoId: video.videoId,
        title: video.title,
        channelTitle: video.channelTitle,
        thumbnailUrl: video.thumbnail.url,
        duration: video.duration ?? null,
        viewCount: video.viewCount ?? null,
        publishedAt: video.publishedAt,
        watchedAt: new Date().toISOString(),
      };
      const filtered = history.filter((h) => h.videoId !== entry.videoId);
      filtered.unshift(entry);
      localStorage.setItem(
        "ytube_watch_history",
        JSON.stringify(filtered.slice(0, MAX))
      );
    } catch {
      // ignore storage errors
    }
  }, [video]);

  const handleAddToPlaylist = (playlistId: number) => {
    if (!video) return;

    addToPlaylistMutation.mutate({
      playlistId,
      data: {
        videoId: video.videoId,
        title: video.title,
        channelTitle: video.channelTitle,
        thumbnailUrl: video.thumbnail.url,
        duration: video.duration || undefined
      }
    }, {
      onSuccess: () => {
        toast.success("تمت إضافة الفيديو إلى قائمة التشغيل بنجاح");
      },
      onError: () => {
        toast.error("حدث خطأ أثناء إضافة الفيديو");
      }
    });
  };

  return (
    <Layout>
      <div className="flex flex-col lg:flex-row gap-6 max-w-7xl mx-auto">
        {/* Main Content */}
        <div className="flex-1 min-w-0">
          <div className="aspect-video bg-black rounded-xl overflow-hidden">
            {videoId && (
              <iframe
                width="100%"
                height="100%"
                src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`}
                title="YouTube video player"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="w-full h-full"
              ></iframe>
            )}
          </div>

          {isLoading && (
            <div className="py-8 flex justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          )}

          {video && (
            <div className="mt-4 space-y-4">
              <h1 className="text-xl sm:text-2xl font-bold text-white leading-tight">
                {video.title}
              </h1>
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground font-bold">
                    {video.channelTitle[0]}
                  </div>
                  <div>
                    <div className="font-semibold text-white">{video.channelTitle}</div>
                    <div className="text-sm text-muted-foreground text-xs">قناة</div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Show when="signed-in">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="secondary" className="rounded-full gap-2 px-4">
                          <Plus className="w-4 h-4" />
                          حفظ
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" side="bottom" className="w-60 bg-zinc-900 border border-zinc-700 shadow-xl rounded-xl p-1">
                        <DropdownMenuLabel className="text-xs text-zinc-400 px-3 py-2 font-normal">حفظ في قائمة تشغيل</DropdownMenuLabel>
                        <DropdownMenuSeparator className="bg-zinc-700 my-1" />
                        {playlists && playlists.length > 0 ? (
                          playlists.map(playlist => (
                            <DropdownMenuItem
                              key={playlist.id}
                              onClick={() => handleAddToPlaylist(playlist.id)}
                              className="cursor-pointer rounded-lg px-3 py-2 text-sm text-white hover:bg-zinc-800 focus:bg-zinc-800 flex items-center gap-2"
                            >
                              <div className="w-7 h-7 rounded-md bg-zinc-700 flex items-center justify-center shrink-0">
                                <Plus className="w-3.5 h-3.5 text-zinc-300" />
                              </div>
                              <span className="flex-1 truncate">{playlist.name}</span>
                            </DropdownMenuItem>
                          ))
                        ) : (
                          <div className="px-3 py-4 text-sm text-zinc-400 text-center">
                            لا توجد قوائم تشغيل بعد
                          </div>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </Show>
                </div>
              </div>

              <div className="bg-card rounded-xl p-4 mt-4 text-sm text-foreground/90">
                <div className="font-medium mb-2 text-white">
                  {video.viewCount} مشاهدة • {new Date(video.publishedAt).toLocaleDateString('ar-EG')}
                </div>
                <p className={`whitespace-pre-wrap leading-relaxed ${!descExpanded ? "line-clamp-3" : ""}`}>
                  {video.description}
                </p>
                {video.description && video.description.length > 150 && (
                  <button
                    onClick={() => setDescExpanded(v => !v)}
                    className="mt-2 text-xs font-semibold text-primary hover:underline"
                  >
                    {descExpanded ? "عرض أقل" : "عرض المزيد"}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="w-full lg:w-[350px] xl:w-[400px] shrink-0">
          <h3 className="font-bold text-lg mb-4 text-white">فيديوهات ذات صلة</h3>
          <div className="flex flex-col gap-3">
            {trendingVideos?.items.map(v => (
              <div key={v.videoId} className="flex gap-2 group cursor-pointer" onClick={() => window.location.href = `/watch/${v.videoId}`}>
                <div className="w-40 shrink-0 aspect-video rounded-lg overflow-hidden relative bg-muted">
                  <img src={v.thumbnail.url} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  {v.duration && <div className="absolute bottom-1 left-1 bg-black/80 px-1 text-[10px] rounded text-white">{v.duration}</div>}
                </div>
                <div className="flex-1 py-0.5 min-w-0">
                  <h4 className="font-semibold text-sm line-clamp-2 leading-tight group-hover:text-primary transition-colors text-white">{v.title}</h4>
                  <div className="text-xs text-muted-foreground mt-1">{v.channelTitle}</div>
                  <div className="text-xs text-muted-foreground">{v.viewCount} مشاهدة</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {isHidden && (
        <div className="fixed bottom-4 left-4 bg-primary text-primary-foreground px-4 py-2 rounded-full shadow-lg text-sm font-medium z-50 flex items-center gap-2 animate-in slide-in-from-bottom-5">
          <div className="w-2 h-2 rounded-full bg-white animate-pulse"></div>
          يعمل في الخلفية
        </div>
      )}
    </Layout>
  );
}