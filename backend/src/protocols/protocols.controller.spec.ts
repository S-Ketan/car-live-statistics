// generate a unittest for the protocol controller to the AAA pattern. mock prismaservice and authentication, and test the CRUD as well as duplication, test happy path as well as invalid inputs and inputs that don't match the types correctly. write integrationtests over http instead of directly calling methods
// also test if there's invalid data in the data field. this test won't turn green
// this isnt correct TDD style, the test should be red before a feature is implemented. the prismaservice should not be called when there is for example a point in a non-existant chapter
// make sure the linter doesnt complain about protocol service and controller

// jeder 2. command war bash; ich programmier auf windows - ohne grep, tail, …
import { Test, TestingModule } from '@nestjs/testing';
import { HttpStatus } from '@nestjs/common';
import request from 'supertest';
import { ProtocolsController } from './protocols.controller';
import { ProtocolsService } from './protocols.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateProtocolDto } from './dto/create-protocol.dto';
import { UpdateProtocolDto } from './dto/update-protocol.dto';

describe('ProtocolsController (Unit Tests)', () => {
  let controller: ProtocolsController;
  let service: {
    create: jest.Mock;
    findAll: jest.Mock;
    findOne: jest.Mock;
    update: jest.Mock;
    remove: jest.Mock;
    duplicate: jest.Mock;
  };

  const createMockProtocol = (overrides = {}) => ({
    id: 1,
    data: {
      comment: 'Test protocol',
      chapters: [{ identifier: '1.0', name: 'Chapter 1' }],
      data: [
        { type: 'checkBox', checked: true, name: 'Test', chapter: '1.0' },
        { type: 'number', value: 42, name: 'Test', chapter: '1.0' },
        { type: 'text', value: 'test data', name: 'Test', chapter: '1.0' },
      ],
    },
    date: new Date('2025-01-24'),
    userId: 1,
    createdAt: new Date('2025-01-24'),
    updatedAt: new Date('2025-01-24'),
    ...overrides,
  });

  beforeEach(async () => {
    // Arrange: Create mock service
    const mockService = {
      create: jest.fn(),
      findAll: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
      duplicate: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProtocolsController],
      providers: [
        {
          provide: ProtocolsService,
          useValue: mockService,
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get(ProtocolsController);
    service = module.get(ProtocolsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a protocol with valid input', async () => {
      // Arrange
      const createDto: CreateProtocolDto = {
        data: {
          comment: 'New protocol',
          chapters: [{ identifier: '1.0', name: 'Chapter 1' }],
          data: [
            {
              type: 'checkBox',
              checked: false,
              name: 'Test',
              chapter: '1.0',
            },
          ],
        },
        date: '2025-01-24',
        userId: 1,
      };
      const expectedProtocol = createMockProtocol();
      service.create.mockResolvedValue(expectedProtocol);

      // Act
      const result = await controller.create(createDto);

      // Assert
      expect(service.create).toHaveBeenCalledWith(createDto);
      expect(result).toEqual(expectedProtocol);
    });

    it('should handle service errors when creating', async () => {
      // Arrange
      const createDto: CreateProtocolDto = {
        data: {
          comment: 'Test',
          chapters: [],
          data: [],
        },
        date: '2025-01-24',
        userId: 1,
      };
      service.create.mockRejectedValue(new Error('Database error'));

      // Act & Assert
      await expect(controller.create(createDto)).rejects.toThrow(
        'Database error',
      );
    });

    it('should reject data with missing required fields in data items', async () => {
      // Arrange
      const createDto: CreateProtocolDto = {
        data: {
          comment: 'Test',
          chapters: [{ identifier: '1.0', name: 'Chapter 1' }],
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
          data: [
            {
              type: 'checkBox',
              // Missing required fields: name, chapter
              checked: true,
            },
          ] as any,
        },
        date: '2025-01-24',
        userId: 1,
      };

      // Act & Assert - Should throw before calling service
      await expect(controller.create(createDto)).rejects.toThrow();
      expect(service.create).not.toHaveBeenCalled();
    });

    it('should reject data with chapter reference not in chapters array', async () => {
      // Arrange
      const createDto: CreateProtocolDto = {
        data: {
          comment: 'Test',
          chapters: [{ identifier: '1.0', name: 'Chapter 1' }],
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
          data: [
            {
              type: 'text',
              value: 'test',
              name: 'Test',
              chapter: '99.0', // Chapter doesn't exist
            },
          ] as any,
        },
        date: '2025-01-24',
        userId: 1,
      };

      // Act & Assert - Should throw before calling service
      await expect(controller.create(createDto)).rejects.toThrow();
      expect(service.create).not.toHaveBeenCalled();
    });

    it('should reject data with invalid field type', async () => {
      // Arrange
      const createDto: CreateProtocolDto = {
        data: {
          comment: 'Test',
          chapters: [{ identifier: '1.0', name: 'Chapter 1' }],
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
          data: [
            {
              type: 'invalidType', // Invalid type
              value: 'test',
              name: 'Test',
              chapter: '1.0',
            },
          ] as any,
        },
        date: '2025-01-24',
        userId: 1,
      };

      // Act & Assert - Should throw before calling service
      await expect(controller.create(createDto)).rejects.toThrow();
      expect(service.create).not.toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return all protocols', async () => {
      // Arrange
      const mockProtocols = [
        createMockProtocol({ id: 1 }),
        createMockProtocol({ id: 2, date: new Date('2025-01-20') }),
      ];
      service.findAll.mockResolvedValue(mockProtocols);

      // Act
      const result = await controller.findAll();

      // Assert
      expect(service.findAll).toHaveBeenCalled();
      expect(result).toEqual(mockProtocols);
      expect(result).toHaveLength(2);
    });

    it('should return empty array when no protocols exist', async () => {
      // Arrange
      service.findAll.mockResolvedValue([]);

      // Act
      const result = await controller.findAll();

      // Assert
      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should return a protocol by valid ID', async () => {
      // Arrange
      const protocolId = 1;
      const mockProtocol = createMockProtocol({ id: protocolId });
      service.findOne.mockResolvedValue(mockProtocol);

      // Act
      const result = await controller.findOne(protocolId);

      // Assert
      expect(service.findOne).toHaveBeenCalledWith(protocolId);
      expect(result).toEqual(mockProtocol);
    });

    it('should throw 404 when protocol not found', async () => {
      // Arrange
      const protocolId = 9999;
      service.findOne.mockResolvedValue(null);

      // Act & Assert
      try {
        await controller.findOne(protocolId);
        fail('Should have thrown');
      } catch (error) {
        const httpError = error as { status: number; message: string };
        expect(httpError.status).toBe(HttpStatus.NOT_FOUND);
        expect(httpError.message).toBe('not found');
      }
    });

    it('should handle service errors when finding one', async () => {
      // Arrange
      const protocolId = 1;
      service.findOne.mockRejectedValue(new Error('Database error'));

      // Act & Assert
      await expect(controller.findOne(protocolId)).rejects.toThrow(
        'Database error',
      );
    });
  });

  describe('update', () => {
    it('should update a protocol with valid ID and data', async () => {
      // Arrange
      const protocolId = 1;
      const updateDto: UpdateProtocolDto = {
        data: {
          comment: 'Updated',
          chapters: [{ identifier: '1.0', name: 'Chapter 1' }],
          data: [
            {
              type: 'text',
              value: 'updated',
              name: 'Test',
              chapter: '1.0',
            },
          ],
        },
      };
      const updatedProtocol = createMockProtocol({
        id: protocolId,
        ...updateDto,
      });
      service.update.mockResolvedValue(updatedProtocol);

      // Act
      const result = await controller.update(protocolId, updateDto);

      // Assert
      expect(service.update).toHaveBeenCalledWith(protocolId, updateDto);
      expect(result).toEqual(updatedProtocol);
    });

    it('should handle service errors when updating', async () => {
      // Arrange
      const protocolId = 1;
      const updateDto: UpdateProtocolDto = {
        data: {
          comment: 'Updated',
          chapters: [],
          data: [],
        },
      };
      service.update.mockRejectedValue(new Error('Database error'));

      // Act & Assert
      await expect(controller.update(protocolId, updateDto)).rejects.toThrow(
        'Database error',
      );
    });
  });

  describe('remove', () => {
    it('should delete a protocol with valid ID', () => {
      // Arrange
      const protocolId = 1;
      service.remove.mockResolvedValue(createMockProtocol({ id: protocolId }));

      // Act
      controller.remove(protocolId);

      // Assert
      expect(service.remove).toHaveBeenCalledWith(protocolId);
    });

    it('should handle service errors when removing', async () => {
      // Arrange
      const protocolId = 1;
      service.remove.mockRejectedValue(new Error('Database error'));

      // Act & Assert
      await expect(controller.remove(protocolId)).rejects.toThrow(
        'Database error',
      );
    });
  });

  describe('duplicate', () => {
    it('should duplicate a protocol by ID', async () => {
      // Arrange
      const protocolId = 1;
      const duplicatedProtocol = createMockProtocol({
        id: 2,
        data: {
          ...createMockProtocol().data,
          comment: 'Test protocol_COPY',
        },
      });
      service.duplicate.mockResolvedValue(duplicatedProtocol);

      // Act
      const result = await controller.duplicate(protocolId);

      // Assert
      expect(service.duplicate).toHaveBeenCalledWith(protocolId);
      expect(result).toEqual(duplicatedProtocol);
    });

    it('should handle service errors when duplicating', async () => {
      // Arrange
      const protocolId = 1;
      service.duplicate.mockRejectedValue(new Error('Protocol not found'));

      // Act & Assert
      await expect(controller.duplicate(protocolId)).rejects.toThrow(
        'Protocol not found',
      );
    });
  });

  describe('controller initialization', () => {
    it('should be defined', () => {
      // Assert
      expect(controller).toBeDefined();
    });

    it('should have all methods', () => {
      // Assert
      expect(controller.create.bind(controller)).toBeDefined();
      expect(controller.findAll.bind(controller)).toBeDefined();
      expect(controller.findOne.bind(controller)).toBeDefined();
      expect(controller.update.bind(controller)).toBeDefined();
      expect(controller.remove.bind(controller)).toBeDefined();
      expect(controller.duplicate.bind(controller)).toBeDefined();
    });
  });
});

describe('ProtocolsController (Integration Tests)', () => {
  /* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument */
  let app: any;
  let protocolsService: {
    create: jest.Mock;
    findAll: jest.Mock;
    findOne: jest.Mock;
    update: jest.Mock;
    remove: jest.Mock;
    duplicate: jest.Mock;
  };

  const createMockProtocol = (overrides = {}) => ({
    id: 1,
    data: {
      comment: 'Test protocol',
      chapters: [{ identifier: '1.0', name: 'Chapter 1' }],
      data: [
        { type: 'checkBox', checked: true, name: 'Test', chapter: '1.0' },
        { type: 'number', value: 42, name: 'Test', chapter: '1.0' },
        { type: 'text', value: 'test data', name: 'Test', chapter: '1.0' },
      ],
    },
    date: new Date('2025-01-24'),
    userId: 1,
    createdAt: new Date('2025-01-24'),
    updatedAt: new Date('2025-01-24'),
    ...overrides,
  });

  beforeAll(async () => {
    // Arrange: Create mock service
    const mockService = {
      create: jest.fn(),
      findAll: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
      duplicate: jest.fn(),
    };

    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [ProtocolsController],
      providers: [
        {
          provide: ProtocolsService,
          useValue: mockService,
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    protocolsService = moduleFixture.get(ProtocolsService);
  });

  afterAll(async () => {
    await app.close();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /protocols', () => {
    it('should create a protocol with valid input', () => {
      // Arrange
      const createDto: CreateProtocolDto = {
        data: {
          comment: 'New protocol',
          chapters: [{ identifier: '1.0', name: 'Chapter 1' }],
          data: [
            {
              type: 'checkBox',
              checked: false,
              name: 'Test',
              chapter: '1.0',
            },
          ],
        },
        date: '2025-01-24',
        userId: 1,
      };
      const expectedProtocol = createMockProtocol();
      protocolsService.create.mockResolvedValue(expectedProtocol);

      // Act & Assert
      return request(app.getHttpServer())
        .post('/protocols')
        .send(createDto)
        .expect(HttpStatus.CREATED)
        .expect((res) => {
          expect(res.body).toEqual(expectedProtocol);
        });
    });

    it('should return 400 with invalid data type for userId', () => {
      // Arrange
      const invalidDto = {
        data: {
          comment: 'Test',
          chapters: [],
          data: [],
        },
        date: '2025-01-24',
        userId: 'not-a-number', // Invalid type
      };

      // Act & Assert
      return request(app.getHttpServer())
        .post('/protocols')
        .send(invalidDto)
        .expect(HttpStatus.BAD_REQUEST);
    });

    it('should return 400 with invalid date format', () => {
      // Arrange
      const invalidDto = {
        data: {
          comment: 'Test',
          chapters: [],
          data: [],
        },
        date: 'not-a-date', // Invalid date format
        userId: 1,
      };

      // Act & Assert
      return request(app.getHttpServer())
        .post('/protocols')
        .send(invalidDto)
        .expect(HttpStatus.BAD_REQUEST);
    });

    it('should reject create with missing required data fields', () => {
      // Arrange
      const invalidDto = {
        data: {
          comment: 'Test',
          chapters: [{ identifier: '1.0', name: 'Chapter 1' }],
          data: [
            {
              type: 'checkBox',
              checked: true,
              // Missing required fields: name, chapter
            },
          ],
        },
        date: '2025-01-24',
        userId: 1,
      };

      // Act & Assert - Should reject before calling service
      return request(app.getHttpServer())
        .post('/protocols')
        .send(invalidDto)
        .expect(HttpStatus.BAD_REQUEST);
    });

    it('should reject create with invalid chapter reference', () => {
      // Arrange
      const invalidDto = {
        data: {
          comment: 'Test',
          chapters: [{ identifier: '1.0', name: 'Chapter 1' }],
          data: [
            {
              type: 'text',
              value: 'test',
              name: 'Test',
              chapter: '99.0', // Chapter doesn't exist
            },
          ],
        },
        date: '2025-01-24',
        userId: 1,
      };

      // Act & Assert - Should reject before calling service
      return request(app.getHttpServer())
        .post('/protocols')
        .send(invalidDto)
        .expect(HttpStatus.BAD_REQUEST);
    });

    it('should reject create with invalid field type', () => {
      // Arrange
      const invalidDto = {
        data: {
          comment: 'Test',
          chapters: [{ identifier: '1.0', name: 'Chapter 1' }],
          data: [
            {
              type: 'invalidType', // Invalid type
              value: 'test',
              name: 'Test',
              chapter: '1.0',
            },
          ],
        },
        date: '2025-01-24',
        userId: 1,
      };

      // Act & Assert - Should reject before calling service
      return request(app.getHttpServer())
        .post('/protocols')
        .send(invalidDto)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('GET /protocols', () => {
    it('should return all protocols', () => {
      // Arrange
      const mockProtocols = [
        createMockProtocol({ id: 1 }),
        createMockProtocol({ id: 2 }),
      ];
      protocolsService.findAll.mockResolvedValue(mockProtocols);

      // Act & Assert
      return request(app.getHttpServer())
        .get('/protocols')
        .expect(HttpStatus.OK)
        .expect((res) => {
          expect(res.body).toEqual(mockProtocols);
          expect(res.body).toHaveLength(2);
        });
    });

    it('should return empty array when no protocols exist', () => {
      // Arrange
      protocolsService.findAll.mockResolvedValue([]);

      // Act & Assert
      return request(app.getHttpServer())
        .get('/protocols')
        .expect(HttpStatus.OK)
        .expect((res) => {
          expect(res.body).toEqual([]);
        });
    });
  });

  describe('GET /protocols/:id', () => {
    it('should return a protocol by valid ID', () => {
      // Arrange
      const protocolId = 1;
      const mockProtocol = createMockProtocol({ id: protocolId });
      protocolsService.findOne.mockResolvedValue(mockProtocol);

      // Act & Assert
      return request(app.getHttpServer())
        .get(`/protocols/${protocolId}`)
        .expect(HttpStatus.OK)
        .expect((res) => {
          expect(res.body).toEqual(mockProtocol);
        });
    });

    it('should return 404 when protocol not found', () => {
      // Arrange
      const invalidId = 9999;
      protocolsService.findOne.mockResolvedValue(null);

      // Act & Assert
      return request(app.getHttpServer())
        .get(`/protocols/${invalidId}`)
        .expect(HttpStatus.NOT_FOUND);
    });

    it('should return 400 with non-numeric ID', () => {
      // Arrange & Act & Assert
      return request(app.getHttpServer())
        .get('/protocols/not-a-number')
        .expect(HttpStatus.BAD_REQUEST);
    });

    it('should return 400 with negative ID', () => {
      // Arrange & Act & Assert
      return request(app.getHttpServer())
        .get('/protocols/-1')
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('PATCH /protocols/:id', () => {
    it('should update a protocol with valid ID and data', () => {
      // Arrange
      const protocolId = 1;
      const updateDto: UpdateProtocolDto = {
        data: {
          comment: 'Updated',
          chapters: [{ identifier: '1.0', name: 'Chapter 1' }],
          data: [
            {
              type: 'text',
              value: 'updated',
              name: 'Test',
              chapter: '1.0',
            },
          ],
        },
      };
      const updatedProtocol = createMockProtocol({
        id: protocolId,
        ...updateDto,
      });
      protocolsService.update.mockResolvedValue(updatedProtocol);

      // Act & Assert
      return request(app.getHttpServer())
        .patch(`/protocols/${protocolId}`)
        .send(updateDto)
        .expect(HttpStatus.OK)
        .expect((res) => {
          expect(res.body).toEqual(updatedProtocol);
        });
    });

    it('should return 400 with non-numeric ID', () => {
      // Arrange
      const updateDto: UpdateProtocolDto = {
        data: {
          comment: 'Updated',
          chapters: [],
          data: [],
        },
      };

      // Act & Assert
      return request(app.getHttpServer())
        .patch('/protocols/not-a-number')
        .send(updateDto)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('DELETE /protocols/:id', () => {
    it('should delete a protocol with valid ID', () => {
      // Arrange
      const protocolId = 1;
      protocolsService.remove.mockResolvedValue(
        createMockProtocol({ id: protocolId }),
      );

      // Act & Assert
      return request(app.getHttpServer())
        .delete(`/protocols/${protocolId}`)
        .expect(HttpStatus.OK);
    });

    it('should return 400 with non-numeric ID', () => {
      // Act & Assert
      return request(app.getHttpServer())
        .delete('/protocols/not-a-number')
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('COPY /protocols/:id', () => {
    it('should duplicate a protocol by valid ID', () => {
      // Arrange
      const protocolId = 1;
      const duplicatedProtocol = createMockProtocol({
        id: 2,
        data: {
          ...createMockProtocol().data,
          comment: 'Test protocol_COPY',
        },
      });
      protocolsService.duplicate.mockResolvedValue(duplicatedProtocol);

      // Act & Assert
      return request(app.getHttpServer())
        .copy(`/protocols/${protocolId}`)
        .expect(HttpStatus.OK)
        .expect((res) => {
          expect(res.body).toEqual(duplicatedProtocol);
        });
    });

    it('should return 400 with non-numeric ID', () => {
      // Act & Assert
      return request(app.getHttpServer())
        .copy('/protocols/not-a-number')
        .expect(HttpStatus.BAD_REQUEST);
    });
  });
});
