
import { PrismaClient } from "@prisma/client";
import { faker } from "@faker-js/faker";
import dotenv from "dotenv";
import * as bcrypt from "bcrypt";
dotenv.config();

const prisma = new PrismaClient();

async function main() {
  console.log("Random seeding...");

  // Rollen
  const roles = await prisma.role.createMany({
    data: Array.from({ length: 3 }).map(() => ({
      name: faker.word.noun().toUpperCase(), // z.B. "TECHNIK", "ADMIN", "SUPPORT"
    })),
  });

  const roleList = await prisma.role.findMany();

  // Users
  const users = await Promise.all(
    Array.from({ length: 5 }).map(async () => {
      const plainPassword = faker.internet.password();
      const hashedPassword = await bcrypt.hash(plainPassword, 10);
      
      return prisma.user.create({
        data: {
          name: faker.person.fullName(),
          email: faker.internet.email(),
          password: Buffer.from(hashedPassword),
          role: {
            connect: [
              roleList[Math.floor(Math.random() * roleList.length)] // random Rolle
            ]
          }
        }
      });
    })
  );

  // Vehicles
  const vehicles = await Promise.all(
    Array.from({ length: 5 }).map(() =>
      prisma.vehicle.create({
        data: {
          name: faker.vehicle.vehicle(),
        },
      })
    )
  );

  // sensors
  for (const v of vehicles) {
    await prisma.sensor.createMany({
      data: [
        { name: 'RPMSensor', unit: 'rpm', vehicleId: v.id },
        { name: 'SpeedSensor', unit: 'kmh', vehicleId: v.id },
        { name: 'BatteryUsage', unit: 'ah', vehicleId: v.id },
        { name: 'BrakeDurability', unit: '%', vehicleId: v.id },
        { name: 'TireWear', unit: '%', vehicleId: v.id },
        { name: 'Battery', unit: '%', vehicleId: v.id },
        { name: 'Lifetime', unit: '%', vehicleId: v.id },
      ],
    });
  }

  const sensors = await prisma.sensor.findMany();

  // Drives (create first before measurements)
  const drives = await Promise.all(
    Array.from({ length: 10 }).map(() => {
      const start = faker.date.recent({ days: 10 });
      const end = new Date(start.getTime() + faker.number.int({ min: 10, max: 180 }) * 60000);

      return prisma.drive.create({
        data: {
          track: faker.location.streetAddress(),
          startTime: start,
          endTime: end,
          conditions: {
            weather: faker.helpers.arrayElement([
            "sunny",
            "rainy",
            "cloudy",
            "windy",
            "stormy",
            ]),
            temperature: faker.number.int({ min: -5, max: 35 }),
            battery: faker.number.int({ min: 10, max: 100 }),
          },
          vehicleId: vehicles[Math.floor(Math.random() * vehicles.length)].id,
          userId: users[Math.floor(Math.random() * users.length)].id,
        },
      });
    })
  );

  // Measurements (create within drive time ranges)
  for (const drive of drives) {
    const driveVehicle = await prisma.vehicle.findUnique({
      where: { id: drive.vehicleId },
      include: { sensors: true }
    });

    if (!driveVehicle) continue;

    for (const sensor of driveVehicle.sensors) {
      let min = 0;
      let max = 100;

      if (sensor.name === 'RPMSensor') {
        min = 1000;
        max = 7000;
      }
      if (sensor.name === 'SpeedSensor') {
        min = 0;
        max = 200; // km/h
      }
      if (sensor.name === 'BatteryUsage') {
        min = 5;
        max = 50; // ah
      }
      if (sensor.name === 'BrakeDurability') {
        min = 20;
        max = 100; // %
      }
      if (sensor.name === 'TireWear') {
        min = 10;
        max = 95; // %
      }
      if (sensor.name === 'Battery') {
        min = 20;
        max = 100; // %
      }
      if (sensor.name === 'Lifetime') {
        min = 15;
        max = 100; // %
      }

      // Create measurements within the drive's time range
      await prisma.measurement.createMany({
        data: Array.from({ length: 20 }).map(() => {
          // Generate a random date between drive start and end
          const timeDiff = drive.endTime.getTime() - drive.startTime.getTime();
          const randomOffset = Math.random() * timeDiff;
          const measurementDate = new Date(drive.startTime.getTime() + randomOffset);

          return {
            value: faker.number.float({ min, max, fractionDigits: 1 }),
            date: measurementDate,
            sensorId: sensor.id,
          };
        }),
      });
    }
  }

  // Protocols
  const protocols = await Promise.all(
    Array.from({length: 5}).map(() =>
      prisma.protocol.create({
      data: {
        date: faker.date.recent(),
        userId: faker.helpers.arrayElement(users.map(x => x.id)),
        data: {
          comment: faker.lorem.sentence(),
          chapters: [
            { name: 'Mechanisch', identifier: "1.1" },
            { name: 'Elektrisch', identifier: "2.1" },
            { name: 'Fahrer', identifier: "3.1" },
            { name: faker.word.noun(), identifier: "12.34" },
            { name: faker.word.noun(), identifier: "12.34" },
            { name: faker.word.noun(), identifier: "12.34" },
            { name: faker.word.noun(), identifier: "12.34" },
            { name: faker.word.noun(), identifier: "12.34" },
            { name: faker.word.noun(), identifier: "12.34" },
            { name: faker.word.noun(), identifier: "12.34" },
            { name: faker.word.noun(), identifier: "12.34" },
            { name: faker.word.noun(), identifier: "12.34" },
            { name: faker.word.noun(), identifier: "12.34" },
            { name: faker.word.noun(), identifier: "12.34" },
            { name: faker.word.noun(), identifier: "12.34" },
            { name: faker.word.noun(), identifier: "12.34" },
            { name: faker.word.noun(), identifier: "12.34" },
            { name: faker.word.noun(), identifier: "12.34" },
            { name: faker.word.noun(), identifier: "12.34" },
          ], data: [
            { chapter: '1.1', type: 'text', name: 'auto vorhanden', value: 'i.o.' },
            { chapter: '2.1', type: 'text', name: 'akku vorhanden', value: 'i.o.' },
            { chapter: '3.1', type: 'number', name: 'Fahrer nüchtern', value: 0.0 },
            { chapter: '12.34', type: 'text', name: 'footitle', value: 'foobar123value' },
            { chapter: '12.34', type: 'number', name: 'footitle', value: 42 },
            { chapter: '12.34', type: 'checkBox', name: 'footitle', checked: true },
            { chapter: '12.34', type: 'checkBox', name: 'footitle', checked: false },
            { chapter: '12.34', type: 'number', name: 'footitle', value: undefined },
          ]
        }
      },
    })
    )
  );

  // Attachments
  await Promise.all(
    Array.from({ length: 10 }).map(() =>
      prisma.attachment.create({
        data: {
          name: faker.system.fileName(),
          attachmentType: faker.system.mimeType(),
          data: Buffer.from(faker.string.sample(50)), // Fake bytes
          vehicleId:
            faker.datatype.boolean()
              ? vehicles[Math.floor(Math.random() * vehicles.length)].id
              : null,
          protocolId:
            faker.datatype.boolean()
              ? protocols[Math.floor(Math.random() * protocols.length)].id
              : null,
        },
      })
    )
  );

  console.log("Seeded");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
