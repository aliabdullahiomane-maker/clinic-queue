import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';
import { User, UserSchema } from './auth/user.schema';
import { Booking, BookingSchema } from './bookings/booking.schema';
import { BookingsController } from './bookings/bookings.controller';
import { BookingsService } from './bookings/bookings.service';
import { Slot, SlotSchema } from './slots/slot.schema';
import { SlotsController } from './slots/slots.controller';
import { SlotsService } from './slots/slots.service';

@Module({
  imports: [
    ConfigModule.forRoot(),
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: process.env.JWT_SECRET,
        signOptions: { expiresIn: '1h' },
      }),
    }),
    MongooseModule.forRootAsync({
      useFactory: () => ({ uri: process.env.MONGODB_URI }),
    }),
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Slot.name, schema: SlotSchema },
      { name: Booking.name, schema: BookingSchema },
    ]),
  ],
  controllers: [AppController, AuthController, SlotsController, BookingsController],
  providers: [AppService, AuthService, SlotsService, BookingsService],
})
export class AppModule {}