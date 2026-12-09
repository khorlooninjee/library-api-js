import { prisma } from "../db.js";
function buildWhere(query) {
    const where = {};
    if (query.authorId)
        where.authorId = query.authorId;
    if (query.available !== undefined)
        where.isAvailable = query.available === "true";
    if (query.q)
        where.title = { contains: query.q, mode: "insensitive" };
    if (query.author)
        where.author = { name: { contains: query.author, mode: "insensitive" } };
    const price = {};
    if (query.minPrice !== undefined)
        price.gte = query.minPrice;
    if (query.maxPrice !== undefined)
        price.lte = query.maxPrice;
    if (Object.keys(price).length > 0)
        where.price = price;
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
    let rawSort = query.sort ?? "createdAt";
    let defaultOrder = rawSort === "createdAt" ? "desc" : "asc";
    if (rawSort.startsWith("-")) {
        rawSort = rawSort.slice(1);
        defaultOrder = "desc";
    }
    const order = query.order ?? defaultOrder;
    return { [rawSort]: order };
}
export async function getBooks(req, res) {
    const query = req.valid.query;
    const { page, limit } = query;
    const skip = (page - 1) * limit;
    const where = buildWhere(query);
    const orderBy = buildOrderBy(query);
    const [books, total] = await Promise.all([
        prisma.book.findMany({ where, orderBy, skip, take: limit, include: { author: true } }),
        prisma.book.count({ where })
    ]);
    const pages = Math.ceil(total / limit);
    res.json({
        data: books,
        meta: { page, limit, total, pages, hasNext: page < pages, hasPrev: page > 1 }
    });
}
export async function getBook(req, res) {
    const { id } = req.valid.params;
    const book = await prisma.book.findUnique({ where: { id }, include: { author: true } });
    if (!book) {
        res.status(404).json({ message: "Ном олдсонгүй" });
        return;
    }
    res.json(book);
}
export async function createBook(req, res) {
    const body = req.valid.body;
    try {
        const book = await prisma.book.create({ data: body, include: { author: true } });
        res.status(201).json(book);
    }
    catch (err) {
        if (err?.code === "P2003") {
            res.status(400).json({ message: "Зохиолч олдсонгүй", field: "authorId" });
            return;
        }
        throw err;
    }
}
export async function updateBook(req, res) {
    const { id } = req.valid.params;
    const body = req.valid.body;
    try {
        const book = await prisma.book.update({ where: { id }, data: body, include: { author: true } });
        res.json(book);
    }
    catch (err) {
        if (err?.code === "P2003") {
            res.status(400).json({ message: "Зохиолч олдсонгүй", field: "authorId" });
            return;
        }
        res.status(404).json({ message: "Ном олдсонгүй" });
    }
}
export async function deleteBook(req, res) {
    const { id } = req.valid.params;
    try {
        await prisma.book.delete({ where: { id } });
        res.status(204).end();
    }
    catch {
        res.status(404).json({ message: "Ном олдсонгүй" });
    }
}
