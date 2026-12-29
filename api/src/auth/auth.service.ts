import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User } from './user.schema';
import { AuthDto } from './auth.dto';

@Injectable()
export class AuthService {
  constructor(@InjectModel(User.name) private users: Model<User>) {}

  async register({ email, password }: AuthDto) {
    const passwordHash = await bcrypt.hash(password, 10);
    try {
      const user = await this.users.create({ email, passwordHash });
      return { id: user.id, email: user.email };
    } catch (e: any) {
      if (e.code === 11000) {
        throw new ConflictException('Email already registered');
      }
      throw e;
    }
  }
}