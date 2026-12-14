import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './users.entity';
import { PasswordUtils } from '../../../../libs/common/hash/password.utils';
import { Injectable } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { JwtService } from '@nestjs/jwt';
import { UserDto } from '../dto/user.dto';
import { RegisterUserDto } from '../dto/register-user.dto';
import { LoginUserDto } from '../dto/login-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}

  async findById(id: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        avatarUrl: true,
        status: true,
      },
    });
  }

  async registerUser(data: RegisterUserDto): Promise<User> {
    const { name, email, password, status } = data;
    const passwordHash = await PasswordUtils.hashPassword(password);
    try {
      const existingUser = await this.userRepository.findOne({ where: { email } });
      if (existingUser) {
        throw new RpcException({
          statusCode: 409,
          message: 'User with this email already exists',
        });
      }
    } catch (error) {
      console.error('Error occurred while registering user:', error);
      throw error;
    }
    const user = this.userRepository.create({ name, email, passwordHash: passwordHash, status });
    return this.userRepository.save(user);
  }

  async loginUser(data: LoginUserDto): Promise<User> {
    const { email, password } = data;
    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) {
      throw new RpcException({
        statusCode: 401,
        message: 'Invalid email or password',
      });
    }

    const isPasswordValid = await PasswordUtils.comparePasswords(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new RpcException({
        statusCode: 401,
        message: 'Invalid email or password',
      });
    }

    const jwtToken = await this.jwtService.signAsync({
      id: user.id,
      email: user.email,
      name: user.name,
    });
    user.jwtToken = jwtToken;
    await this.userRepository.save(user);

    return user;
  }

  async logoutUser(userId: string): Promise<void> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (user) {
      user.jwtToken = null;
      await this.userRepository.save(user);
    }
  }

  async updateProfile(data: UpdateUserDto): Promise<UserDto> {
    const { id, name, email, avatarUrl } = data;
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new RpcException({
        statusCode: 404,
        message: 'User not found',
      });
    }

    const existingUser = await this.userRepository.findOne({ where: { email } });
    if (existingUser && existingUser.id !== id) {
      throw new RpcException({
        statusCode: 409,
        message: 'User with this email already exists',
      });
    }

    user.name = name;
    user.email = email;
    if (avatarUrl) {
      user.avatarUrl = avatarUrl;
    }

    const updatedUser = await this.userRepository.save(user);
    return {
      id: updatedUser.id,
      name: updatedUser.name,
      email: updatedUser.email,
      avatarUrl: updatedUser.avatarUrl,
      status: updatedUser.status,
    };
  }
}
