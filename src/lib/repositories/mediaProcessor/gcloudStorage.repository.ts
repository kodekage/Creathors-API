import { Bucket, Storage } from '@google-cloud/storage';
import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { fromBuffer } from 'file-type';
import { PinoLogger } from 'nestjs-pino';
import * as path from 'path';
import * as sharp from 'sharp';
import { IGoogleCloudStorageConfiguration } from 'src/interfaces/IGoogleCloud';
import {
  IMediaProcessor,
  IUploadedImageUrl,
} from 'src/interfaces/iMediaProcessor';
import { Helpers } from 'src/lib/services/helpers';

@Injectable()
export class GoogleCloudStorageRepository implements IMediaProcessor {
  private readonly logContext: (functionName: string) => string;
  private storage: Storage;

  constructor(
    private readonly configService: ConfigService,
    private logger: PinoLogger,
    private readonly helpers: Helpers,
  ) {
    this.logContext = (functionName: string): string => {
      return `google-cloud-storage-repository.${functionName}`;
    };

    this.storage = new Storage({
      keyFilename: path.join(__dirname, '../../../../google-credentials.json'),
      projectId: this.configService.get<IGoogleCloudStorageConfiguration>(
        'googleCloudStorageConfiguration',
      ).projectId,
    });
  }

  public async uploadProfilePicture(
    file: Express.Multer.File,
    uniqueId: string,
  ): Promise<IUploadedImageUrl> {
    const buffer = await sharp(file.buffer).webp({ quality: 20 }).toBuffer();

    return new Promise((resolve, reject) => {
      const acceptedTypes = [
        'image/jpeg',
        'image/png',
        'image/jpg',
        'image/webp',
      ];

      fromBuffer(buffer)
        .then(({ ext, mime }) => {
          if (
            !ext.match(/(jpg|jpeg|png|svg|webp)$/) ||
            !acceptedTypes.includes(mime)
          ) {
            this.logger.error({
              method: this.logContext('uploadProfilePicture'),
              error: 'Uploaded profile picture is not a valid image',
            });

            reject(
              new BadRequestException(
                'Uploaded profile picture is not a valid image',
              ),
            );
          }

          const bucket =
            this.configService.get<IGoogleCloudStorageConfiguration>(
              'googleCloudStorageConfiguration',
            ).profilePicturesBucket;

          const blob = this.profilePicturesBucket().file(
            `${uniqueId}_${Date.now()}.${ext}`,
          );

          const stream = blob.createWriteStream({ public: true });

          stream.on('error', (err) => {
            this.logger.error({
              method: this.logContext('uploadProfilePicture'),
              error: err,
            });

            reject(err);
          });

          stream.on('finish', () => {
            blob.makePublic();
            resolve({
              url: `https://storage.googleapis.com/${bucket}/${blob.name}`,
            });
          });

          stream.end(buffer);
        })
        .catch((err) => {
          reject(err);
        });
    });
  }

  public async uploadFile(
    file: Express.Multer.File,
    storeId: string,
  ): Promise<IUploadedImageUrl> {
    return new Promise((resolve, reject) => {
      const { buffer } = file;

      fromBuffer(buffer)
        .then(({ ext }) => {
          const bucket =
            this.configService.get<IGoogleCloudStorageConfiguration>(
              'googleCloudStorageConfiguration',
            ).productFilesBucket;

          const blob = this.productFilesBucket().file(
            `${storeId}_${Date.now()}.${ext}`,
          );

          const stream = blob.createWriteStream({ public: true });

          stream.on('error', (err) => {
            this.logger.error({
              method: this.logContext('uploadFile'),
              error: err,
            });

            reject(err);
          });

          stream.on('finish', () => {
            blob.makePublic();
            resolve({
              url: `https://storage.googleapis.com/${bucket}/${blob.name}`,
            });
          });

          stream.end(buffer);
        })
        .catch((err) => {
          this.logger.error({
            method: this.logContext('uploadFile'),
            error: err,
          });

          reject(err);
        });
    });
  }

  public async deleteProductFiles(prefix: string): Promise<any> {
    return new Promise((resolve, reject) => {
      this.productFilesBucket().deleteFiles(
        { prefix, force: true },
        (err, response) => {
          if (err) {
            this.logger.error({
              method: this.logContext('deleteFiles'),
              error: err,
            });

            reject(err);
          }

          this.logger.debug({
            method: this.logContext('deleteFiles'),
            response,
          });

          resolve(response);
        },
      );
    });
  }

  private productFilesBucket(): Bucket {
    return this.storage.bucket(
      this.configService.get<IGoogleCloudStorageConfiguration>(
        'googleCloudStorageConfiguration',
      ).productFilesBucket,
    );
  }

  private profilePicturesBucket(): Bucket {
    return this.storage.bucket(
      this.configService.get<IGoogleCloudStorageConfiguration>(
        'googleCloudStorageConfiguration',
      ).profilePicturesBucket,
      {},
    );
  }
}
