import { z } from "zod";

export const createBookSchema = z.object({
  title: z.string({ required_error: "title заавал" }).trim().min(1, "title хоосон байна"),
  price: z.number({
    required_error: "price заавал",
    invalid_type_error: "price тоо байх ёстой"
  }).int("price бүхэл тоо").positive("price эерэг байх ёстой"),
  authorId: z.number({
    required_error: "authorId заавал",
    invalid_type_error: "authorId тоо байх ёстой"
  }).int().positive(),
  isAvailable: z.boolean().optional()
}).strict();

export const updateBookSchema = createBookSchema.partial();

export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  sort: z.enum(["title", "price", "createdAt", "-title", "-price", "-createdAt"]).default("createdAt"),
  order: z.enum(["asc", "desc"]).optional(),
  q: z.string().optional(),
  author: z.string().optional(),
  authorId: z.coerce.number().int().positive().optional(),
  available: z.enum(["true", "false"]).optional(),
  minPrice: z.coerce.number().int().min(0).optional(),
  maxPrice: z.coerce.number().int().min(0).optional(),
  ids: z.string().optional()
});

export const idParamsSchema = z.object({
  id: z.coerce.number().int().positive("id эерэг бүхэл тоо байх ёстой")
});

export type CreateBook = z.infer<typeof createBookSchema>;
export type UpdateBook = z.infer<typeof updateBookSchema>;
export type BookQuery = z.infer<typeof listQuerySchema>;
export type IdParams = z.infer<typeof idParamsSchema>;