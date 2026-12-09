import { prisma } from "../db.js";

// URL-ын id нь текст. Number() хийж, зөв бүхэл тоо мөн эсэхийг шалгана
function parseId(value) {
  const id = Number(value);
  const valid = Number.isInteger(id) && id > 0 && id <= 2147483647;
  return valid ? id : null;
}

// Prisma update/delete дээр бичлэг олдохгүй бол P2025 алдаа өгдөг
function isNotFound(error) {
  return error?.code === "P2025";
}

// GET /books болон GET /books?q=node
export async function list(req, res) {
  const { q } = req.query;

  const data = await prisma.book.findMany({
    where: q
      ? { title: { contains: String(q), mode: "insensitive" } }
      : undefined,
    orderBy: { id: "asc" },
  });

  res.json({ count: data.length, data });
}

// GET /books/search?q=node
export async function search(req, res) {
  const q = String(req.query.q ?? "");

  const data = await prisma.book.findMany({
    where: { title: { contains: q, mode: "insensitive" } },
    orderBy: { id: "asc" },
  });

  res.json({ count: data.length, data });
}

// GET /books/stats
export async function stats(req, res) {
  const available = await prisma.book.count({ where: { isAvailable: true } });
  res.json({ available });
}

// GET /books/:id
export async function getOne(req, res) {
  const id = parseId(req.params.id);

  if (id === null) {
    return res.status(400).json({ message: "id буруу байна" });
  }

  const book = await prisma.book.findUnique({ where: { id } });

  if (!book) {
    return res.status(404).json({ message: "Олдсонгүй" });
  }

  res.json(book);
}

// POST /books
export async function create(req, res) {
  const { title, price, author } = req.body ?? {};

  if (
    typeof title !== "string" ||
    !title.trim() ||
    !Number.isInteger(price) ||
    (author !== undefined && typeof author !== "string")
  ) {
    return res.status(400).json({ message: "Мэдээлэл дутуу" });
  }

  // author undefined бол Prisma үл тоомсорлоно
  const book = await prisma.book.create({ data: { title, price, author } });

  res.status(201).json(book);
}

// PATCH /books/:id
export async function update(req, res) {
  const id = parseId(req.params.id);

  if (id === null) {
    return res.status(400).json({ message: "id буруу байна" });
  }

  // req.body-г шууд өгөхгүй, зөвхөн зөвшөөрөгдсөн талбарыг авна
  const { title, price, isAvailable, author } = req.body ?? {};

  const invalid =
    (title !== undefined && (typeof title !== "string" || !title.trim())) ||
    (price !== undefined && !Number.isInteger(price)) ||
    (isAvailable !== undefined && typeof isAvailable !== "boolean") ||
    (author !== undefined && typeof author !== "string");

  if (invalid) {
    return res.status(400).json({ message: "Мэдээлэл буруу байна" });
  }

  const data = { title, price, isAvailable, author };

  if (Object.values(data).every((v) => v === undefined)) {
    return res.status(400).json({ message: "Өөрчлөх талбар байхгүй" });
  }

  try {
    const book = await prisma.book.update({ where: { id }, data });
    res.json(book);
  } catch (error) {
    if (isNotFound(error)) {
      return res.status(404).json({ message: "Олдсонгүй" });
    }
    throw error; // бусад алдаа error handler руу (500)
  }
}

// DELETE /books/:id
export async function remove(req, res) {
  const id = parseId(req.params.id);

  if (id === null) {
    return res.status(400).json({ message: "id буруу байна" });
  }

  try {
    await prisma.book.delete({ where: { id } });
    res.status(204).end();
  } catch (error) {
    if (isNotFound(error)) {
      return res.status(404).json({ message: "Олдсонгүй" });
    }
    throw error;
  }
}