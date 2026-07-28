import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { env } from './env';

const client = new S3Client({
  endpoint: env.S3_ENDPOINT,
  region: env.S3_REGION,
  forcePathStyle: env.S3_FORCE_PATH_STYLE,
  credentials: { accessKeyId: env.S3_ACCESS_KEY_ID, secretAccessKey: env.S3_SECRET_ACCESS_KEY },
});

export async function uploadPdf(objectKey: string, body: Uint8Array) {
  await client.send(new PutObjectCommand({ Bucket: env.S3_BUCKET, Key: objectKey, Body: body, ContentType: 'application/pdf', CacheControl: 'private, no-store', ServerSideEncryption: 'AES256' }));
  return objectKey;
}
