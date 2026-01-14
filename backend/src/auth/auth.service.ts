import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async validateAndLogin(email: string, password: string) {
    // Find user by email
    const user = await this.prisma.user.findFirst({ where: { email } });
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Convert stored Buffer/Uint8Array to string
    let storedPassword: string;
    const passwordData = user.password as any;
    if (passwordData instanceof Uint8Array) {
      storedPassword = Buffer.from(passwordData).toString('utf-8');
    } else if (Buffer.isBuffer(passwordData)) {
      storedPassword = passwordData.toString('utf-8');
    } else if (typeof passwordData === 'string') {
      storedPassword = passwordData;
    } else {
      storedPassword = String(passwordData);
    }

    // Compare passwords
    if (storedPassword !== password) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Generate JWT token
    const token = this.jwtService.sign({
      sub: user.id,
      email: user.email,
      name: user.name,
    });

    return {
      access_token: token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    };
  }

  verifyToken(token: string) {
    return this.jwtService.verify(token);
  }
}
