import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { UsersService } from './user/users.service';

@Controller()
export class UserController {
  constructor(private readonly usersService: UsersService) {}

  @MessagePattern('user.get_by_id')
  async handleGetById(@Payload() data: { id: string }) {
    return this.usersService.findById(data.id);
  }

  @MessagePattern('user.register')
  async handleRegister(@Payload() data: { name: string; email: string; password: string; status: string }) {
    return this.usersService.registerUser(data.name, data.email, data.password, data.status);
  }

  @MessagePattern('user.login')
  async handleLogin(@Payload() data: { email: string; password: string }) {
    return this.usersService.loginUser(data.email, data.password);
  }

  @MessagePattern('user.logout')
  async handleLogout(@Payload() data: { userId: string }) {
    await this.usersService.logoutUser(data.userId);
    return { message: `User with ID ${data.userId} logged out successfully.` };
  }

  @MessagePattern('user.update_profile')
  async handleUpdateProfile(
    @Payload() data: { id: string; name: string; email: string; avatarUrl?: string },
  ) {
    return this.usersService.updateProfile(
      data.id,
      data.name,
      data.email,
      data.avatarUrl,
    );
  }
}