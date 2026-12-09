import { z } from "zod";

export const createAuthorSchema = z.object({
  name: z.string({ required_error: "name заавал" }).trim().min(1, "name хоосон байна"),
  email: z.string({ required_error: "email заавал" }).trim().email("email буруу хэлбэртэй")
}).strict();

export const updateAuthorSchema = createAuthorSchema.partial();

export const authorQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  q: z.string().optional()
});

export type CreateAuthor = z.infer<typeof createAuthorSchema>;
export type UpdateAuthor = z.infer<typeof updateAuthorSchema>;
export type AuthorQuery = z.infer<typeof authorQuerySchema>;