import {
  BadRequestException, ConflictException, Injectable, NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model, Types } from 'mongoose';
import { Slot } from '../slots/slot.schema';
import { Booking } from './booking.schema';

@Injectable()
export class BookingsService {
  constructor(
    @InjectModel(Booking.name) private bookings: Model<Booking>,
    @InjectModel(Slot.name) private slots: Model<Slot>,
  ) {}

  async book(userId: string, slotId: string) {
    this.checkId(slotId);
    const slot = await this.slots.findOneAndUpdate(
      {
        _id: slotId,
        startsAt: { $gt: new Date() },
        $expr: { $lt: ['$bookedCount', '$capacity'] },
      },
      { $inc: { bookedCount: 1 } },
    );
    if (!slot) throw new ConflictException('Slot is not available');

    try {
      return await this.bookings.create({
        patient: new Types.ObjectId(userId),
        slot: slot._id,
      });
    } catch (e: any) {
      await this.slots.updateOne({ _id: slot._id }, { $inc: { bookedCount: -1 } });
      if (e.code === 11000) {
        throw new ConflictException('You already booked this slot');
      }
      throw e;
    }
  }

  findMine(userId: string) {
    return this.bookings.find({ patient: new Types.ObjectId(userId) }).populate('slot');
  }

  async queue(date: string) {
    const start = new Date(`${date}T00:00:00+03:00`); // Kenya time
    if (isNaN(start.getTime())) throw new BadRequestException('Use date=YYYY-MM-DD');
    const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
    const slots = await this.slots
      .find({ startsAt: { $gte: start, $lt: end } })
      .select('_id');
    return this.bookings
      .find({ slot: { $in: slots.map((s) => s._id) }, status: { $ne: 'cancelled' } })
      .populate('slot', 'startsAt')
      .populate('patient', 'email') // never send the password hash
      .sort({ createdAt: 1 });
  }

  async cancel(userId: string, id: string) {
    this.checkId(id);
    const booking = await this.bookings.findOneAndUpdate(
      { _id: id, patient: new Types.ObjectId(userId), status: 'booked' },
      { status: 'cancelled' },
      { returnDocument: 'after' },
    );
    if (!booking) throw new NotFoundException('Booking not found');
    await this.slots.updateOne({ _id: booking.slot }, { $inc: { bookedCount: -1 } });
    return booking;
  }

  arrive(id: string) {
    return this.move(id, 'booked', { status: 'arrived', arrivedAt: new Date() });
  }

  seen(id: string) {
    return this.move(id, 'arrived', { status: 'seen', seenAt: new Date() });
  }

  private async move(id: string, from: string, changes: Partial<Booking>) {
    this.checkId(id);
    const booking = await this.bookings.findOneAndUpdate(
      { _id: id, status: from },
      changes,
      { returnDocument: 'after' },
    );
    if (!booking) throw new ConflictException(`Booking is not ${from}`);
    return booking;
  }

  private checkId(id: string) {
    if (!isValidObjectId(id)) throw new NotFoundException('Not found');
  }
}