import type { RequestHandler, ErrorRequestHandler } from "express";
import { AppError, isPrismaError } from "../errors.js";

export const notFound: RequestHandler = (req, res) => {
  res.status(404).json({ message: "Route not found", path: req.url });
};

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (err instanceof AppError) {
    res.status(err.status).json({ message: err.message, field: err.field });
    return;
  }

  if (isPrismaError(err, "P2025")) {
    res.status(404).json({ message: "Олдсонгүй" });
    return;
  }

  if (isPrismaError(err, "P2002")) {
    res.status(409).json({ message: "Аль хэдийн бүртгэлтэй байна" });
    return;
  }

  if (isPrismaError(err, "P2003")) {
    res.status(400).json({ message: "Холбогдох өгөгдөл олдсонгүй" });
    return;
  }

  console.error(err);
  res.status(500).json({ message: "Internal server error" });
};