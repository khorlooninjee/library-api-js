import { Router } from "express";
import * as c from "../controllers/authors.controller.js";
import { validate } from "../middlewares/validate.js";
import { createAuthorSchema, updateAuthorSchema, authorQuerySchema } from "../schemas/author.js";
import { createBookSchema, idParamsSchema } from "../schemas/book.js";

const router = Router();
const createAuthorBookSchema = createBookSchema.omit({ authorId: true });

router.get("/", validate(authorQuerySchema, "query"), c.getAuthors);
router.get("/:id", validate(idParamsSchema, "params"), c.getAuthor);
router.post("/", validate(createAuthorSchema), c.createAuthor);
router.patch("/:id", validate(idParamsSchema, "params"), validate(updateAuthorSchema), c.updateAuthor);
router.delete("/:id", validate(idParamsSchema, "params"), c.deleteAuthor);
router.get("/:id/books", validate(idParamsSchema, "params"), c.getAuthorBooks);
router.post("/:id/books", validate(idParamsSchema, "params"), validate(createAuthorBookSchema), c.createAuthorBook);

export default router;