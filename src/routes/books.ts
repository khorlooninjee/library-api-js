import { Router } from "express";
import * as c from "../controllers/books.js";
import { validate } from "../middlewares/validate.js";
import {
  createBookSchema,
  updateBookSchema,
  listQuerySchema,
  idParamsSchema
} from "../schemas/book.js";

const router = Router();

router.get("/", validate(listQuerySchema, "query"), c.getBooks);
router.get("/:id", validate(idParamsSchema, "params"), c.getBook);
router.post("/", validate(createBookSchema), c.createBook);
router.patch("/:id", validate(idParamsSchema, "params"), validate(updateBookSchema), c.updateBook);
router.delete("/:id", validate(idParamsSchema, "params"), c.deleteBook);

export default router;