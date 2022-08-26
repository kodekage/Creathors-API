import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseFilters,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiResponse, ApiTags } from '@nestjs/swagger';
import { WithdrawalAccountDto } from 'src/dtos/account.dto';
import { ResponseDto } from 'src/dtos/response.dto';
import { RequestUser } from 'src/lib/decorators/requestUser.docorator';
import { WithdrawalAccountResponse } from 'src/lib/responses/withdrawalAccount.response';
import { AccessTokenAuthGuard } from 'src/modules/auth/guards/accessToken.guard';
import { DecodedJwt } from 'src/types/auth';
import { WithdrawalsService } from './withdrawals.service';

@Controller('withdrawals')
@ApiTags('Withdrawals')
export class WithdrawalsController {
  constructor(private withdrawalService: WithdrawalsService) {}

  @Post('')
  @UseGuards(AccessTokenAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  @ApiResponse({ type: () => ResponseDto<WithdrawalAccountDto> })
  public addUserWithdrawalAccount(
    @RequestUser() user: DecodedJwt,
    @Body() body: WithdrawalAccountDto,
  ): Promise<WithdrawalAccountResponse> {
    return this.withdrawalService.addWithdrawalAccount(user.sub, body);
  }
}
