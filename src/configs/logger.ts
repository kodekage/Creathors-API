import { v4 } from 'uuid';
import { Params } from 'nestjs-pino';
import * as expressContext from 'express-ctx';
import { Request } from 'express';

/**
 * Maps log levels correctly for stackdriver
 */
export function stackdriverMapping(level: string) {
  switch (level) {
    case 'trace':
      return 'DEBUG';
    case 'debug':
      return 'DEBUG';
    case 'info':
      return 'INFO';
    case 'warn':
      return 'WARNING';
    case 'error':
      return 'ERROR';
    case 'fatal':
      return 'CRITICAL';
    default:
      return 'DEFAULT';
  }
}

let autoLogging: any = {
  ignorePaths: ['/health/liveness', '/health/readiness'],
  getPath: (req: any) => {
    return req.originalUrl;
  },
};

if (process.env.NODE_ENV === 'test') {
  autoLogging = false;
}

export const logConfiguration: Params = {
  pinoHttp: {
    ...(['local', 'development'].includes(process.env.NODE_ENV as string) && {
      serializers: {
        req(req: any) {
          req.body = req.raw.body;
          return req;
        },
      },
    }),
    autoLogging,
    redact: [],
    formatters: {
      level: (level: string) => ({ severity: stackdriverMapping(level) }),
    },
    base: null,
    messageKey: 'message',
    timestamp: false,
    transport:
      process.env.NODE_ENV !== 'production'
        ? {
            target: 'pino-pretty',
            options: {
              //   levelFirst: true,
              colorize: true,
              ignore: 'req',
            },
          }
        : undefined,
    level: process.env.LOG_LEVEL || 'debug',
    genReqId: (req: any) => {
      const correlationId = v4();
      expressContext.setValue(
        'correlationId',
        req.headers['x-correlation-id'] || correlationId,
      );
      return req.headers['x-correlation-id'] || correlationId;
    },
  },
};
