import {
  BadRequestException,
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  Inject,
  UseGuards,
  Req,
  UploadedFile,
  UseInterceptors,
  UnauthorizedException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { randomUUID } from 'crypto';
import { mkdirSync } from 'fs';
import { join } from 'path';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { JwtAuthGuard } from '../../../../libs/common/jwt/guards/jwt-auth.guard';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';

const imageExtensions: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/heif': '.heif',
};

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(
    @Inject('USER_SERVICE') private readonly userClient: ClientProxy,
  ) { }

  @UseGuards(JwtAuthGuard)
  @Get('verify')
  verifyToken(@Req() request: { user: { sub?: string; id?: string } }) {
    return { valid: true, user: request.user };
  }

  @Get()
  @ApiOperation({ summary: 'Get users filtered by email or name' })
  @ApiQuery({ name: 'email', required: false })
  @ApiQuery({ name: 'name', required: false })
  async getAllUsersWithFilter(@Query() query: { email?: string; name?: string }) {
    return await firstValueFrom(
      this.userClient.send('user.get_all_users_with_filter', query),
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a user by ID' })
  @ApiParam({ name: 'id', required: true, type: String, example: '00000000-0000-0000-0000-000000000001' })
  async getById(@Param('id') id: string) {
    return await firstValueFrom(
      this.userClient.send('user.get_by_id', { id }),
    );
  }

  @UseGuards(JwtAuthGuard)
  @Put('profile')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update the signed-in user profile' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['name', 'email'],
      properties: {
        name: { type: 'string', example: 'Alice Winter' },
        email: { type: 'string', format: 'email', example: 'alice@example.com' },
        avatar: { type: 'string', format: 'binary' },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('avatar', {
      storage: diskStorage({
        destination: (_req, _file, callback) => {
          const directory = join(process.cwd(), 'uploads', 'profile');
          mkdirSync(directory, { recursive: true });
          callback(null, directory);
        },
        filename: (_req, file, callback) => {
          callback(null, `${randomUUID()}${imageExtensions[file.mimetype]}`);
        },
      }),
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (_req, file, callback) => {
        if (!imageExtensions[file.mimetype]) {
          return callback(
            new BadRequestException('Only JPEG, PNG, WebP and HEIF images are allowed'),
            false,
          );
        }

        callback(null, true);
      },
    }),
  )
  async updateProfile(
    @Req() request: { user?: { id?: string; sub?: string } },
    @Body() updateProfileDto?: { name?: string; email?: string },
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const userId = request.user?.id || request.user?.sub;
    if (!userId) {
      throw new UnauthorizedException('Authenticated user ID is missing');
    }

    const name = updateProfileDto?.name?.trim();
    const email = updateProfileDto?.email?.trim();
    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new BadRequestException('Name and a valid email are required');
    }

    const publicApiUrl = (
      process.env.PUBLIC_API_URL || 'http://localhost:3000'
    ).replace(/\/$/, '');
    const avatarUrl = file
      ? `${publicApiUrl}/uploads/profile/${file.filename}`
      : undefined;

    return firstValueFrom(
      this.userClient.send('user.update_profile', {
        id: userId,
        name,
        email,
        avatarUrl,
      }),
    );
  }

  @Post('register')
  @ApiOperation({ summary: 'Register a user' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['name', 'email', 'password'],
      properties: {
        name: { type: 'string', example: 'Alice Winter' },
        email: { type: 'string', example: 'alice@example.com' },
        password: { type: 'string', example: 'password123' },
      },
    },
  })
  async register(@Body() createUserDto: { name: string; email: string; password: string }) {
    return await firstValueFrom(
      this.userClient.send('user.register', createUserDto),
    );
  }

  @Post('login')
  @ApiOperation({ summary: 'Login and receive a JWT token' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['email', 'password'],
      properties: {
        email: { type: 'string', example: 'alice@example.com' },
        password: { type: 'string', example: 'password123' },
      },
    },
  })
  async login(@Body() loginDto: { email: string; password: string }) {
    console.log(`Logging in user with email: ${loginDto.email}`);
    return await firstValueFrom(
      this.userClient.send('user.login', loginDto),
    );
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Logout a user' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['userId'],
      properties: {
        userId: { type: 'string', format: 'uuid', example: '00000000-0000-0000-0000-000000000001' },
      },
    },
  })
  async logout(@Body() logoutDto: { userId: string }) {
    return await firstValueFrom(
      this.userClient.send('user.logout', logoutDto),
    );
  }
}