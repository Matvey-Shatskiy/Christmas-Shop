import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { UsersService } from './user/users.service';
import { RegisterUserDto } from './dto/register-user.dto';
import { LoginUserDto } from './dto/login-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Controller()
export class UserController {
  constructor(private readonly usersService: UsersService) {}

  @MessagePattern('user.get_by_id')
  async handleGetById(@Payload() data: { id: string }) {
    return this.usersService.findById(data.id);
  }

  @MessagePattern('user.register')
  async handleRegister(@Payload() data: RegisterUserDto) {
    return this.usersService.registerUser(data);
  }

  @MessagePattern('user.login')
  async handleLogin(@Payload() data: LoginUserDto) {
    return this.usersService.loginUser(data);
  }

  @MessagePattern('user.logout')
  async handleLogout(@Payload() data: { userId: string }) {
    await this.usersService.logoutUser(data.userId);
    return { message: `User with ID ${data.userId} logged out successfully.` };
  }

  @MessagePattern('user.update_profile')
  async handleUpdateProfile(
    @Payload() data: UpdateUserDto,
  ) {
    return this.usersService.updateProfile(data);
  }
}