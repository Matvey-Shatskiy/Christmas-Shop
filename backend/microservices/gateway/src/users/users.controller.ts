import { Controller, Get, Post, Body, Param, Query, Inject, UseGuards, Req } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { JwtAuthGuard } from '../../../../libs/common/jwt/guards/jwt-auth.guard';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';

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