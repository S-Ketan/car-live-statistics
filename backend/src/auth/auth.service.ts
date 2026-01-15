import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';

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

    // Convert stored Buffer/Uint8Array to string (hashed password)
    let storedHashedPassword: string;
    const passwordData = user.password as any;
    if (passwordData instanceof Uint8Array) {
      storedHashedPassword = Buffer.from(passwordData).toString('utf-8');
    } else if (Buffer.isBuffer(passwordData)) {
      storedHashedPassword = passwordData.toString('utf-8');
    } else if (typeof passwordData === 'string') {
      storedHashedPassword = passwordData;
    } else {
      storedHashedPassword = String(passwordData);
    }

    // Compare passwords using bcrypt
    const isPasswordValid = await bcrypt.compare(password, storedHashedPassword);
    if (!isPasswordValid) {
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
