import { Link } from "wouter";
import { ListVideo } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ar } from "date-fns/locale";
import type { Playlist } from "@workspace/api-client-react/src/generated/api.schemas";

export function PlaylistCard({ playlist }: { playlist: Playlist }) {
  return (
    <Link href={`/playlists/${playlist.id}`} className="group flex flex-col gap-2" data-testid={`card-playlist-${playlist.id}`}>
      <div className="relative aspect-video rounded-xl overflow-hidden bg-muted flex items-center justify-center transition-colors group-hover:bg-muted/80 border border-border">
        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10">
          <span className="text-white font-medium flex items-center gap-2">
            <ListVideo className="w-5 h-5" />
            تشغيل الكل
          </span>
        </div>
        <ListVideo className="w-12 h-12 text-muted-foreground group-hover:scale-110 transition-transform duration-300" />
        
        <div className="absolute bottom-0 left-0 right-0 bg-black/80 px-2 py-1 flex items-center justify-between text-xs text-white">
          <span>{playlist.videoCount} فيديو</span>
        </div>
      </div>
      <div className="px-1">
        <h3 className="font-semibold text-sm line-clamp-1 group-hover:text-primary transition-colors text-white">
          {playlist.name}
        </h3>
        {playlist.description && (
          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
            {playlist.description}
          </p>
        )}
        <div className="text-xs text-muted-foreground mt-1">
          تم التحديث {formatDistanceToNow(new Date(playlist.updatedAt), { addSuffix: true, locale: ar })}
        </div>
      </div>
    </Link>
  );
}