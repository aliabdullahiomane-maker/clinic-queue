import {
  Body, Controller, Delete, Get, HttpCode,
  Param, Post, Put, UseGuards,
} from '@nestjs/common';
import { JwtGuard } from '../auth/jwt.guard';
import { StaffGuard } from '../auth/staff.guard';
import { SlotDto } from './slot.dto';
import { SlotsService } from './slots.service';

@Controller('slots')
@UseGuards(JwtGuard)
export class SlotsController {
  constructor(private slots: SlotsService) {}

  @Get()
  findAll() {
    return this.slots.findAll();
  }

  @Post()
  @UseGuards(StaffGuard)
  create(@Body() dto: SlotDto) {
    return this.slots.create(dto);
  }

  @Put(':id')
  @UseGuards(StaffGuard)
  update(@Param('id') id: string, @Body() dto: SlotDto) {
    return this.slots.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @UseGuards(StaffGuard)
  remove(@Param('id') id: string) {
    return this.slots.remove(id);
  }
}