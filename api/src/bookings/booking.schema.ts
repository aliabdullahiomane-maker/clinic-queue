import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

@Schema({ timestamps: true })
export class Booking {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  patient!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Slot', required: true })
  slot!: Types.ObjectId;

  @Prop({
    type: String,
    enum: ['booked', 'arrived', 'seen', 'cancelled'],
    default: 'booked',
  })
  status!: string;

  @Prop()
  arrivedAt?: Date;

  @Prop()
  seenAt?: Date;
}

export const BookingSchema = SchemaFactory.createForClass(Booking);

// A patient can hold only one active booking per slot
BookingSchema.index(
  { patient: 1, slot: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ['booked', 'arrived', 'seen'] },
    },
  },
);