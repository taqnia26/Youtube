import { Layout } from "@/components/layout";
import { useGetMyPlaylists, useGetPlaylistSummary, useCreatePlaylist, getGetMyPlaylistsQueryKey, getGetPlaylistSummaryQueryKey } from "@workspace/api-client-react";
import { PlaylistCard } from "@/components/playlist-card";
import { Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

export default function Playlists() {
  const queryClient = useQueryClient();
  const { data: playlists, isLoading } = useGetMyPlaylists();
  const { data: summary } = useGetPlaylistSummary();
  const createPlaylist = useCreatePlaylist();
  
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    createPlaylist.mutate({
      data: { name, description }
    }, {
      onSuccess: () => {
        toast.success("تم إنشاء قائمة التشغيل بنجاح");
        setOpen(false);
        setName("");
        setDescription("");
        queryClient.invalidateQueries({ queryKey: getGetMyPlaylistsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetPlaylistSummaryQueryKey() });
      },
      onError: () => {
        toast.error("حدث خطأ أثناء الإنشاء");
      }
    });
  };

  return (
    <Layout>
      <div className="space-y-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white">قوائم التشغيل الخاصة بي</h1>
          
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2 rounded-full">
                <Plus className="w-4 h-4" />
                قائمة جديدة
              </Button>
            </DialogTrigger>
            <DialogContent dir="rtl" className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>إنشاء قائمة تشغيل جديدة</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="name">الاسم</Label>
                  <Input 
                    id="name" 
                    value={name} 
                    onChange={(e) => setName(e.target.value)} 
                    placeholder="مثال: موسيقى هادئة"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">الوصف (اختياري)</Label>
                  <Input 
                    id="description" 
                    value={description} 
                    onChange={(e) => setDescription(e.target.value)} 
                    placeholder="وصف قصير لقائمة التشغيل"
                  />
                </div>
                <Button type="submit" className="w-full" disabled={createPlaylist.isPending}>
                  {createPlaylist.isPending ? "جاري الإنشاء..." : "إنشاء"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {summary && (
          <div className="flex gap-4 mb-6">
            <div className="bg-card p-4 rounded-xl border border-border flex-1">
              <div className="text-sm text-muted-foreground">إجمالي القوائم</div>
              <div className="text-2xl font-bold text-white">{summary.totalPlaylists}</div>
            </div>
            <div className="bg-card p-4 rounded-xl border border-border flex-1">
              <div className="text-sm text-muted-foreground">إجمالي الفيديوهات</div>
              <div className="text-2xl font-bold text-white">{summary.totalVideos}</div>
            </div>
          </div>
        )}
        
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : playlists?.length === 0 ? (
          <div className="text-center py-20 bg-card rounded-xl border border-border border-dashed">
            <h2 className="text-xl font-semibold mb-2">لا توجد قوائم تشغيل</h2>
            <p className="text-muted-foreground mb-4">قم بإنشاء قائمتك الأولى للبدء في حفظ الفيديوهات</p>
            <Button onClick={() => setOpen(true)} variant="outline">إنشاء قائمة تشغيل</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {playlists?.map((playlist) => (
              <PlaylistCard key={playlist.id} playlist={playlist} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}