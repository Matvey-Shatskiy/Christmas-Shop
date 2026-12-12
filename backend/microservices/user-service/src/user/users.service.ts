import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './users.entity';
import { PasswordUtils } from '../../../../libs/common/hash/password.utils';
import { Injectable } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
  ) { }

  async findById(id: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { id } });
  }

  async registerUser(name: string, email: string, password: string, status: string): Promise<User> {
    console.log(`Registering user with name: ${name}, email: ${email}`);
    const password_hash = await PasswordUtils.hashPassword(password);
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
    const user = this.userRepository.create({ name, email, password_hash, status });
    return this.userRepository.save(user);
  }

  async loginUser(email: string, password: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) {
      throw new RpcException({
        statusCode: 401,
        message: 'Invalid email or password',
      });
    }

    const isPasswordValid = await PasswordUtils.comparePasswords(password, user.password_hash);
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
    user.jwt_token = jwtToken;
    await this.userRepository.save(user);

    return user;
  }

  async logoutUser(userId: string): Promise<void> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (user) {
      user.jwt_token = null;
      await this.userRepository.save(user);
    }
  }
}