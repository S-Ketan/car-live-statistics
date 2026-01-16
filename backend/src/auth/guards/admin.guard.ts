import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user?.userId) {
      throw new UnauthorizedException('Missing authenticated user');
    }

    const dbUser = await this.prisma.user.findUnique({
      where: { id: user.userId },
      include: { role: true },
    });

    if (!dbUser) {
      throw new UnauthorizedException('User not found');
    }

    const isAdmin = (dbUser.role || []).some((r) => r.name?.toLowerCase() === 'admin');
    if (!isAdmin) {
      throw new ForbiddenException('Admin access required');
    }

    return true;
  }
}
