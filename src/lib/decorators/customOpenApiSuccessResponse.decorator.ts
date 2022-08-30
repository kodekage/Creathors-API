import { applyDecorators, HttpStatus } from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiOkResponse,
  ApiResponse,
  getSchemaPath,
} from '@nestjs/swagger';

export const CustomOpenApiSuccessResponse = (
  model?: any,
  status?: number,
  isArray?: boolean,
) => {
  if (isArray) {
    return applyDecorators(
      ApiResponse({
        status,
        schema: {
          properties: {
            status: { type: 'string' },
            message: { type: 'string' },
            data: {
              type: 'array',
              items: { $ref: model ? getSchemaPath(model) : '' },
            },
          },
        },
      }),
    );
  }

  if (status === HttpStatus.CREATED) {
    return applyDecorators(
      ApiCreatedResponse({
        schema: {
          properties: {
            status: { type: 'string' },
            message: { type: 'string' },
            data: { type: 'object', $ref: model ? getSchemaPath(model) : '' },
          },
        },
      }),
    );
  }

  return applyDecorators(
    ApiOkResponse({
      schema: {
        properties: {
          status: { type: 'string' },
          message: { type: 'string' },
          data: { type: 'object', $ref: model ? getSchemaPath(model) : '' },
        },
      },
    }),
  );
};
