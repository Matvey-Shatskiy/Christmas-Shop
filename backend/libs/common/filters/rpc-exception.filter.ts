import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';

@Catch()
export class RpcExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: unknown = 'Internal server error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      message = exception.getResponse();
    } else if (typeof exception === 'object' && exception !== null) {
      const rpcException = exception as {
        getError?: () => unknown;
        status?: number;
        statusCode?: number;
        message?: unknown;
      };

      const payload = rpcException.getError ? rpcException.getError() : exception;
      if (typeof payload === 'object' && payload !== null) {
        const errorPayload = payload as {
          status?: number;
          statusCode?: number;
          message?: unknown;
        };
        status = errorPayload.statusCode || errorPayload.status || status;
        message = errorPayload.message || payload;
      } else if (typeof payload === 'string') {
        message = payload;
      }
    } else if (typeof exception === 'string') {
      message = exception;
    }

    if (!Number.isInteger(status) || status < 400 || status > 599) {
      status = HttpStatus.INTERNAL_SERVER_ERROR;
    }

    const body = typeof message === 'object'
      ? message
      : { statusCode: status, message };

    response.status(status).json(body);
  }
}
