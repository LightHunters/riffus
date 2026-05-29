import prisma from "@/lib/prisma";
import { ProviderSong } from "@/modules/songs/types";

export async function findRecentSongs(limit: number) {
  return prisma.song.findMany({
    where: { lastPlayed: { not: null } },
    orderBy: { lastPlayed: "desc" },
    take: limit,
  });
}

export async function findRecommendedSongs(limit: number) {
  return prisma.song.findMany({
    orderBy: [{ playCount: "desc" }, { lastPlayed: "desc" }],
    take: limit,
  });
}

export async function findLocalSongs(query: string, limit: number) {
  const normalized = query.trim();
  return prisma.song.findMany({
    where: {
      OR: [
        { title: { contains: normalized, mode: "insensitive" } },
        { artist: { contains: normalized, mode: "insensitive" } },
        { album: { contains: normalized, mode: "insensitive" } },
      ],
    },
    take: limit,
  });
}

export async function findSongById(songId: string) {
  return prisma.song.findUnique({ where: { id: songId } });
}

export async function incrementPlay(songId: string) {
  return prisma.song.update({
    where: { id: songId },
    data: {
      playCount: { increment: 1 },
      lastPlayed: new Date(),
    },
  });
}

export async function upsertProviderSongs(songs: ProviderSong[]) {
  return Promise.all(
    songs.map(async (song) => {
      const existing =
        song.deezerId != null
          ? await prisma.song.findUnique({ where: { deezerId: song.deezerId } })
          : song.itunesTrackId != null
          ? await prisma.song.findUnique({ where: { itunesTrackId: song.itunesTrackId } })
          : await prisma.song.findFirst({
              where: {
                title: song.title,
                artist: song.artist,
                album: song.album ?? "",
              },
            });

      if (existing) {
        return prisma.song.update({
          where: { id: existing.id },
          data: {
            title: song.title,
            artist: song.artist,
            album: song.album ?? "",
            coverImage: song.coverImage,
            previewUrl: song.previewUrl ?? "",
            source: song.source,
            deezerId: song.deezerId ?? existing.deezerId,
            itunesTrackId: song.itunesTrackId ?? existing.itunesTrackId,
          },
        });
      }

      return prisma.song.create({
        data: {
          title: song.title,
          artist: song.artist,
          album: song.album ?? "",
          coverImage: song.coverImage,
          previewUrl: song.previewUrl ?? "",
          source: song.source,
          deezerId: song.deezerId,
          itunesTrackId: song.itunesTrackId,
          playCount: 0,
        },
      });
    }),
  );
}
