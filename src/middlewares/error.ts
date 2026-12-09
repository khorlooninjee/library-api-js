import type { RequestHandler, ErrorRequestHandler } from "express";

export const notFound: RequestHandler = (req, res) => {
  res.status(404).json({ message: "Route not found", path: req.url });
};

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  console.error(err);
  const status = typeof err?.status === "number" ? err.status : 500;
  res.status(status).json({
    message: err?.message ?? "Internal server error"
  });
};