import { z } from "zod";

const MAX_QUERY_LENGTH = 100;

/** Validates the /search query string; anything unexpected becomes an empty query. */
export const searchQuerySchema = z.object({
  q: z.string().trim().max(MAX_QUERY_LENGTH).catch("").default(""),
});
