import { prisma } from "../db.js";

function buildWhere(query) {
  const where = {};

  if (query.authorId) {
    const id = Number(query.authorId);
    if (Number.isNaN(id)) {
      throw { status: 400, message: "authorId тоо байх ёстой" };
    }
    where.authorId = id;
  }

  if (query.available !== undefined) {
    where.isAvailable = query.available === "true";
  }

  if (query.q) {
    where.title = { contains: query.q, mode: "insensitive" };
  }

  if (query.author) {
    where.author = {
      name: { contains: query.author, mode: "insensitive" }
    };
  }

  const price = {};
  if (query.minPrice) {
    const min = Number(query.minPrice);
    if (Number.isNaN(min)) throw { status: 400, message: "minPrice тоо байх ёстой" };
    price.gte = min;
  }
  if (query.maxPrice) {
    const max = Number(query.maxPrice);
    if (Number.isNaN(max)) throw { status: 400, message: "maxPrice тоо байх ёстой" };
    price.lte = max;
  }
  if (Object.keys(price).length > 0) {
    where.price = price;
  }

  // Бие даалт 1: ?ids=1,3,5
  if (query.ids) {
    const ids = query.ids.split(",").map(Number);
    if (ids.some(Number.isNaN)) {
      throw { status: 400, message: "ids зөвхөн тоонууд байх ёстой" };
    }
    where.id = { in: ids };
  }

  return where;
}

function buildOrderBy(query) {
  const allowed = ["title", "price", "createdAt", "id"];
  let rawSort = query.sort ?? "";
  let defaultOrder = "desc";

  // Бие даалт 2: ?sort=-price гэвэл desc, ?sort=price гэвэл asc
  if (rawSort.startsWith("-")) {
    rawSort = rawSort.slice(1);
    defaultOrder = "desc";
  } else if (rawSort) {
    defaultOrder = "asc";
  }

  const sort = allowed.includes(rawSort) ? rawSort : "createdAt";
  const order = query.order === "asc" || query.order === "desc" ? query.order : defaultOrder;

  return { [sort]: order };
}

export async function list(req, res) {
  const where = buildWhere(req.query);
  const orderBy = buildOrderBy(req.query);

  const books = await prisma.book.findMany({
    where,
    orderBy,
    include: { author: true }
  });

  res.json(books);
}

// Бусад getOne, create, update, remove функцүүд Семинар 6-тай яг ижил хэвээр үлдэнэ.