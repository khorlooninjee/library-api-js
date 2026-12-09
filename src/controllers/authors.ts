import type { Request, Response } from "express";
import { prisma } from "../db.js";
import { notFound, conflict } from "../errors.js";
import { getValid } from "../utils/valid.js";
import { toPage } from "../utils/page.js";
import type { CreateAuthor, UpdateAuthor, AuthorQuery } from "../schemas/author.js";
import type { CreateBook, IdParams } from "../schemas/book.js";

export async function getAuthors(req: Request, res: Response) {
  const { page, limit, q } = getValid<AuthorQuery>(req, "query");
  const skip = (page - 1) * limit;
  const where = q ? { name: { contains: q, mode: "insensitive" as const } } : {};

  const [authors, total] = await Promise.all([
    prisma.author.findMany({
      where,
      skip,
      take: limit,
      include: { _count: { select: { books: true } } },
      orderBy: { id: "asc" }
    }),
    prisma.author.count({ where })
  ]);

  res.json(toPage(authors, total, page, limit));
}

export async function getAuthor(req: Request, res: Response) {
  const { id } = getValid<IdParams>(req, "params");
  const author = await prisma.author.findUnique({ where: { id }, include: { books: true } });
  if (!author) throw notFound("Зохиолч");
  res.json(author);
}

export async function createAuthor(req: Request, res: Response) {
  const body = getValid<CreateAuthor>(req);
  const author = await prisma.author.create({ data: body });
  res.status(201).json(author);
}

export async function updateAuthor(req: Request, res: Response) {
  const { id } = getValid<IdParams>(req, "params");
  const body = getValid<UpdateAuthor>(req);
  const author = await prisma.author.update({ where: { id }, data: body });
  res.json(author);
}

export async function getAuthorBooks(req: Request, res: Response) {
  const { id } = getValid<IdParams>(req, "params");
  const author = await prisma.author.findUnique({ where: { id }, include: { books: true } });
  if (!author) throw notFound("Зохиолч");
  res.json(author.books);
}

export async function createAuthorBook(req: Request, res: Response) {
  const { id: authorId } = getValid<IdParams>(req, "params");
  const body = getValid<Omit<CreateBook, "authorId">>(req);
  const book = await prisma.book.create({ data: { ...body, authorId } });
  res.status(201).json(book);
}

export async function deleteAuthor(req: Request, res: Response) {
  const { id } = getValid<IdParams>(req, "params");
  const count = await prisma.book.count({ where: { authorId: id } });
  if (count > 0) throw conflict("Номтой зохиолчийг устгах боломжгүй");
  await prisma.author.delete({ where: { id } });
  res.status(204).end();
}