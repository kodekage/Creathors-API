import { registerAs } from '@nestjs/config';
import { ICloudinaryConfiguration } from 'src/interfaces/iCloudinary';
import { IGoogleCloudStorageConfiguration } from 'src/interfaces/IGoogleCloud';

export const CloudinaryConfiguration = registerAs(
  'cloudinaryConfiguration',
  (): ICloudinaryConfiguration => ({
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
  }),
);

export const GoogleCloudStorageConfiguration = registerAs(
  'googleCloudStorageConfiguration',
  (): IGoogleCloudStorageConfiguration => ({
    projectId: process.env.GCLOUD_PROJECT_ID,
    productFilesBucket: process.env.GCLOUD_PRODUCT_BUCKET,
    profilePicturesBucket: process.env.GCLOUD_PROFILE_BUCKET,
  }),
);
