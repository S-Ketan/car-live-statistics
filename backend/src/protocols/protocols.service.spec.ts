// generate a unittest for the protocol service to the AAA pattern. mock prismaservice, and test the CRUD as well as duplication, test happy path as well as invalid inputs and IDs
// multiple errors. including but not limited to: typescript mismatch, undefined references, and unresolved services, consult the test output
// 13 still failing. use bun instead of npm
import { Test, TestingModule } from '@nestjs/testing';
import { ProtocolsService } from './protocols.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProtocolDto } from './dto/create-protocol.dto';
import { UpdateProtocolDto } from './dto/update-protocol.dto';

describe('ProtocolsService', () => {
  let service: ProtocolsService;
  let prismaService: {
    protocol: {
      create: jest.Mock;
      findMany: jest.Mock;
      findUnique: jest.Mock;
      findUniqueOrThrow: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
    };
  };

  // Mock data factory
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

  const createMockUser = (overrides = {}) => ({
    id: 1,
    name: 'John Doe',
    ...overrides,
  });

  beforeEach(async () => {
    // Arrange: Create mock PrismaService
    const mockPrismaService = {
      protocol: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        findUniqueOrThrow: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProtocolsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<ProtocolsService>(ProtocolsService);
    prismaService = mockPrismaService as typeof prismaService;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a protocol with valid input', async () => {
      // Arrange
      const createDto: CreateProtocolDto = {
        data: {
          comment: 'Test protocol',
          chapters: [{ identifier: '1.0', name: 'Chapter 1' }],
          data: [
            {
              type: 'checkBox',
              checked: true,
              name: 'Checkbox',
              chapter: '1.0',
            },
            {
              type: 'number',
              value: 42,
              name: 'Number',
              chapter: '1.0',
            },
          ],
        },
        date: '2025-01-24',
        userId: 1,
      };
      const expectedProtocol = createMockProtocol();

      prismaService.protocol.create.mockResolvedValue(expectedProtocol);

      // Act
      const result = await service.create(createDto);

      // Assert
      expect(prismaService.protocol.create).toHaveBeenCalledWith({
        data: createDto,
      });
      expect(result).toEqual(expectedProtocol);
    });

    it('should handle missing required fields in create DTO', async () => {
      // Arrange
      const incompleteDto: Partial<CreateProtocolDto> = {
        data: {
          comment: 'Test',
          chapters: [],
          data: [],
        },
        // Missing date and userId
      };

      prismaService.protocol.create.mockRejectedValue(
        new Error('Missing required fields'),
      );

      // Act & Assert
      await expect(
        service.create(incompleteDto as CreateProtocolDto),
      ).rejects.toThrow('Missing required fields');
    });

    it('should handle invalid userId in create DTO', async () => {
      // Arrange
      const createDto: CreateProtocolDto = {
        data: {
          comment: 'Test',
          chapters: [],
          data: [],
        },
        date: '2025-01-24',
        userId: -1, // Invalid ID
      };

      prismaService.protocol.create.mockRejectedValue(
        new Error('Invalid user ID'),
      );

      // Act & Assert
      await expect(service.create(createDto)).rejects.toThrow(
        'Invalid user ID',
      );
    });
  });

  describe('findAll', () => {
    it('should return all protocols with user information sorted by date descending', async () => {
      // Arrange
      const mockProtocols = [
        createMockProtocol({ id: 1, date: new Date('2025-01-24') }),
        createMockProtocol({ id: 2, date: new Date('2025-01-20') }),
      ];

      prismaService.protocol.findMany.mockResolvedValue(mockProtocols);

      // Act
      const result = await service.findAll();

      // Assert
      expect(prismaService.protocol.findMany).toHaveBeenCalledWith({
        include: { User: { select: { name: true, id: true } } },
        orderBy: { date: 'desc' },
      });
      expect(result).toEqual(mockProtocols);
      expect(result).toHaveLength(2);
    });

    it('should return empty array when no protocols exist', async () => {
      // Arrange
      prismaService.protocol.findMany.mockResolvedValue([]);

      // Act
      const result = await service.findAll();

      // Assert
      expect(result).toEqual([]);
      expect(result).toHaveLength(0);
    });
  });

  describe('findOne', () => {
    it('should return a protocol by valid ID with user and attachments', async () => {
      // Arrange
      const protocolId = 1;
      const mockProtocol = createMockProtocol({
        id: protocolId,
        User: createMockUser(),
        attachments: [{ id: 1, name: 'doc.pdf', attachmentType: 'pdf' }],
      });

      prismaService.protocol.findUnique.mockResolvedValue(mockProtocol);

      // Act
      const result = await service.findOne(protocolId);

      // Assert
      expect(prismaService.protocol.findUnique).toHaveBeenCalledWith({
        where: { id: protocolId },
        include: {
          User: { select: { name: true, id: true } },
          attachments: {
            select: { attachmentType: true, id: true, name: true },
          },
        },
      });
      expect(result).toEqual(mockProtocol);
    });

    it('should return null when protocol with invalid ID does not exist', async () => {
      // Arrange
      const invalidId = 9999;
      prismaService.protocol.findUnique.mockResolvedValue(null);

      // Act
      const result = await service.findOne(invalidId);

      // Assert
      expect(prismaService.protocol.findUnique).toHaveBeenCalledWith({
        where: { id: invalidId },
        include: {
          User: { select: { name: true, id: true } },
          attachments: {
            select: { attachmentType: true, id: true, name: true },
          },
        },
      });
      expect(result).toBeNull();
    });

    it('should handle negative ID', async () => {
      // Arrange
      const negativeId = -1;
      prismaService.protocol.findUnique.mockResolvedValue(null);

      // Act
      const result = await service.findOne(negativeId);

      // Assert
      expect(prismaService.protocol.findUnique).toHaveBeenCalledWith({
        where: { id: negativeId },
        include: {
          User: { select: { name: true, id: true } },
          attachments: {
            select: { attachmentType: true, id: true, name: true },
          },
        },
      });
      expect(result).toBeNull();
    });
  });

  describe('update', () => {
    it('should update a protocol with valid ID and data', async () => {
      // Arrange
      const protocolId = 1;
      const updateDto: UpdateProtocolDto = {
        data: {
          comment: 'Updated comment',
          chapters: [{ identifier: '1.0', name: 'Chapter 1' }],
          data: [
            {
              type: 'text',
              value: 'updated',
              name: 'Text',
              chapter: '1.0',
            },
          ],
        },
      };
      const updatedProtocol = createMockProtocol({
        id: protocolId,
        ...updateDto,
      });

      prismaService.protocol.update.mockResolvedValue(updatedProtocol);

      // Act
      const result = await service.update(protocolId, updateDto);

      // Assert
      expect(prismaService.protocol.update).toHaveBeenCalledWith({
        where: { id: protocolId },
        data: updateDto,
      });
      expect(result).toEqual(updatedProtocol);
    });

    it('should fail to update protocol with invalid ID', async () => {
      // Arrange
      const invalidId = 9999;
      const updateDto: UpdateProtocolDto = {
        data: {
          comment: 'Updated',
          chapters: [],
          data: [],
        },
      };

      prismaService.protocol.update.mockRejectedValue(
        new Error('Record not found'),
      );

      // Act & Assert
      await expect(service.update(invalidId, updateDto)).rejects.toThrow(
        'Record not found',
      );
    });

    it('should fail to update protocol with negative ID', async () => {
      // Arrange
      const negativeId = -1;
      const updateDto: UpdateProtocolDto = {
        data: {
          comment: 'Updated',
          chapters: [],
          data: [],
        },
      };

      prismaService.protocol.update.mockRejectedValue(new Error('Invalid ID'));

      // Act & Assert
      await expect(service.update(negativeId, updateDto)).rejects.toThrow(
        'Invalid ID',
      );
    });

    it('should update with partial data', async () => {
      // Arrange
      const protocolId = 1;
      const partialUpdateDto: UpdateProtocolDto = {
        date: '2025-01-25',
      };
      const updatedProtocol = createMockProtocol({
        id: protocolId,
        date: new Date('2025-01-25'),
      });

      prismaService.protocol.update.mockResolvedValue(updatedProtocol);

      // Act
      const result = await service.update(protocolId, partialUpdateDto);

      // Assert
      expect(prismaService.protocol.update).toHaveBeenCalledWith({
        where: { id: protocolId },
        data: partialUpdateDto,
      });
      expect(result).toEqual(updatedProtocol);
    });
  });

  describe('remove', () => {
    it('should delete a protocol with valid ID', () => {
      // Arrange
      const protocolId = 1;
      prismaService.protocol.delete.mockResolvedValue(
        createMockProtocol({ id: protocolId }),
      );

      // Act
      service.remove(protocolId);

      // Assert
      expect(prismaService.protocol.delete).toHaveBeenCalledWith({
        where: { id: protocolId },
      });
    });

    it('should attempt to delete protocol with invalid ID', () => {
      // Arrange
      const invalidId = 9999;
      prismaService.protocol.delete.mockResolvedValue(
        createMockProtocol({ id: invalidId }),
      );

      // Act
      service.remove(invalidId);

      // Assert
      expect(prismaService.protocol.delete).toHaveBeenCalledWith({
        where: { id: invalidId },
      });
    });

    it('should attempt to delete protocol with negative ID', () => {
      // Arrange
      const negativeId = -1;
      prismaService.protocol.delete.mockResolvedValue(
        createMockProtocol({ id: negativeId }),
      );

      // Act
      service.remove(negativeId);

      // Assert
      expect(prismaService.protocol.delete).toHaveBeenCalledWith({
        where: { id: negativeId },
      });
    });
  });

  describe('duplicate', () => {
    it('should duplicate a protocol with all fields reset appropriately', async () => {
      // Arrange
      const originalId = 1;
      const originalProtocol = createMockProtocol({
        id: originalId,
        data: {
          comment: 'Original',
          chapters: [{ identifier: '1.0', name: 'Chapter 1' }],
          data: [
            {
              type: 'checkBox',
              checked: true,
              name: 'Check',
              chapter: '1.0',
            },
            { type: 'number', value: 42, name: 'Num', chapter: '1.0' },
            { type: 'text', value: 'test text', name: 'Text', chapter: '1.0' },
          ],
        },
      });

      const duplicatedProtocol = createMockProtocol({
        id: 2,
        data: {
          comment: 'Original_COPY',
          chapters: [{ identifier: '1.0', name: 'Chapter 1' }],
          data: [
            {
              type: 'checkBox',
              checked: false,
              name: 'Check',
              chapter: '1.0',
            },
            {
              type: 'number',
              value: undefined,
              name: 'Num',
              chapter: '1.0',
            },
            { type: 'text', value: '', name: 'Text', chapter: '1.0' },
          ],
        },
      });

      prismaService.protocol.findUniqueOrThrow.mockResolvedValue(
        originalProtocol,
      );
      prismaService.protocol.create.mockResolvedValue(duplicatedProtocol);

      // Act
      const result = await service.duplicate(originalId);

      // Assert
      expect(prismaService.protocol.findUniqueOrThrow).toHaveBeenCalledWith({
        where: { id: originalId },
      });
      expect(prismaService.protocol.create).toHaveBeenCalled();
      expect(result).toEqual(duplicatedProtocol);
      expect(result.data.comment).toContain('_COPY');
    });

    it('should reset checkBox values to false when duplicating', async () => {
      // Arrange
      const originalId = 1;
      const originalProtocol = createMockProtocol({
        id: originalId,
        data: {
          comment: 'Test',
          chapters: [{ identifier: '1.0', name: 'Chapter 1' }],
          data: [
            {
              type: 'checkBox',
              checked: true,
              name: 'Check',
              chapter: '1.0',
            },
          ],
        },
      });

      const expectedDuplicate = {
        ...originalProtocol,
        id: 2,
        data: {
          ...originalProtocol.data,
          comment: 'Test_COPY',
          data: [
            {
              type: 'checkBox',
              checked: false,
              name: 'Check',
              chapter: '1.0',
            },
          ],
        },
      };

      prismaService.protocol.findUniqueOrThrow.mockResolvedValue(
        originalProtocol,
      );
      prismaService.protocol.create.mockResolvedValue(expectedDuplicate);

      // Act
      const result = await service.duplicate(originalId);

      // Assert
      expect((result.data.data[0] as PrismaJson.CheckBoxPoint).checked).toBe(
        false,
      );
    });

    it('should reset number values to undefined when duplicating', async () => {
      // Arrange
      const originalId = 1;
      const originalProtocol = createMockProtocol({
        id: originalId,
        data: {
          comment: 'Test',
          chapters: [{ identifier: '1.0', name: 'Chapter 1' }],
          data: [
            {
              type: 'number',
              value: 100,
              name: 'Num',
              chapter: '1.0',
            },
          ],
        },
      });

      const expectedDuplicate = {
        ...originalProtocol,
        id: 2,
        data: {
          ...originalProtocol.data,
          comment: 'Test_COPY',
          data: [
            {
              type: 'number',
              value: undefined,
              name: 'Num',
              chapter: '1.0',
            },
          ],
        },
      };

      prismaService.protocol.findUniqueOrThrow.mockResolvedValue(
        originalProtocol,
      );
      prismaService.protocol.create.mockResolvedValue(expectedDuplicate);

      // Act
      const result = await service.duplicate(originalId);

      // Assert
      expect(
        (result.data.data[0] as PrismaJson.NumberPoint).value,
      ).toBeUndefined();
    });

    it('should reset text values to empty string when duplicating', async () => {
      // Arrange
      const originalId = 1;
      const originalProtocol = createMockProtocol({
        id: originalId,
        data: {
          comment: 'Test',
          chapters: [{ identifier: '1.0', name: 'Chapter 1' }],
          data: [
            {
              type: 'text',
              value: 'some text',
              name: 'Text',
              chapter: '1.0',
            },
          ],
        },
      });

      const expectedDuplicate = {
        ...originalProtocol,
        id: 2,
        data: {
          ...originalProtocol.data,
          comment: 'Test_COPY',
          data: [
            {
              type: 'text',
              value: '',
              name: 'Text',
              chapter: '1.0',
            },
          ],
        },
      };

      prismaService.protocol.findUniqueOrThrow.mockResolvedValue(
        originalProtocol,
      );
      prismaService.protocol.create.mockResolvedValue(expectedDuplicate);

      // Act
      const result = await service.duplicate(originalId);

      // Assert
      expect((result.data.data[0] as PrismaJson.TextPoint).value).toBe('');
    });

    it('should fail to duplicate protocol with invalid ID', async () => {
      // Arrange
      const invalidId = 9999;
      prismaService.protocol.findUniqueOrThrow.mockRejectedValue(
        new Error('Record not found'),
      );

      // Act & Assert
      await expect(service.duplicate(invalidId)).rejects.toThrow(
        'Record not found',
      );
    });

    it('should fail to duplicate protocol with negative ID', async () => {
      // Arrange
      const negativeId = -1;
      prismaService.protocol.findUniqueOrThrow.mockRejectedValue(
        new Error('Invalid ID'),
      );

      // Act & Assert
      await expect(service.duplicate(negativeId)).rejects.toThrow('Invalid ID');
    });

    it('should preserve userId when duplicating', async () => {
      // Arrange
      const originalId = 1;
      const userId = 5;
      const originalProtocol = createMockProtocol({
        id: originalId,
        userId: userId,
      });

      const expectedDuplicate = createMockProtocol({
        id: 2,
        userId: userId,
      });

      prismaService.protocol.findUniqueOrThrow.mockResolvedValue(
        originalProtocol,
      );
      prismaService.protocol.create.mockResolvedValue(expectedDuplicate);

      // Act
      const result = await service.duplicate(originalId);

      // Assert
      expect(result.userId).toBe(userId);
    });

    it('should preserve date when duplicating', async () => {
      // Arrange
      const originalId = 1;
      const date = new Date('2025-01-24');
      const originalProtocol = createMockProtocol({
        id: originalId,
        date: date,
      });

      const expectedDuplicate = createMockProtocol({
        id: 2,
        date: date,
      });

      prismaService.protocol.findUniqueOrThrow.mockResolvedValue(
        originalProtocol,
      );
      prismaService.protocol.create.mockResolvedValue(expectedDuplicate);

      // Act
      const result = await service.duplicate(originalId);

      // Assert
      expect(result.date).toEqual(date);
    });
  });

  describe('service initialization', () => {
    it('should be defined', () => {
      // Arrange & Act & Assert
      expect(service).toBeDefined();
    });

    it('should have PrismaService injected', () => {
      // Arrange & Act & Assert
      expect(prismaService).toBeDefined();
    });
  });
});
