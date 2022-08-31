import { applyDecorators } from '@nestjs/common';
import { ApiOkResponse, getSchemaPath } from '@nestjs/swagger';

export const CustomPaginationOpenApiSuccessResponse = (model?: any) => {
  return applyDecorators(
    ApiOkResponse({
      schema: {
        properties: {
          pageSize: { type: 'number' },
          pageNumber: { type: 'number' },
          totalPages: { type: 'number' },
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
};
