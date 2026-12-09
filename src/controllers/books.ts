import type { Request, Response } from "express";
import type { Prisma } from "@prisma/client";
import { prisma } from "../db.js";
import { notFound, badRequest } from "../errors.js";
import { getValid } from "../utils/valid.js";
import { toPage } from "../utils/page.js";
import type { CreateBook, UpdateBook, BookQuery, IdParams } from "../schemas/book.js";

function buildWhere(query: BookQuery): Prisma.BookWhereInput {
  const where: Prisma.BookWhereInput = {};
  if (query.authorId) where.authorId = query.authorId;
  if (query.available !== undefined) where.isAvailable = query.available === "true";
  if (query.q) where.title = { contains: query.q, mode: "insensitive" };
  if (query.author) where.author = { name: { contains: query.author, mode: "insensitive" } };

  const price: Prisma.IntFilter = {};
  if (query.minPrice !== undefined) price.gte = query.minPrice;
  if (query.maxPrice !== undefined) price.lte = query.maxPrice;
  if (Object.keys(price).length > 0) where.price = price;

  if (query.ids) {
    const ids = query.ids.split(",").map(Number);
    if (ids.some(Number.isNaN)) {
      throw badRequest("ids зөвхөн тоонууд байх ёстой", "ids");
    }
    where.id = { in: ids };
  }
  return where;
}

function buildOrderBy(query: BookQuery): Prisma.BookOrderByWithRelationInput {
  let rawSort = query.sort ?? "createdAt";
  let defaultOrder: "asc" | "desc" = rawSort === "createdAt" ? "desc" : "asc";

  if (rawSort.startsWith("-")) {
    rawSort = rawSort.slice(1) as "title" | "price" | "createdAt";
    defaultOrder = "desc";
  }
  const order = query.order ?? defaultOrder;
  return { [rawSort]: order };
}

export async function getBooks(req: Request, res: Response) {
  const query = getValid<BookQuery>(req, "query");
  const { page, limit } = query;
  const skip = (page - 1) * limit;
  const where = buildWhere(query);
  const orderBy = buildOrderBy(query);

  const [books, total] = await Promise.all([
    prisma.book.findMany({ where, orderBy, skip, take: limit, include: { author: true } }),
    prisma.book.count({ where })
  ]);

  res.json(toPage(books, total, page, limit));
}

export async function getBook(req: Request, res: Response) {
  const { id } = getValid<IdParams>(req, "params");
  const book = await prisma.book.findUnique({ where: { id }, include: { author: true } });
  if (!book) throw notFound("Ном");
  res.json(book);
}

export async function createBook(req: Request, res: Response) {
  const body = getValid<CreateBook>(req);
  const book = await prisma.book.create({ data: body, include: { author: true } });
  res.status(201).json(book);
}

export async function updateBook(req: Request, res: Response) {
  const { id } = getValid<IdParams>(req, "params");
  const body = getValid<UpdateBook>(req);
  const book = await prisma.book.update({ where: { id }, data: body, include: { author: true } });
  res.json(book);
}

export async function deleteBook(req: Request, res: Response) {
  const { id } = getValid<IdParams>(req, "params");
  await prisma.book.delete({ where: { id } });
  res.status(204).end();
}