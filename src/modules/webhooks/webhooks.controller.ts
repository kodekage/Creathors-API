import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  Req,
  Res,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { WebhookQueryDto } from 'src/dtos/webhook.dto';
import { IRouteHandlerParams } from 'src/interfaces/iWebhookHandler';
import { WebhooksService } from './webhooks.service';

@Controller('webhooks')
@ApiTags('Webhooks')
export class WebhooksController {
  constructor(private webhookService: WebhooksService) {}

  @Post('')
  @HttpCode(HttpStatus.OK)
  public handleProviderWebhookRequest(
    @Body() body: any,
    @Query() queries: WebhookQueryDto,
    @Res() res: Response,
    @Req() req: Request,
  ) {
    const params: IRouteHandlerParams = { queries, body, req, res };

    return this.webhookService.routeRequest(params);
  }
}
