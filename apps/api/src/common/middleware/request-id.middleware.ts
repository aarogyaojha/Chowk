import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { HEADERS } from "@chowk/shared";
export interface RequestWithId extends Request {
  id: string;
}
export class RequestIdMiddleware {
  use(req: RequestWithId, res: Response, next: NextFunction): void {
    const incoming = req.get(HEADERS.REQUEST_ID)?.trim();
    req.id = incoming || randomUUID();
    res.setHeader(HEADERS.REQUEST_ID, req.id);
    next();
  }
}
