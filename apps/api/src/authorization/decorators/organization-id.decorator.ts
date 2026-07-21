import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import { REQUEST_ORGANIZATION_ID } from '@/authorization/constants';
import { getRequestFromContext } from '@/authorization/get-request';

export const OrganizationId = createParamDecorator(
  (_data: unknown, context: ExecutionContext): string => {
    const request = getRequestFromContext(context) as Request & {
      [REQUEST_ORGANIZATION_ID]?: string;
    };

    const organizationId = request[REQUEST_ORGANIZATION_ID];

    if (!organizationId) {
      throw new Error(
        'OrganizationId is only available after UserSessionGuard or ApiKeyGuard — ensure an active organization is set',
      );
    }

    return organizationId;
  },
);
