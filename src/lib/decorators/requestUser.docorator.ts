import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { DecodedJwt } from 'src/types/auth';

export const RequestUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): DecodedJwt => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
