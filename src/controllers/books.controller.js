import { prisma } from "../db.js";

export async function list(req, res) {
  const books = await prisma.book.findMany({
    include: { author: true },
    orderBy: { id: "asc" }
  });
  res.json(books);
}

export async function getOne(req, res) {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    return res.status(400).json({ message: "id буруу" });
  }

  const book = await prisma.book.findUnique({
    where: { id },
    include: { author: true }
  });

  if (!book) {
    return res.status(404).json({ message: "Ном олдсонгүй" });
  }
  res.json(book);
}

export async function create(req, res) {
  const { title, price, authorId } = req.body;

  if (!title || typeof price !== "number" || typeof authorId !== "number") {
    return res.status(400).json({ message: "title, price, authorId шаардлагатай" });
  }

  try {
    const book = await prisma.book.create({
      data: { title, price, authorId },
      include: { author: true }
    });
    res.status(201).json(book);
  } catch (err) {
    if (err.code === "P2003") {
      return res.status(400).json({ message: "Зохиолч олдсонгүй" });
    }
    throw err;
  }
}

export async function update(req, res) {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    return res.status(400).json({ message: "id буруу" });
  }

  const { id: _, ...safeData } = req.body;

  try {
    const book = await prisma.book.update({
      where: { id },
      data: safeData,
      include: { author: true }
    });
    res.json(book);
  } catch (err) {
    if (err.code === "P2003") {
      return res.status(400).json({ message: "Зохиолч олдсонгүй" });
    }
    res.status(404).json({ message: "Ном олдсонгүй" });
  }
}

export async function remove(req, res) {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    return res.status(400).json({ message: "id буруу" });
  }

  try {
    await prisma.book.delete({ where: { id } });
    res.status(204).end();
  } catch {
    res.status(404).json({ message: "Ном олдсонгүй" });
  }
}