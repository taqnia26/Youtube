import { Layout } from "@/components/layout";
import { 
  useGetPlaylist, 
  useRemoveVideoFromPlaylist, 
  useDeletePlaylist,
  getGetPlaylistQueryKey 
} from "@workspace/api-client-react";
import { Loader2, Play, Trash2, Edit } from "lucide-react";
import { useRoute, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function PlaylistDetail() {
  const [, params] = useRoute("/playlists/:id");
  const playlistId = parseInt(params?.id || "0", 10);
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const { data: playlist, isLoading } = useGetPlaylist(playlistId, {
    query: {
      enabled: !!playlistId,
      queryKey: getGetPlaylistQueryKey(playlistId)
    }
  });

  const removeVideo = useRemoveVideoFromPlaylist();
  const deletePlaylist = useDeletePlaylist();

  const handleRemoveVideo = (videoId: string) => {
    removeVideo.mutate({
      playlistId,
      videoId
    }, {
      onSuccess: () => {
        toast.success("تم إزالة الفيديو");
        queryClient.invalidateQueries({ queryKey: getGetPlaylistQueryKey(playlistId) });
      }
    });
  };

  const handleDeletePlaylist = () => {
    deletePlaylist.mutate({
      playlistId
    }, {
      onSuccess: () => {
        toast.success("تم حذف قائمة التشغيل");
        setLocation("/playlists");
      }
    });
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-[50vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (!playlist) return <Layout><div className="text-center py-12">قائمة التشغيل غير موجودة</div></Layout>;

  const firstVideoId = playlist.videos[0]?.videoId;

  return (
    <Layout>
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row gap-8">
        
        {/* Playlist Header/Sidebar */}
        <div className="w-full md:w-80 shrink-0 flex flex-col gap-4">
          <div className="aspect-video w-full rounded-xl overflow-hidden bg-card border border-border flex items-center justify-center shadow-lg">
            {playlist.videos.length > 0 ? (
              <img src={playlist.videos[0].thumbnailUrl} className="w-full h-full object-cover opacity-50 blur-sm scale-110" />
            ) : (
              <div className="text-muted-foreground text-sm">فارغة</div>
            )}
            {playlist.videos.length > 0 && (
              <img src={playlist.videos[0].thumbnailUrl} className="absolute w-[80%] h-[80%] object-cover rounded shadow-2xl" />
            )}
          </div>
          
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">{playlist.name}</h1>
            {playlist.description && <p className="text-muted-foreground text-sm mb-4">{playlist.description}</p>}
            <div className="text-sm text-muted-foreground flex gap-2">
              <span>{playlist.videos.length} فيديو</span>
            </div>
          </div>

          <div className="flex flex-col gap-2 mt-2">
            <Button 
              className="w-full gap-2 rounded-full" 
              onClick={() => firstVideoId && setLocation(`/watch/${firstVideoId}`)}
              disabled={playlist.videos.length === 0}
            >
              <Play className="w-4 h-4" /> تشغيل الكل
            </Button>
            
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="w-full gap-2 rounded-full bg-destructive/20 text-destructive hover:bg-destructive/30">
                  <Trash2 className="w-4 h-4" /> حذف القائمة
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent dir="rtl">
                <AlertDialogHeader>
                  <AlertDialogTitle>هل أنت متأكد؟</AlertDialogTitle>
                  <AlertDialogDescription>
                    سيتم حذف قائمة التشغيل "{playlist.name}" نهائياً ولا يمكن التراجع عن هذا الإجراء.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter className="flex-row-reverse sm:space-x-reverse">
                  <AlertDialogCancel>إلغاء</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDeletePlaylist} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    نعم، احذف
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>

        {/* Video List */}
        <div className="flex-1 flex flex-col gap-2">
          {playlist.videos.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground bg-card rounded-xl border border-border border-dashed">
              لا توجد فيديوهات في هذه القائمة بعد.
            </div>
          ) : (
            playlist.videos.map((video, index) => (
              <div key={video.id} className="group flex gap-4 p-2 hover:bg-card rounded-xl transition-colors border border-transparent hover:border-border">
                <div className="w-8 shrink-0 flex items-center justify-center text-muted-foreground font-medium">
                  {index + 1}
                </div>
                <div className="w-32 sm:w-40 shrink-0 aspect-video rounded-lg overflow-hidden relative cursor-pointer" onClick={() => setLocation(`/watch/${video.videoId}`)}>
                  <img src={video.thumbnailUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  {video.duration && <div className="absolute bottom-1 left-1 bg-black/80 px-1 text-[10px] rounded text-white">{video.duration}</div>}
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-center py-1">
                  <h4 className="font-semibold text-sm sm:text-base line-clamp-2 leading-tight group-hover:text-primary transition-colors cursor-pointer" onClick={() => setLocation(`/watch/${video.videoId}`)}>
                    {video.title}
                  </h4>
                  <div className="text-xs sm:text-sm text-muted-foreground mt-1">
                    {video.channelTitle}
                  </div>
                </div>
                <div className="shrink-0 flex items-center px-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button variant="ghost" size="icon" onClick={() => handleRemoveVideo(video.videoId)} title="إزالة من القائمة" className="text-muted-foreground hover:text-destructive hover:bg-destructive/10">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
        
      </div>
    </Layout>
  );
}