import { z } from "zod";

const envSchema = z.object({
  DEEZER_API_URL: z.string().url().default("https://api.deezer.com"),
  ITUNES_API_URL: z.string().url().default("https://itunes.apple.com"),
});

const parsed = envSchema.safeParse({
  DEEZER_API_URL: process.env.DEEZER_API_URL,
  ITUNES_API_URL: process.env.ITUNES_API_URL,
});

if (!parsed.success) {
  const message = parsed.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join(", ");
  throw new Error(`Invalid environment: ${message}`);
}

export const env = parsed.data;
