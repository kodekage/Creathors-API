import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary, UploadApiErrorResponse } from 'cloudinary';
import { PinoLogger } from 'nestjs-pino';
import { ICloudinaryConfiguration } from 'src/interfaces/iCloudinary';
import {
  IMediaProcessor,
  IUploadedImageUrl,
} from 'src/interfaces/iMediaProcessor';
import * as sharp from 'sharp';
import { Helpers } from 'src/lib/services/helpers';

@Injectable()
export class CloudinaryRepository implements IMediaProcessor {
  private readonly logContext: (functionName: string) => string;

  constructor(
    private readonly configService: ConfigService,
    private logger: PinoLogger,
    private readonly helpers: Helpers,
  ) {
    this.logContext = (functionName: string): string => {
      return `cloudinary-repository.${functionName}`;
    };
    cloudinary.config({
      cloud_name: this.configService.get<ICloudinaryConfiguration>(
        'cloudinaryConfiguration',
      ).cloudName,
      api_key: this.configService.get<ICloudinaryConfiguration>(
        'cloudinaryConfiguration',
      ).apiKey,
      api_secret: this.configService.get<ICloudinaryConfiguration>(
        'cloudinaryConfiguration',
      ).apiSecret,
      secure: true,
    });
  }

  public async uploadProfilePicture(
    file: Express.Multer.File,
    uniqueId: string,
  ): Promise<UploadApiErrorResponse | IUploadedImageUrl> {
    // Use the userId as the asset's public ID and
    // allow overwriting the asset with new versions
    const options = {
      public_id: uniqueId,
      use_filename: true,
      unique_filename: false,
      overwrite: true,
      folder: 'creathors',
      eager: [{ width: 200, crop: 'scale' }],
    };

    try {
      const data = await sharp(file.buffer).webp({ quality: 20 }).toBuffer();

      return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          options,
          (error, result) => {
            if (error) {
              this.logger.error({
                method: this.logContext('uploadProfilePicture'),
                error,
              });

              return reject(error);
            }

            this.logger.debug({
              method: this.logContext('uploadProfilePicture'),
              result,
            });

            resolve({ url: result.eager[0].secure_url });
          },
        );

        // Consumes image buffer stream into the cloudinaray uploads stream
        this.helpers.bufferToStream(data).pipe(stream);
      });
    } catch (error) {
      this.logger.error({
        method: this.logContext('uploadProfilePicture'),
        error,
      });

      throw new BadRequestException(error);
    }
  }
}
