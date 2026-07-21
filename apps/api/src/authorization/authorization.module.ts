import { Global, Module } from '@nestjs/common';
import { ApiKeyService } from '@/api/api-key/api-key.service';
import { UserSessionGuardHost } from '@/authorization/guards/user-session.guard';
import { ApiKeyGuardHost } from '@/authorization/guards/api-key.guard';

@Global()
@Module({
  providers: [UserSessionGuardHost, ApiKeyGuardHost, ApiKeyService],
  exports: [UserSessionGuardHost, ApiKeyGuardHost, ApiKeyService],
})
export class AuthorizationModule {}
