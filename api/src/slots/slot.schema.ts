import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ timestamps: true })
export class Slot {
  @Prop({ required: true, unique: true })
  startsAt!: Date;

  @Prop({ required: true, min: 1, max: 20 })
  capacity!: number;

  @Prop({ default: 0, min: 0 })
  bookedCount!: number;
}

export const SlotSchema = SchemaFactory.createForClass(Slot);