import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import { getRequestFromContext } from '@/authorization/get-request';

export interface ISessionUser {
  sub: string;
  roles?: string[];
}

export interface SessionUserPayload {
  id: string;
  email: string;
  name?: string | null;
}

export const SessionUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): SessionUserPayload => {
    const request = getRequestFromContext(context) as Request & {
      user?: SessionUserPayload;
    };

    if (!request.user?.id || !request.user.email) {
      throw new Error('SessionUser is only available after UserSessionGuard');
    }

    return request.user;
  },
);
