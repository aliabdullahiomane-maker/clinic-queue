import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import { Slot } from './slot.schema';
import { SlotDto } from './slot.dto';

@Injectable()
export class SlotsService {
  constructor(@InjectModel(Slot.name) private slots: Model<Slot>) {}

  async create(dto: SlotDto) {
    try {
      return await this.slots.create({
        startsAt: new Date(dto.startsAt),
        capacity: dto.capacity,
      });
    } catch (e: any) {
      if (e.code === 11000) {
        throw new ConflictException('A slot already exists at that time');
      }
      throw e;
    }
  }

  findAll() {
    return this.slots.find().sort({ startsAt: 1 });
  }

  async update(id: string, dto: SlotDto) {
    await this.mustExist(id);
    try {
      const slot = await this.slots.findOneAndUpdate(
        { _id: id, bookedCount: { $lte: dto.capacity } },
        { startsAt: new Date(dto.startsAt), capacity: dto.capacity },
        { returnDocument: 'after' },
      );
      if (!slot) {
        throw new ConflictException('Capacity is below the number booked');
      }
      return slot;
    } catch (e: any) {
      if (e.code === 11000) {
        throw new ConflictException('A slot already exists at that time');
      }
      throw e;
    }
  }

  async remove(id: string) {
    await this.mustExist(id);
    const slot = await this.slots.findOneAndDelete({ _id: id, bookedCount: 0 });
    if (!slot) throw new ConflictException('This slot has bookings');
  }

  private async mustExist(id: string) {
    if (!isValidObjectId(id) || !(await this.slots.exists({ _id: id }))) {
      throw new NotFoundException('Slot not found');
    }
  }
}