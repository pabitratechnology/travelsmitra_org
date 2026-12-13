import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { RoleName } from '../common/constants/enums';

export interface AuthenticatedUser {
  id: string;
  email: string;
  fullName: string;
  role: RoleName;
  partnerId?: string | null;
  customerId?: string | null;
  staffId?: string | null;
  vendorId?: string | null;
}

export const CurrentUser = createParamDecorator(
  (data: keyof AuthenticatedUser | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user: AuthenticatedUser | undefined = request.user;
    if (!user) return undefined;
    return data ? user[data] : user;
  },
);
