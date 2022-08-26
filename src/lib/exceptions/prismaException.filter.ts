import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Request, Response } from 'express';
import { PinoLogger } from 'nestjs-pino';
import { ErrorResponseDto } from 'src/dtos/response.dto';
import { ApiResponseStatus } from 'src/enums/apiResponseStatus';
import { KnownPrismaExecptionErrors } from 'src/enums/prisma';

@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaClientKnownErrorsExceptionFiler implements ExceptionFilter {
  private readonly logContext: (functionName: string) => string;

  constructor(private logger: PinoLogger) {
    this.logContext = (functionName: string): string => {
      return `PrismaClientKnownErrorsExceptionFiler.${functionName}`;
    };
  }

  catch(exception: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const prismaErrorCode = exception.code;
    let error: ErrorResponseDto<object>;

    switch (prismaErrorCode) {
      case 'P2002':
        error = {
          status: ApiResponseStatus.ERROR,
          statusCode: HttpStatus.BAD_REQUEST,
          title: KnownPrismaExecptionErrors.UNIQUE_CONSTRIANT,
          message: 'Request body contains already existing data',
          details: (exception.meta.target as any[]).map((item) => ({
            issue: `${item} field value already exists`,
          })),
          source: request.url,
        };
        this.logger.error(
          {
            method: this.logContext('catch'),
            error,
          },
          KnownPrismaExecptionErrors.FOREIGN_KEY_CONSTRIANTS,
        );
        return response.status(HttpStatus.BAD_REQUEST).json(error);
      case 'P2003':
        error = {
          status: ApiResponseStatus.ERROR,
          statusCode: HttpStatus.BAD_REQUEST,
          title: KnownPrismaExecptionErrors.FOREIGN_KEY_CONSTRIANTS,
          message: `Violated foreign key constriant on field ${exception.meta.field_name}`,
          details: exception.meta,
          source: request.url,
        };

        this.logger.error(
          {
            method: this.logContext('catch'),
            error,
          },
          KnownPrismaExecptionErrors.FOREIGN_KEY_CONSTRIANTS,
        );
        return response.status(HttpStatus.BAD_REQUEST).json(error);
      case 'P2025':
        error = {
          status: ApiResponseStatus.ERROR,
          statusCode: HttpStatus.BAD_REQUEST,
          title: KnownPrismaExecptionErrors.MISSING_RECORD_ERROR,
          message: 'Operation failed because of missing record',
          details: exception.meta,
          source: request.url,
        };

        this.logger.error(
          {
            method: this.logContext('catch'),
            error,
          },
          KnownPrismaExecptionErrors.FOREIGN_KEY_CONSTRIANTS,
        );
        return response.status(HttpStatus.BAD_REQUEST).json(error);
    }

    response.status(HttpStatus.BAD_REQUEST).json({
      statusCode: HttpStatus.BAD_REQUEST,
      title: KnownPrismaExecptionErrors.DB_QUERY_ERROR,
      code: prismaErrorCode,
      meta: exception.meta.target,
      source: request.url,
    });
  }
}
