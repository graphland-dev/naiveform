import { Module } from '@nestjs/common';
import { UploadController } from '@/api/upload/upload.controller';

@Module({
  controllers: [UploadController],
})
export class UploadModule {}
