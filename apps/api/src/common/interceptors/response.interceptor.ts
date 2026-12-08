import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from "@nestjs/common";
import { map, Observable } from "rxjs";
import type { PaginationMeta } from "@chowk/shared";
export class PaginatedResult<T> {
  constructor(
    readonly data: T,
    readonly meta: PaginationMeta,
  ) {}
}
export function paginated<T>(data: T, meta: PaginationMeta): PaginatedResult<T> {
  return new PaginatedResult(data, meta);
}
@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<
  T,
  { success: true; data: T; meta?: PaginationMeta }
> {
  intercept(
    _context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<{ success: true; data: T; meta?: PaginationMeta }> {
    return next.handle().pipe(
      map((result) => {
        if (result instanceof PaginatedResult)
          return {
            success: true as const,
            data: result.data as T,
            meta: result.meta as PaginationMeta,
          };
        return { success: true as const, data: result };
      }),
    );
  }
}
