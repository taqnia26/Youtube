import { Router, type IRouter } from "express";
import { getAuth } from "@clerk/express";
import { eq, and, count, sql } from "drizzle-orm";
import { db, playlistsTable, playlistVideosTable } from "@workspace/db";
import {
  CreatePlaylistBody,
  UpdatePlaylistBody,
  UpdatePlaylistParams,
  GetPlaylistParams,
  DeletePlaylistParams,
  AddVideoToPlaylistParams,
  AddVideoToPlaylistBody,
  RemoveVideoFromPlaylistParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

const requireAuth = (req: any, res: any, next: any) => {
  const auth = getAuth(req);
  const userId = auth?.sessionClaims?.userId || auth?.userId;
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  req.userId = userId;
  next();
};

async function getPlaylistWithCount(id: number) {
  const [playlist] = await db
    .select({
      id: playlistsTable.id,
      name: playlistsTable.name,
      description: playlistsTable.description,
      userId: playlistsTable.userId,
      createdAt: playlistsTable.createdAt,
      updatedAt: playlistsTable.updatedAt,
      videoCount: count(playlistVideosTable.id),
    })
    .from(playlistsTable)
    .leftJoin(playlistVideosTable, eq(playlistVideosTable.playlistId, playlistsTable.id))
    .where(eq(playlistsTable.id, id))
    .groupBy(playlistsTable.id);

  return playlist;
}

// GET /playlists - get all playlists for authenticated user
router.get("/playlists", requireAuth, async (req: any, res): Promise<void> => {
  const playlists = await db
    .select({
      id: playlistsTable.id,
      name: playlistsTable.name,
      description: playlistsTable.description,
      userId: playlistsTable.userId,
      createdAt: playlistsTable.createdAt,
      updatedAt: playlistsTable.updatedAt,
      videoCount: count(playlistVideosTable.id),
    })
    .from(playlistsTable)
    .leftJoin(playlistVideosTable, eq(playlistVideosTable.playlistId, playlistsTable.id))
    .where(eq(playlistsTable.userId, req.userId))
    .groupBy(playlistsTable.id)
    .orderBy(playlistsTable.createdAt);

  res.json(playlists);
});

// POST /playlists - create a new playlist
router.post("/playlists", requireAuth, async (req: any, res): Promise<void> => {
  const parsed = CreatePlaylistBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [playlist] = await db
    .insert(playlistsTable)
    .values({ ...parsed.data, userId: req.userId })
    .returning();

  const result = await getPlaylistWithCount(playlist.id);
  res.status(201).json(result);
});

// GET /playlists/stats/summary - get summary stats (must be before /:playlistId)
router.get("/playlists/stats/summary", requireAuth, async (req: any, res): Promise<void> => {
  const [totals] = await db
    .select({
      totalPlaylists: count(playlistsTable.id),
    })
    .from(playlistsTable)
    .where(eq(playlistsTable.userId, req.userId));

  const [videoTotals] = await db
    .select({
      totalVideos: count(playlistVideosTable.id),
    })
    .from(playlistVideosTable)
    .innerJoin(playlistsTable, eq(playlistVideosTable.playlistId, playlistsTable.id))
    .where(eq(playlistsTable.userId, req.userId));

  const recentPlaylists = await db
    .select({
      id: playlistsTable.id,
      name: playlistsTable.name,
      description: playlistsTable.description,
      userId: playlistsTable.userId,
      createdAt: playlistsTable.createdAt,
      updatedAt: playlistsTable.updatedAt,
      videoCount: count(playlistVideosTable.id),
    })
    .from(playlistsTable)
    .leftJoin(playlistVideosTable, eq(playlistVideosTable.playlistId, playlistsTable.id))
    .where(eq(playlistsTable.userId, req.userId))
    .groupBy(playlistsTable.id)
    .orderBy(sql`${playlistsTable.updatedAt} DESC`)
    .limit(5);

  res.json({
    totalPlaylists: totals?.totalPlaylists ?? 0,
    totalVideos: videoTotals?.totalVideos ?? 0,
    recentPlaylists,
  });
});

// GET /playlists/:playlistId - get playlist with videos
router.get("/playlists/:playlistId", requireAuth, async (req: any, res): Promise<void> => {
  const params = GetPlaylistParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const playlist = await getPlaylistWithCount(params.data.playlistId);
  if (!playlist || playlist.userId !== req.userId) {
    res.status(404).json({ error: "Playlist not found" });
    return;
  }

  const videos = await db
    .select()
    .from(playlistVideosTable)
    .where(eq(playlistVideosTable.playlistId, params.data.playlistId))
    .orderBy(playlistVideosTable.addedAt);

  res.json({ ...playlist, videos });
});

// PATCH /playlists/:playlistId - update a playlist
router.patch("/playlists/:playlistId", requireAuth, async (req: any, res): Promise<void> => {
  const params = UpdatePlaylistParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdatePlaylistBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const existing = await getPlaylistWithCount(params.data.playlistId);
  if (!existing || existing.userId !== req.userId) {
    res.status(404).json({ error: "Playlist not found" });
    return;
  }

  await db
    .update(playlistsTable)
    .set(parsed.data)
    .where(eq(playlistsTable.id, params.data.playlistId));

  const updated = await getPlaylistWithCount(params.data.playlistId);
  res.json(updated);
});

// DELETE /playlists/:playlistId - delete a playlist
router.delete("/playlists/:playlistId", requireAuth, async (req: any, res): Promise<void> => {
  const params = DeletePlaylistParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const existing = await getPlaylistWithCount(params.data.playlistId);
  if (!existing || existing.userId !== req.userId) {
    res.status(404).json({ error: "Playlist not found" });
    return;
  }

  await db.delete(playlistsTable).where(eq(playlistsTable.id, params.data.playlistId));
  res.sendStatus(204);
});

// POST /playlists/:playlistId/videos - add a video to a playlist
router.post("/playlists/:playlistId/videos", requireAuth, async (req: any, res): Promise<void> => {
  const params = AddVideoToPlaylistParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = AddVideoToPlaylistBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const playlist = await getPlaylistWithCount(params.data.playlistId);
  if (!playlist || playlist.userId !== req.userId) {
    res.status(404).json({ error: "Playlist not found" });
    return;
  }

  const [video] = await db
    .insert(playlistVideosTable)
    .values({ ...parsed.data, playlistId: params.data.playlistId })
    .returning();

  res.status(201).json(video);
});

// DELETE /playlists/:playlistId/videos/:videoId - remove a video from a playlist
router.delete(
  "/playlists/:playlistId/videos/:videoId",
  requireAuth,
  async (req: any, res): Promise<void> => {
    const params = RemoveVideoFromPlaylistParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const playlist = await getPlaylistWithCount(params.data.playlistId);
    if (!playlist || playlist.userId !== req.userId) {
      res.status(404).json({ error: "Playlist not found" });
      return;
    }

    await db
      .delete(playlistVideosTable)
      .where(
        and(
          eq(playlistVideosTable.playlistId, params.data.playlistId),
          eq(playlistVideosTable.videoId, params.data.videoId)
        )
      );

    res.sendStatus(204);
  }
);

export default router;
