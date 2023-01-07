import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiExtraModels, ApiTags } from '@nestjs/swagger';
import {
  RemoveWithdrawalAccountDto,
  VerifyWithdrawalAccountDto,
  WithdrawalAccountDto,
} from 'src/dtos/account.dto';
import { Constants } from 'src/lib/constants';
import { CustomOpenApiSuccessResponse } from 'src/lib/decorators/customOpenApiSuccessResponse.decorator';
import { RequestUser } from 'src/lib/decorators/requestUser.docorator';
import { ResponseMessage } from 'src/lib/decorators/responseMessage.decorator';
import { ApiResponseInterceptor } from 'src/lib/interceptors/response.interceptor';
import { VerifyBankAccountResponse } from 'src/dtos/responses/paymentProviders.response';
import { WithdrawalAccountResponse } from 'src/dtos/responses/withdrawalAccount.response';
import { AccessTokenAuthGuard } from 'src/modules/auth/guards/accessToken.guard';
import { DecodedJwt } from 'src/types/auth';
import { WithdrawalAccountsService } from './withdrawals.service';

@Controller('withdrawal-accounts')
@ApiTags('WithdrawalAccounts')
@ApiExtraModels(WithdrawalAccountResponse, VerifyBankAccountResponse)
@UseInterceptors(ApiResponseInterceptor)
export class WithdrawalAccountsController {
  constructor(private withdrawalAccountsService: WithdrawalAccountsService) {}

  @Post('')
  @ResponseMessage(Constants.WithdrawalAccountCreatedMessage)
  @UseGuards(AccessTokenAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  @CustomOpenApiSuccessResponse(WithdrawalAccountResponse, HttpStatus.CREATED)
  public addUserWithdrawalAccount(
    @RequestUser() user: DecodedJwt,
    @Body() body: WithdrawalAccountDto,
  ): Promise<WithdrawalAccountResponse> {
    return this.withdrawalAccountsService.addWithdrawalAccount(user.sub, body);
  }

  @Get('')
  @ResponseMessage(Constants.WithdrawalAccountFetchedMessage)
  @UseGuards(AccessTokenAuthGuard)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse(WithdrawalAccountResponse, HttpStatus.OK, true)
  public getUserWithdrawalAccounts(
    @RequestUser() user: DecodedJwt,
  ): Promise<WithdrawalAccountResponse[]> {
    return this.withdrawalAccountsService.getWithdrawalAccounts(user.sub);
  }

  @Delete(':id')
  @ResponseMessage(Constants.WithdrawalAccountRemovedMessage)
  @UseGuards(AccessTokenAuthGuard)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse(WithdrawalAccountResponse)
  public removeUserWithdrawalAccount(
    @Param() params: RemoveWithdrawalAccountDto,
  ): Promise<WithdrawalAccountResponse> {
    return this.withdrawalAccountsService.removeWithdrawalAccount(params.id);
  }

  @Post('verify')
  @ResponseMessage(Constants.VerifyWithdrawalAccountMessage)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse(VerifyBankAccountResponse)
  public verifyUserWithdrawalAccount(
    @Body() body: VerifyWithdrawalAccountDto,
  ): Promise<VerifyBankAccountResponse> {
    return this.withdrawalAccountsService.verifyWithdrawalAccount(
      body.accountNumber,
      body.bankCode,
    );
  }
}
