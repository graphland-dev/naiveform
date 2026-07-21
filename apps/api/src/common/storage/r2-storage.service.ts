import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { randomUUID } from 'crypto';

@Injectable()
export class R2StorageService {
  private readonly client: S3Client | null;
  private readonly bucketName: string;
  private readonly publicUrl: string;

  constructor(private readonly configService: ConfigService) {
    const accountId = this.configService.get<string>('r2.accountId');
    const accessKeyId = this.configService.get<string>('r2.accessKeyId');
    const secretAccessKey = this.configService.get<string>(
      'r2.secretAccessKey',
    );

    this.bucketName =
      this.configService.get<string>('r2.bucketName') ?? 'naiveform-uploads';
    this.publicUrl = this.configService.get<string>('r2.publicUrl') ?? '';

    if (accountId && accessKeyId && secretAccessKey) {
      this.client = new S3Client({
        region: 'auto',
        endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
        credentials: { accessKeyId, secretAccessKey },
      });
    } else {
      this.client = null;
    }
  }

  isConfigured(): boolean {
    return this.client !== null;
  }

  async uploadObject(
    key: string,
    body: Buffer,
    contentType: string,
  ): Promise<{ key: string; url: string }> {
    if (!this.client) {
      throw new Error('R2 storage is not configured');
    }

    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucketName,
        Key: key,
        Body: body,
        ContentType: contentType,
      }),
    );

    return { key, url: this.getPublicUrl(key) };
  }

  async uploadFile(
    file: Express.Multer.File,
    folder = 'uploads',
  ): Promise<{ key: string; url: string; contentType: string; size: number }> {
    const safeName = file.originalname.replace(/[^\w.\-]+/g, '_');
    const key = `${folder}/${randomUUID()}-${safeName}`;
    const { url } = await this.uploadObject(key, file.buffer, file.mimetype);
    return {
      key,
      url,
      contentType: file.mimetype,
      size: file.size,
    };
  }

  async deleteObject(key: string): Promise<void> {
    if (!this.client) {
      throw new Error('R2 storage is not configured');
    }
    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.bucketName,
        Key: key,
      }),
    );
  }

  async getSignedDownloadUrl(key: string, expiresIn = 3600): Promise<string> {
    if (!this.client) {
      throw new Error('R2 storage is not configured');
    }
    return getSignedUrl(
      this.client,
      new GetObjectCommand({
        Bucket: this.bucketName,
        Key: key,
      }),
      { expiresIn },
    );
  }

  getPublicUrl(key: string): string {
    if (this.publicUrl) {
      return `${this.publicUrl.replace(/\/$/, '')}/${key}`;
    }
    return `r2://${this.bucketName}/${key}`;
  }
}
