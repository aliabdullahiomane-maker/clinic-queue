import {
  Controller, ForbiddenException, Get, Param,
  Patch, Post, Query, Req, UseGuards,
} from '@nestjs/common';
import { JwtGuard } from '../auth/jwt.guard';
import { StaffGuard } from '../auth/staff.guard';
import { BookingsService } from './bookings.service';

@Controller('bookings')
@UseGuards(JwtGuard)
export class BookingsController {
  constructor(private bookings: BookingsService) {}

  @Post('slot/:slotId')
  book(@Req() req: any, @Param('slotId') slotId: string) {
    if (req.user.role !== 'patient') {
      throw new ForbiddenException('Patients only');
    }
    return this.bookings.book(req.user.sub, slotId);
  }

  @Get('mine')
  mine(@Req() req: any) {
    return this.bookings.findMine(req.user.sub);
  }

  @Get('queue')
  @UseGuards(StaffGuard)
  queue(@Query('date') date: string) {
    return this.bookings.queue(date);
  }

  @Patch(':id/cancel')
  cancel(@Req() req: any, @Param('id') id: string) {
    return this.bookings.cancel(req.user.sub, id);
  }

  @Patch(':id/arrive')
  @UseGuards(StaffGuard)
  arrive(@Param('id') id: string) {
    return this.bookings.arrive(id);
  }

  @Patch(':id/seen')
  @UseGuards(StaffGuard)
  seen(@Param('id') id: string) {
    return this.bookings.seen(id);
  }
}