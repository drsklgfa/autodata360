import { Global, Injectable, Module } from '@nestjs/common';
import { GetObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

@Injectable()
export class StorageService {
  private readonly client?: S3Client;
  constructor() {
    if (process.env.S3_ENDPOINT && process.env.S3_ACCESS_KEY_ID && process.env.S3_SECRET_ACCESS_KEY) {
      this.client = new S3Client({
        endpoint: process.env.S3_ENDPOINT,
        region: process.env.S3_REGION ?? 'auto',
        forcePathStyle: process.env.S3_FORCE_PATH_STYLE !== 'false',
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID,
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
        },
      });
    }
  }

  isConfigured() { return Boolean(this.client); }

  async signedDownloadUrl(objectKey: string): Promise<string> {
    if (!this.client) throw new Error('Armazenamento S3/R2 não configurado.');
    return getSignedUrl(
      this.client,
      new GetObjectCommand({ Bucket: process.env.S3_BUCKET!, Key: objectKey }),
      { expiresIn: Number(process.env.PDF_SIGNED_URL_TTL_SECONDS ?? 900) },
    );
  }
}

@Global()
@Module({ providers: [StorageService], exports: [StorageService] })
export class StorageModule {}
