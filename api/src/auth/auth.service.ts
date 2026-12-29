import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User } from './user.schema';
import { AuthDto } from './auth.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private users: Model<User>,
    private jwt: JwtService,
  ) {}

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

  async login({ email, password }: AuthDto) {
    const user = await this.users.findOne({ email: email.toLowerCase() });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new UnauthorizedException('Wrong email or password');
    }
    return { token: await this.jwt.signAsync({ sub: user.id, role: user.role }) };
  }
}