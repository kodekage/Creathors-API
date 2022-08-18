import { Controller, UseFilters, UseInterceptors } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { HttpExceptionFilter } from 'src/lib/exceptions/httpExecption.filter';
import { PrismaClientKnownErrorsExceptionFiler } from 'src/lib/exceptions/prismaException.filter';
import { ApiResponseInterceptor } from 'src/lib/interceptors/response.interceptor';
import { UsersService } from './users.service';

@Controller('users')
@UseInterceptors(ApiResponseInterceptor)
@UseFilters(PrismaClientKnownErrorsExceptionFiler, HttpExceptionFilter)
@ApiTags('Users')
export class UsersController {
  constructor(private userService: UsersService) {}
}
