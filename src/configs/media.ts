import { registerAs } from '@nestjs/config';
import { ICloudinaryConfiguration } from 'src/interfaces/iCloudinary';

export const CloudinaryConfiguration = registerAs(
  'cloudinaryConfiguration',
  (): ICloudinaryConfiguration => ({
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
  }),
);
