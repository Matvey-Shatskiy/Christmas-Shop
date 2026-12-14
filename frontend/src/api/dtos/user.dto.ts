export interface IUser {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string | null;
  jwtToken?: string | null;
  status: string;
}

export interface RegisterUserDto {
  name: string;
  email: string;
  password: string;
  status: string;
}

export interface LoginUserDto {
  email: string;
  password: string;
}