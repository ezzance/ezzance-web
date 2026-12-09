import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { RequirePermissions } from '../common/decorators/auth.decorators.js';
import { ResponseMessage } from '../common/decorators/response-message.decorator.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { CreateAdminUserDto, UsersService } from './users.service.js';

@ApiTags('Users & Roles')
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  @RequirePermissions('settings.manage')
  @ResponseMessage('Users retrieved successfully')
  @ApiOperation({ summary: 'List all users and their assigned roles' })
  findAll() {
    return this.users.findAllUsers();
  }

  @Get('roles')
  @RequirePermissions('settings.manage')
  @ResponseMessage('Roles retrieved successfully')
  @ApiOperation({ summary: 'List all roles and permissions' })
  findAllRoles() {
    return this.users.findAllRoles();
  }

  @Post()
  @RequirePermissions('settings.manage')
  @ResponseMessage('Admin user created successfully')
  @ApiOperation({ summary: 'Create a new admin user with an assigned role' })
  create(@Body() dto: CreateAdminUserDto) {
    return this.users.createAdminUser(dto);
  }
}
