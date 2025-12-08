import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { ProtocolsModule } from './protocols/protocols.module';
import { DriveModule } from './drive/drive.module';
import { RolesModule } from './roles/roles.module';
import { UsersModule } from './users/users.module';
import { SensorModule } from './sensor/sensor.module';
import { AttachmentsModule } from './attachments/attachments.module';
import { VehicleModule } from './vehicle/vehicle.module';
import { MeasurementModule } from './measurement/measurement.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    PrismaModule,
    ProtocolsModule,
    DriveModule,
    RolesModule,
    UsersModule,
    SensorModule,
    AttachmentsModule,
    VehicleModule,
    MeasurementModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
