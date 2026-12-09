import { prisma } from "../db.js";

// GET /authors (Бие даалт 3: ?q= хайлттай)
export async function getAuthors(req, res) {
  const { q } = req.query;

  const authors = await prisma.author.findMany({
    where: q
      ? { name: { contains: q, mode: "insensitive" } }
      : undefined,
    include: {
      _count: { select: { books: true } }
    },
    orderBy: { id: "asc" }
  });
  res.json(authors);
}

// Бусад getAuthor, createAuthor, getAuthorBooks, createAuthorBook, deleteAuthor функцүүд Семинар 6-тай яг ижил хэвээр үлдэнэ.