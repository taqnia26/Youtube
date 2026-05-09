import { Router, type IRouter } from "express";
import {
  SearchVideosQueryParams,
  GetTrendingVideosQueryParams,
  GetVideoDetailsParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;
const YOUTUBE_API_BASE = "https://www.googleapis.com/youtube/v3";

function formatDuration(iso: string): string {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return "0:00";
  const h = parseInt(match[1] || "0");
  const m = parseInt(match[2] || "0");
  const s = parseInt(match[3] || "0");
  const mm = h > 0 ? `${h}:${String(m).padStart(2, "0")}` : String(m);
  return `${mm}:${String(s).padStart(2, "0")}`;
}

function mapVideoItem(item: any, details?: any) {
  const id = item.id?.videoId || item.id || item.snippet?.resourceId?.videoId;
  const snippet = item.snippet || {};
  const stats = details?.statistics || {};
  const contentDetails = details?.contentDetails || {};

  return {
    videoId: id,
    title: snippet.title || "",
    description: snippet.description || "",
    channelTitle: snippet.channelTitle || "",
    channelId: snippet.channelId || "",
    publishedAt: snippet.publishedAt || new Date().toISOString(),
    duration: contentDetails.duration ? formatDuration(contentDetails.duration) : null,
    viewCount: stats.viewCount || null,
    likeCount: stats.likeCount || null,
    thumbnail: {
      url:
        snippet.thumbnails?.high?.url ||
        snippet.thumbnails?.medium?.url ||
        snippet.thumbnails?.default?.url ||
        "",
      width: snippet.thumbnails?.high?.width || null,
      height: snippet.thumbnails?.high?.height || null,
    },
  };
}

router.get("/youtube/search", async (req, res): Promise<void> => {
  const parsed = SearchVideosQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  if (!YOUTUBE_API_KEY) {
    res.status(503).json({ error: "YouTube API key not configured" });
    return;
  }

  const { q, pageToken, maxResults = 20 } = parsed.data;

  try {
    const params = new URLSearchParams({
      part: "snippet",
      type: "video",
      q: q as string,
      maxResults: String(maxResults),
      key: YOUTUBE_API_KEY,
      ...(pageToken ? { pageToken: pageToken as string } : {}),
    });

    const searchRes = await fetch(`${YOUTUBE_API_BASE}/search?${params}`);
    const searchData = await searchRes.json() as any;

    if (!searchRes.ok) {
      req.log.error({ status: searchRes.status, data: searchData }, "YouTube API error");
      res.status(502).json({ error: "YouTube API error" });
      return;
    }

    const videoIds = searchData.items?.map((i: any) => i.id?.videoId).filter(Boolean).join(",");

    let detailsMap: Record<string, any> = {};
    if (videoIds) {
      const detailsParams = new URLSearchParams({
        part: "contentDetails,statistics",
        id: videoIds,
        key: YOUTUBE_API_KEY,
      });
      const detailsRes = await fetch(`${YOUTUBE_API_BASE}/videos?${detailsParams}`);
      const detailsData = await detailsRes.json() as any;
      for (const item of detailsData.items || []) {
        detailsMap[item.id] = item;
      }
    }

    const items = (searchData.items || []).map((item: any) =>
      mapVideoItem(item, detailsMap[item.id?.videoId])
    );

    res.json({
      items,
      nextPageToken: searchData.nextPageToken || null,
      totalResults: searchData.pageInfo?.totalResults || items.length,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to search YouTube");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/youtube/trending", async (req, res): Promise<void> => {
  const parsed = GetTrendingVideosQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  if (!YOUTUBE_API_KEY) {
    res.status(503).json({ error: "YouTube API key not configured" });
    return;
  }

  const { pageToken, maxResults = 24 } = parsed.data;

  try {
    const params = new URLSearchParams({
      part: "snippet,contentDetails,statistics",
      chart: "mostPopular",
      regionCode: "SA",
      maxResults: String(maxResults),
      key: YOUTUBE_API_KEY,
      ...(pageToken ? { pageToken: pageToken as string } : {}),
    });

    const trendRes = await fetch(`${YOUTUBE_API_BASE}/videos?${params}`);
    const trendData = await trendRes.json() as any;

    if (!trendRes.ok) {
      req.log.error({ status: trendRes.status, data: trendData }, "YouTube trending API error");
      res.status(502).json({ error: "YouTube API error" });
      return;
    }

    const items = (trendData.items || []).map((item: any) => mapVideoItem(item, item));

    res.json({
      items,
      nextPageToken: trendData.nextPageToken || null,
      totalResults: trendData.pageInfo?.totalResults || items.length,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get trending videos");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/youtube/video/:videoId", async (req, res): Promise<void> => {
  const params = GetVideoDetailsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  if (!YOUTUBE_API_KEY) {
    res.status(503).json({ error: "YouTube API key not configured" });
    return;
  }

  const { videoId } = params.data;

  try {
    const queryParams = new URLSearchParams({
      part: "snippet,contentDetails,statistics",
      id: videoId,
      key: YOUTUBE_API_KEY,
    });

    const videoRes = await fetch(`${YOUTUBE_API_BASE}/videos?${queryParams}`);
    const videoData = await videoRes.json() as any;

    if (!videoRes.ok) {
      req.log.error({ status: videoRes.status }, "YouTube video API error");
      res.status(502).json({ error: "YouTube API error" });
      return;
    }

    const item = videoData.items?.[0];
    if (!item) {
      res.status(404).json({ error: "Video not found" });
      return;
    }

    res.json(mapVideoItem(item, item));
  } catch (err) {
    req.log.error({ err }, "Failed to get video details");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
