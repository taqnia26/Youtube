import { Link } from "wouter";
import { formatDistanceToNow } from "date-fns";
import { ar } from "date-fns/locale";
import type { VideoItem } from "@workspace/api-client-react/src/generated/api.schemas";

export function VideoCard({ video }: { video: VideoItem }) {
  return (
    <Link href={`/watch/${video.videoId}`} className="group flex flex-col gap-2" data-testid={`card-video-${video.videoId}`}>
      <div className="relative aspect-video rounded-xl overflow-hidden bg-muted">
        <img 
          src={video.thumbnail.url} 
          alt={video.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {video.duration && (
          <div className="absolute bottom-1.5 left-1.5 bg-black/80 px-1.5 py-0.5 text-xs rounded text-white font-medium">
            {video.duration}
          </div>
        )}
      </div>
      <div className="flex gap-3 px-1">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-sm line-clamp-2 leading-tight group-hover:text-primary transition-colors text-white">
            {video.title}
          </h3>
          <div className="text-sm text-muted-foreground mt-1 line-clamp-1">
            {video.channelTitle}
          </div>
          <div className="text-xs text-muted-foreground flex items-center gap-1">
            {video.viewCount && <span>{video.viewCount} مشاهدة</span>}
            {video.viewCount && <span>•</span>}
            <span>{formatDistanceToNow(new Date(video.publishedAt), { addSuffix: true, locale: ar })}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}