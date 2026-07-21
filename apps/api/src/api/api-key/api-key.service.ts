import { Injectable, Logger } from '@nestjs/common';

export interface VerifiedApiKey {
  id: string;
  organizationId: string;
}

/**
 * Stub until a full API-key feature module is scaffolded.
 * `ApiKeyGuard` will reject all keys until `verify` is implemented.
 */
@Injectable()
export class ApiKeyService {
  private readonly logger = new Logger(ApiKeyService.name);

  async verify(_apiKey: string): Promise<VerifiedApiKey | null> {
    this.logger.warn(
      'ApiKeyService.verify is not implemented — scaffold the api-key module',
    );
    return null;
  }
}
