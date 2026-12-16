import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest();
    const res = context.switchToHttp().getResponse();
    const { method, originalUrl } = req;
    const startTime = Date.now();

    return next.handle().pipe(
      tap({
        next: () => {
          const duration = Date.now() - startTime;
          this.logger.log(
            `${method} ${originalUrl} ${res.statusCode} - ${duration}ms`,
          );
        },
        error: (err: { status?: number; message?: string }) => {
          const duration = Date.now() - startTime;
          const status = err?.status ?? 500;
          this.logger.warn(
            `${method} ${originalUrl} ${status} - ${duration}ms (${err?.message ?? 'Error'})`,
          );
        },
      }),
    );
  }
}
