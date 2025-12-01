import * as React from 'react';
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
  isToday,
} from 'date-fns';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Booking, Room } from '@/lib/types';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface BookingCalendarProps {
  currentDate: Date;
  setCurrentDate: (date: Date) => void;
  bookings: Booking[];
  rooms: Room[];
  onSelectBooking: (booking: Booking) => void;
  onAddBooking: (date: Date) => void;
}

const BookingCalendar: React.FC<BookingCalendarProps> = ({
  currentDate,
  setCurrentDate,
  bookings,
  rooms,
  onSelectBooking,
  onAddBooking,
}) => {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);
  const days = eachDayOfInterval({ start: startDate, end: endDate });

  const renderHeader = () => (
    <div className="flex items-center justify-between pb-4">
      <Button variant="outline" size="icon" onClick={() => setCurrentDate(subMonths(currentDate, 1))}>
        <ChevronLeft className="h-4 w-4" />
      </Button>
      <h3 className="font-headline text-xl font-semibold">
        {format(currentDate, 'MMMM yyyy')}
      </h3>
      <Button variant="outline" size="icon" onClick={() => setCurrentDate(addMonths(currentDate, 1))}>
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );

  const renderDaysOfWeek = () => (
    <div className="grid grid-cols-7 text-center text-sm font-medium text-muted-foreground">
      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
        <div key={day} className="py-2">
          {day}
        </div>
      ))}
    </div>
  );

  const renderCells = () => (
    <div className="grid grid-cols-7">
      {days.map((day) => {
        const bookingsForDay = bookings
          .filter((booking) => isSameDay(new Date(booking.date), day))
          .sort((a, b) => a.startTime.localeCompare(b.startTime));
        
        return (
          <div
            key={day.toString()}
            className={cn(
              'group relative h-36 border-t border-r p-2 transition-colors duration-200 ease-in-out',
              !isSameMonth(day, monthStart) ? 'bg-background/30' : 'bg-background hover:bg-accent/30',
            )}
          >
            <div className="flex justify-between items-center">
              <time
                dateTime={format(day, 'yyyy-MM-dd')}
                className={cn(
                  'flex h-6 w-6 items-center justify-center rounded-full text-sm',
                  isToday(day) && 'bg-primary text-primary-foreground',
                  !isSameMonth(day, monthStart) && 'text-muted-foreground'
                )}
              >
                {format(day, 'd')}
              </time>
              {isSameMonth(day, monthStart) && (
                <Button 
                  size="icon" 
                  variant="ghost" 
                  className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => onAddBooking(day)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              )}
            </div>
            <div className="mt-1 space-y-1 overflow-y-auto max-h-[calc(100%-2.5rem)]">
              {bookingsForDay.map((booking) => {
                const room = rooms.find((r) => r.id === booking.roomId);
                const roomColorStyle = room
                  ? ({ '--room-color': `var(--${room.color})` } as React.CSSProperties)
                  : {};

                return (
                  <div
                    key={booking.id}
                    onClick={() => onSelectBooking(booking)}
                    className={cn(
                      'w-full cursor-pointer truncate rounded-sm p-1 text-xs',
                      'border-l-4 bg-secondary text-secondary-foreground',
                      room ? `border-[var(--room-color)]` : 'border-primary'
                    )}
                    style={roomColorStyle}
                  >
                    <p className="font-semibold truncate">{booking.description}</p>
                    <p className="text-xs text-muted-foreground">{booking.startTime} - {booking.endTime}</p>
                    {room && <p className="text-xs text-muted-foreground truncate">{room.name}</p>}
                     <p className="text-xs text-muted-foreground truncate font-medium">{booking.bookedBy}</p>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="overflow-hidden rounded-lg border">
      {renderHeader()}
      {renderDaysOfWeek()}
      {renderCells()}
    </div>
  );
};

export default BookingCalendar;
