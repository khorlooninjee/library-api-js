import { prisma } from "../db.js";
import { getPaging } from "../utils/paging.js";

// (buildWhere ба buildOrderBy функцүүд Семинар 9-ийнхтэй яг ижил хэвээр байна)

export async function list(req, res) {
  const { page, limit, skip } = getPaging(req.query);
  const where = buildWhere(req.query);
  const orderBy = buildOrderBy(req.query);

  const [books, total] = await Promise.all([
    prisma.book.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      include: { author: true }
    }),
    prisma.book.count({ where })
  ]);

  const pages = Math.ceil(total / limit);

  res.json({
    data: books,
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

// (getOne, create, update, remove функцүүд хэвээр байна)