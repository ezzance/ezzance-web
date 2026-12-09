import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class RegisterCustomerDto {
  @ApiProperty({ example: 'aarav.mehta@example.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'Customer@2026', minLength: 8 })
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password!: string;

  @ApiProperty({ example: 'Aarav' })
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  firstName!: string;

  @ApiProperty({ example: 'Mehta' })
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  lastName!: string;

  @ApiPropertyOptional({ example: '+91 98765 43210' })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  phone?: string;

  @ApiPropertyOptional({ example: 'IN' })
  @IsOptional()
  @IsString()
  @MaxLength(4)
  preferredCountryCode?: string;
}

export class LoginDto {
  @ApiProperty({ example: 'director@ezzance.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'EzzanceAdmin@2026' })
  @IsString()
  @MinLength(6)
  @MaxLength(72)
  password!: string;
}
