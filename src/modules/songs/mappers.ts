import { SongDTO } from "@/modules/songs/types";

type MaybeSong = {
  id?: unknown;
  title?: string;
  artist?: string;
  album?: string;
  coverImage?: string;
  playCount?: number;
  lastPlayed?: Date | string | null;
  previewUrl?: string;
  source?: SongDTO["source"];
};

export function toSongDTO(song: MaybeSong): SongDTO {
  return {
    id: String(song.id ?? ""),
    title: song.title ?? "",
    artist: song.artist ?? "",
    album: song.album ?? "",
    coverImage: song.coverImage ?? "",
    playCount: song.playCount ?? 0,
    lastPlayed: song.lastPlayed ? new Date(song.lastPlayed).toISOString() : undefined,
    previewUrl: song.previewUrl ?? "",
    source: (song.source as SongDTO["source"]) ?? "local",
  };
}
