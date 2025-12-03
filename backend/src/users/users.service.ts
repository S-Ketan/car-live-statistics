import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  create(dto: CreateUserDto) {
    return this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        password: Buffer.from(dto.password, 'utf-8'),
        avatar: dto.avatar ? Buffer.from(dto.avatar, 'base64') : undefined,
      },
    });
  }

  findAll() {
    return this.prisma.user.findMany({
      include: { role: true },
    });
  }

  findOne(id: number) {
    return this.prisma.user.findUniqueOrThrow({
      where: { id },
      include: { role: true, drives: true },
    })
  }

  update(id: number, dto: UpdateUserDto) {
    const data: Partial<User> = {
      name: dto.name,
      email: dto.email,
    };

    if (dto.password) {
      data.password = Buffer.from(dto.password, 'utf-8');
    }
    if (dto.avatar) {
      data.avatar = Buffer.from(dto.avatar, 'base64');
    }

    return this.prisma.user.update({
      where: { id },
      data: data,
    });
  }

  remove(id: number) {
    return this.prisma.user.delete({ where: { id } });
  }

  async addRoleToUser(userId: number, roleId: number) {
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        role: {
          connect: { id: roleId },
        },
      },
      include: { role: true },
    });
  }

  async removeRoleFromUser(userId: number, roleId: number) {
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        role: {
          disconnect: { id: roleId },
        },
      },
      include: { role: true },
    });
  }
}