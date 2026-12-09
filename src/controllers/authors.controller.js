import { prisma } from "../db.js";
import { getPaging } from "../utils/paging.js";

export async function getAuthors(req, res) {
  const { page, limit, skip } = getPaging(req.query);
  const { q } = req.query;

  const where = q
    ? { name: { contains: q, mode: "insensitive" } }
    : {};

  const [authors, total] = await Promise.all([
    prisma.author.findMany({
      where,
      skip,
      take: limit,
      include: {
        _count: { select: { books: true } }
      },
      orderBy: { id: "asc" }
    }),
    prisma.author.count({ where })
  ]);

  const pages = Math.ceil(total / limit);

  res.json({
    data: authors,
    meta: {
      page,
      limit,
      total,
      pages,
      hasNext: page < pages,
      hasPrev: page > 1
    }
  });
}

// (getAuthor, createAuthor, getAuthorBooks, createAuthorBook, deleteAuthor функцүүд хэвээр байна)