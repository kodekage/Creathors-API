import { Controller, UseFilters, UseInterceptors } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { HttpExceptionFilter } from 'src/lib/exceptions/httpExecption.filter';
import { PrismaClientKnownErrorsExceptionFiler } from 'src/lib/exceptions/prismaException.filter';
import { ApiResponseInterceptor } from 'src/lib/interceptors/response.interceptor';

@Controller('withdrawals')
@UseInterceptors(ApiResponseInterceptor)
@UseFilters(PrismaClientKnownErrorsExceptionFiler, HttpExceptionFilter)
@ApiTags('Withdrawals')
export class WithdrawalsController {}
