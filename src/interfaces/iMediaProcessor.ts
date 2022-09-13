import { UploadApiErrorResponse } from 'cloudinary';

export interface IUploadedImageUrl {
  url: string;
}

export interface IMediaProcessor {
  uploadProfilePicture(
    file: any,
    uniqueId: string,
  ): Promise<UploadApiErrorResponse | IUploadedImageUrl>;
}
