import {
  BadRequestException, ConflictException, Injectable, NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import { Slot } from './slot.schema';
import { SlotDto } from './slot.dto';
import { SlotQueryDto } from './slot-query.dto';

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

  async findAll({ page = 1, limit = 5, date }: SlotQueryDto) {
    const filter: Record<string, any> = {};
    if (date) {
      const start = new Date(`${date}T00:00:00+03:00`); // Kenya time
      if (isNaN(start.getTime())) throw new BadRequestException('Invalid date');
      const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
      filter.startsAt = { $gte: start, $lt: end };
    }
    const [items, total] = await Promise.all([
      this.slots.find(filter).sort({ startsAt: 1 }).skip((page - 1) * limit).limit(limit),
      this.slots.countDocuments(filter),
    ]);
    return { items, total, page, pages: Math.max(1, Math.ceil(total / limit)) };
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