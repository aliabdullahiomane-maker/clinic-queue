import { IsDateString, IsInt, Max, Min } from 'class-validator';

export class SlotDto {
  @IsDateString()
  startsAt!: string;

  @IsInt()
  @Min(1)
  @Max(20)
  capacity!: number;
}