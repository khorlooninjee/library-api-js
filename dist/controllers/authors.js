import { prisma } from "../db.js";
export async function getAuthors(req, res) {
    const { page, limit, q } = req.valid.query;
    const skip = (page - 1) * limit;
    const where = q ? { name: { contains: q, mode: "insensitive" } } : {};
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
    const pages = Math.ceil(total / limit);
    res.json({
        data: authors,
        meta: { page, limit, total, pages, hasNext: page < pages, hasPrev: page > 1 }
    });
}
export async function getAuthor(req, res) {
    const { id } = req.valid.params;
    const author = await prisma.author.findUnique({ where: { id }, include: { books: true } });
    if (!author) {
        res.status(404).json({ message: "Зохиолч олдсонгүй" });
        return;
    }
    res.json(author);
}
export async function createAuthor(req, res) {
    const body = req.valid.body;
    try {
        const author = await prisma.author.create({ data: body });
        res.status(201).json(author);
    }
    catch (err) {
        if (err?.code === "P2002") {
            res.status(409).json({ message: "Энэ email бүртгэлтэй байна", field: "email" });
            return;
        }
        throw err;
    }
}
export async function updateAuthor(req, res) {
    const { id } = req.valid.params;
    const body = req.valid.body;
    try {
        const author = await prisma.author.update({ where: { id }, data: body });
        res.json(author);
    }
    catch (err) {
        if (err?.code === "P2002") {
            res.status(409).json({ message: "Энэ email бүртгэлтэй байна", field: "email" });
            return;
        }
        res.status(404).json({ message: "Зохиолч олдсонгүй" });
    }
}
export async function getAuthorBooks(req, res) {
    const { id } = req.valid.params;
    const author = await prisma.author.findUnique({ where: { id }, include: { books: true } });
    if (!author) {
        res.status(404).json({ message: "Зохиолч олдсонгүй" });
        return;
    }
    res.json(author.books);
}
export async function createAuthorBook(req, res) {
    const { id: authorId } = req.valid.params;
    const body = req.valid.body;
    try {
        const book = await prisma.book.create({
            data: { ...body, authorId }
        });
        res.status(201).json(book);
    }
    catch (err) {
        if (err?.code === "P2003") {
            res.status(404).json({ message: "Зохиолч олдсонгүй" });
            return;
        }
        throw err;
    }
}
export async function deleteAuthor(req, res) {
    const { id } = req.valid.params;
    const author = await prisma.author.findUnique({
        where: { id },
        include: { _count: { select: { books: true } } }
    });
    if (!author) {
        res.status(404).json({ message: "Зохиолч олдсонгүй" });
        return;
    }
    if (author._count.books > 0) {
        res.status(409).json({ message: "Номтой зохиолчийг устгах боломжгүй" });
        return;
    }
    await prisma.author.delete({ where: { id } });
    res.status(204).end();
}
