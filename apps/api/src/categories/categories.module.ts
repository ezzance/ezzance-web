import {
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { IsArray, IsBoolean, IsInt, IsOptional, IsString, MaxLength } from 'class-validator';
import { AuthModule } from '../auth/auth.module.js';
import { Public, RequirePermissions } from '../common/decorators/auth.decorators.js';
import { ResponseMessage } from '../common/decorators/response-message.decorator.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { PrismaService } from '../prisma/prisma.service.js';

export class CreateCategoryDto {
  @ApiProperty({ example: 'fresh-citrus' })
  @IsString()
  @MaxLength(80)
  slug!: string;

  @ApiProperty({ example: 'Fresh & Citrus' })
  @IsString()
  @MaxLength(120)
  name!: string;

  @ApiProperty({ example: 'Fresh' })
  @IsString()
  @MaxLength(60)
  shortName!: string;

  @ApiPropertyOptional({ example: 'Crisp bergamot, marine breeze & alpine streams' })
  @IsOptional()
  @IsString()
  tagline?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  notesPreview?: string[];

  @ApiPropertyOptional({ example: 'https://res.cloudinary.com/...' })
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsInt()
  sortOrder?: number;
}

export class UpdateCategoryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  shortName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  tagline?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  notesPreview?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  sortOrder?: number;
}

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    const categories = await this.prisma.category.findMany({
      where: { isActive: true, deletedAt: null },
      include: {
        _count: {
          select: { products: { where: { isActive: true, deletedAt: null } } },
        },
      },
      orderBy: { sortOrder: 'asc' },
    });

    return categories.map((c) => ({
      ...c,
      productCount: c._count.products,
    }));
  }

  async findBySlug(slug: string) {
    const category = await this.prisma.category.findFirst({
      where: { slug, deletedAt: null },
      include: {
        products: {
          where: { isActive: true, deletedAt: null },
          include: {
            variants: {
              where: { isActive: true, deletedAt: null },
              include: {
                countryPrices: { include: { country: true } },
                inventory: true,
              },
              orderBy: { sortOrder: 'asc' },
            },
          },
        },
      },
    });
    if (!category) {
      throw new NotFoundException(`Fragrance family '${slug}' not found.`);
    }
    return category;
  }

  async create(dto: CreateCategoryDto) {
    const existing = await this.prisma.category.findUnique({
      where: { slug: dto.slug },
    });
    if (existing) {
      throw new ConflictException(`Category slug '${dto.slug}' already exists.`);
    }
    return this.prisma.category.create({
      data: {
        slug: dto.slug.toLowerCase().trim(),
        name: dto.name.trim(),
        shortName: dto.shortName.trim(),
        tagline: dto.tagline,
        description: dto.description,
        notesPreview: dto.notesPreview ?? [],
        imageUrl: dto.imageUrl,
        isActive: dto.isActive ?? true,
        sortOrder: dto.sortOrder ?? 0,
      },
    });
  }

  async update(id: string, dto: UpdateCategoryDto) {
    const existing = await this.prisma.category.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Category not found.');
    return this.prisma.category.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string) {
    const existing = await this.prisma.category.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Category not found.');
    return this.prisma.category.update({
      where: { id },
      data: { isActive: false, deletedAt: new Date() },
    });
  }
}

@ApiTags('Categories (Fragrance Families)')
@UseGuards(JwtAuthGuard)
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categories: CategoriesService) {}

  @Public()
  @Get()
  @ResponseMessage('Categories retrieved successfully')
  @ApiOperation({ summary: 'List all active fragrance families with product counts' })
  findAll() {
    return this.categories.findAll();
  }

  @Public()
  @Get(':slug')
  @ResponseMessage('Category retrieved successfully')
  @ApiOperation({ summary: 'Get fragrance family details and products by slug' })
  findOne(@Param('slug') slug: string) {
    return this.categories.findBySlug(slug);
  }

  @Post()
  @RequirePermissions('categories.manage')
  @ResponseMessage('Category created successfully')
  @ApiOperation({ summary: 'Create a new fragrance family (Admin)' })
  create(@Body() dto: CreateCategoryDto) {
    return this.categories.create(dto);
  }

  @Patch(':id')
  @RequirePermissions('categories.manage')
  @ResponseMessage('Category updated successfully')
  @ApiOperation({ summary: 'Update a fragrance family (Admin)' })
  update(@Param('id') id: string, @Body() dto: UpdateCategoryDto) {
    return this.categories.update(id, dto);
  }

  @Delete(':id')
  @RequirePermissions('categories.manage')
  @ResponseMessage('Category archived successfully')
  @ApiOperation({ summary: 'Soft-delete a fragrance family (Admin)' })
  remove(@Param('id') id: string) {
    return this.categories.remove(id);
  }
}

@Module({
  imports: [AuthModule],
  controllers: [CategoriesController],
  providers: [CategoriesService],
  exports: [CategoriesService],
})
export class CategoriesModule {}
