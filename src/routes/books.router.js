import { Router } from "express";
import * as c from "../controllers/books.controller.js";
import { validate } from "../middlewares/validate.js";
import {
  createBookSchema,
  updateBookSchema,
  listQuerySchema,
  idParamsSchema
} from "../schemas/book.js";

const router = Router();

router.get("/", validate(listQuerySchema, "query"), c.list);
router.get("/:id", validate(idParamsSchema, "params"), c.getOne);
router.post("/", validate(createBookSchema), c.create);
router.patch("/:id", validate(idParamsSchema, "params"), validate(updateBookSchema), c.update);
router.delete("/:id", validate(idParamsSchema, "params"), c.remove);

export default router;