import { prisma } from "../db.js";

// GET /authors (зохиолч бүрийн номын тоотой)
export async function getAuthors(req, res) {
  const authors = await prisma.author.findMany({
    include: {
      _count: { select: { books: true } }
    },
    orderBy: { id: "asc" }
  });
  res.json(authors);
}

// GET /authors/:id
export async function getAuthor(req, res) {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    return res.status(400).json({ message: "id буруу" });
  }

  const author = await prisma.author.findUnique({
    where: { id },
    include: { books: true }
  });

  if (!author) {
    return res.status(404).json({ message: "Зохиолч олдсонгүй" });
  }
  res.json(author);
}

// POST /authors
export async function createAuthor(req, res) {
  const { name, email } = req.body;
  if (!name || !email) {
    return res.status(400).json({ message: "name болон email шаардлагатай" });
  }

  try {
    const author = await prisma.author.create({
      data: { name, email }
    });
    res.status(201).json(author);
  } catch (err) {
    if (err.code === "P2002") {
      return res.status(409).json({ message: "Энэ email бүртгэлтэй байна" });
    }
    throw err;
  }
}

// GET /authors/:id/books
export async function getAuthorBooks(req, res) {
  const authorId = Number(req.params.id);
  if (Number.isNaN(authorId)) {
    return res.status(400).json({ message: "id буруу" });
  }

  const author = await prisma.author.findUnique({
    where: { id: authorId },
    include: { books: true }
  });

  if (!author) {
    return res.status(404).json({ message: "Зохиолч олдсонгүй" });
  }
  res.json(author.books);
}

// POST /authors/:id/books (Бие даалт 1)
export async function createAuthorBook(req, res) {
  const authorId = Number(req.params.id);
  const { title, price } = req.body;

  if (Number.isNaN(authorId)) {
    return res.status(400).json({ message: "id буруу" });
  }
  if (!title || typeof price !== "number") {
    return res.status(400).json({ message: "title болон price шаардлагатай" });
  }

  try {
    const book = await prisma.book.create({
      data: { title, price, authorId }
    });
    res.status(201).json(book);
  } catch (err) {
    if (err.code === "P2003") {
      return res.status(404).json({ message: "Зохиолч олдсонгүй" });
    }
    throw err;
  }
}

// DELETE /authors/:id (Бие даалт 2: номтой бол 409)
export async function deleteAuthor(req, res) {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    return res.status(400).json({ message: "id буруу" });
  }

  const author = await prisma.author.findUnique({
    where: { id },
    include: { _count: { select: { books: true } } }
  });

  if (!author) {
    return res.status(404).json({ message: "Зохиолч олдсонгүй" });
  }
  if (author._count.books > 0) {
    return res.status(409).json({ message: "Номтой зохиолчийг устгах боломжгүй" });
  }

  await prisma.author.delete({ where: { id } });
  res.status(204).end();
}