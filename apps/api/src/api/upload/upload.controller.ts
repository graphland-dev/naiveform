import {
  BadRequestException,
  Controller,
  Post,
  ServiceUnavailableException,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { memoryStorage } from 'multer';
import { UserSessionGuard } from '@/authorization/decorators/user-session-guard.decorator';
import { OrganizationId } from '@/authorization/decorators/organization-id.decorator';
import { R2StorageService } from '@/common/storage/r2-storage.service';

const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25MB

@ApiTags('Uploads')
@ApiBearerAuth('user-session')
@UserSessionGuard()
@Controller('v1/uploads')
export class UploadController {
  constructor(private readonly r2Storage: R2StorageService) {}

  @Post()
  @ApiOperation({ summary: 'Upload a file to R2' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
      },
      required: ['file'],
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: MAX_FILE_SIZE },
    }),
  )
  async upload(
    @OrganizationId() organizationId: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!this.r2Storage.isConfigured()) {
      throw new ServiceUnavailableException(
        'R2 storage is not configured. Set R2_ACCESS_KEY_ID and R2_SECRET_ACCESS_KEY.',
      );
    }
    if (!file) {
      throw new BadRequestException('file is required');
    }

    const uploaded = await this.r2Storage.uploadFile(
      file,
      `orgs/${organizationId}`,
    );

    return {
      key: uploaded.key,
      url: uploaded.url,
      contentType: uploaded.contentType,
      size: uploaded.size,
      originalName: file.originalname,
    };
  }
}
