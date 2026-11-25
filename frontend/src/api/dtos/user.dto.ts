export interface IUser {
  id: string;
  name: string;
  email: string;
  jwt_token?: string | null;
}

export interface RegisterUserDto {
  name: string;
  email: string;
  password: string;
}

export interface LoginUserDto {
  email: string;
  password: string;
}