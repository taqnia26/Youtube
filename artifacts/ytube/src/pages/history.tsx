import { useState, useEffect } from "react";
import { Layout } from "@/components/layout";
import { Link } from "wouter";
import { formatDistanceToNow } from "date-fns";
import { ar } from "date-fns/locale";
import { History, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HistoryEntry {
  videoId: string;
  title: string;
  channelTitle: string;
  thumbnailUrl: string;
  duration: string | null;
  viewCount: string | null;
  publishedAt: string;
  watchedAt: string;
}

function readHistory(): HistoryEntry[] {
  try {
    const stored = localStorage.getItem("ytube_watch_history");
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export default function HistoryPage() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    setHistory(readHistory());
  }, []);

  const clearHistory = () => {
    try {
      localStorage.removeItem("ytube_watch_history");
    } catch {
      // ignore
    }
    setHistory([]);
  };

  const removeEntry = (videoId: string) => {
    const updated = history.filter((h) => h.videoId !== videoId);
    try {
      localStorage.setItem("ytube_watch_history", JSON.stringify(updated));
    } catch {
      // ignore
    }
    setHistory(updated);
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <History className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-bold text-white">تاريخ المشاهدة</h1>
          </div>
          {history.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearHistory}
              className="text-muted-foreground hover:text-red-400 gap-2"
            >
              <Trash2 className="w-4 h-4" />
              مسح الكل
            </Button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="text-center py-24 bg-card rounded-xl border border-border border-dashed">
            <History className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-lg font-semibold mb-2">لا يوجد تاريخ مشاهدة</h2>
            <p className="text-muted-foreground text-sm">
              الفيديوهات التي تشاهدها ستظهر هنا
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {history.map((entry) => (
              <div
                key={entry.videoId + entry.watchedAt}
                className="group flex gap-3 p-3 rounded-xl hover:bg-card transition-colors relative"
              >
                <Link
                  href={`/watch/${entry.videoId}`}
                  className="flex gap-3 flex-1 min-w-0"
                >
                  <div className="relative w-36 shrink-0" style={{ aspectRatio: "16/9" }}>
                    <img
                      src={entry.thumbnailUrl}
                      alt={entry.title}
                      className="w-full h-full object-cover rounded-lg"
                      loading="lazy"
                    />
                    {entry.duration && (
                      <span className="absolute bottom-1 left-1 bg-black/80 text-white text-[10px] px-1 rounded">
                        {entry.duration}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0 py-1">
                    <h3 className="font-semibold text-sm text-white line-clamp-2 leading-snug group-hover:text-primary transition-colors">
                      {entry.title}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      {entry.channelTitle}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {entry.viewCount && `${entry.viewCount} مشاهدة • `}
                      {entry.watchedAt && !isNaN(new Date(entry.watchedAt).getTime()) && (
                        <>
                          شاهدته{" "}
                          {formatDistanceToNow(new Date(entry.watchedAt), {
                            addSuffix: true,
                            locale: ar,
                          })}
                        </>
                      )}
                    </p>
                  </div>
                </Link>
                <button
                  onClick={() => removeEntry(entry.videoId)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg hover:bg-zinc-700 text-muted-foreground hover:text-red-400 shrink-0 self-center"
                  title="إزالة من التاريخ"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
