import { randomUUID } from "node:crypto";
import type { NextFunction, Request, RequestHandler, Response } from "express";
import { HEADERS } from "@chowk/shared";
export interface RequestWithId extends Request {
  id: string;
}
export const requestIdMiddleware: RequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const incoming = req.get(HEADERS.REQUEST_ID)?.trim();
  const request = req as RequestWithId;
  request.id =
    incoming &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(incoming)
      ? incoming
      : randomUUID();
  res.setHeader(HEADERS.REQUEST_ID, request.id);
  next();
};
