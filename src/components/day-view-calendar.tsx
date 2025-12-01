import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  format,
  addDays,
  isToday,
  isSameDay,
  startOfToday,
} from 'date-fns';
import { Plus, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Booking, Room } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from './ui/separator';

interface DayViewCalendarProps {
  bookings: Booking[];
  rooms: Room[];
  onSelectBooking: (booking: Booking) => void;
  onAddBooking: (date: Date) => void;
}

const DayViewCalendar: React.FC<DayViewCalendarProps> = ({
  bookings,
  rooms,
  onSelectBooking,
  onAddBooking,
}) => {
  const [days, setDays] = useState<Date[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const observer = useRef<IntersectionObserver | null>(null);

  const loadMoreDays = useCallback(() => {
    setIsLoading(true);
    setTimeout(() => {
      setDays((prevDays) => {
        const lastDay = prevDays[prevDays.length - 1] || addDays(startOfToday(), -1);
        const newDays = Array.from({ length: 14 }, (_, i) => addDays(lastDay, i + 1));
        return [...prevDays, ...newDays];
      });
      setIsLoading(false);
    }, 500);
  }, []);

  useEffect(() => {
    setDays([]); // Clear days on filter change
  }, [bookings]);


  useEffect(() => {
    if (days.length === 0) {
      loadMoreDays();
    }
  }, [days.length, loadMoreDays]);

  const lastDayElementRef = useCallback(
    (node: HTMLDivElement) => {
      if (isLoading) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          loadMoreDays();
        }
      });
      if (node) observer.current.observe(node);
    },
    [isLoading, loadMoreDays]
  );

  const getRoom = (roomId: string) => rooms.find((r) => r.id === roomId);

  return (
    <div className="h-[70vh] overflow-y-auto space-y-6 pr-2">
      {days.map((day, index) => {
        const bookingsForDay = bookings
          .filter((booking) => isSameDay(new Date(booking.date), day))
          .sort((a, b) => a.startTime.localeCompare(b.startTime));

        return (
          <div
            key={day.toString()}
            ref={index === days.length - 1 ? lastDayElementRef : null}
            className="flex gap-4"
          >
            <div className="flex flex-col items-center w-20">
              <p
                className={cn(
                  'text-sm text-muted-foreground',
                  isToday(day) && 'font-bold text-primary'
                )}
              >
                {format(day, 'EEE')}
              </p>
              <p
                className={cn(
                  'text-2xl font-bold',
                  isToday(day) && 'text-primary'
                )}
              >
                {format(day, 'd')}
              </p>
              <p className="text-sm text-muted-foreground">{format(day, 'MMM')}</p>
            </div>
            <div className="flex-1 space-y-3">
              {bookingsForDay.length > 0 ? (
                bookingsForDay.map((booking) => {
                  const room = getRoom(booking.roomId);
                  const roomColorStyle = room ? ({ '--room-color': `var(--${room.color})` } as React.CSSProperties) : {};
                  return (
                    <Card
                      key={booking.id}
                      onClick={() => onSelectBooking(booking)}
                      className="cursor-pointer hover:shadow-md transition-shadow"
                      style={roomColorStyle}
                    >
                      <CardContent className="p-3 flex gap-3 items-center">
                        <div
                          className={cn(
                            'w-2 h-full self-stretch rounded-full',
                            room ? 'bg-[var(--room-color)]' : 'bg-primary'
                          )}
                        />
                        <div className="flex-1 grid gap-1">
                          <p className="font-semibold">{booking.description}</p>
                          <p className="text-sm text-muted-foreground">
                            {booking.startTime} - {booking.endTime}
                          </p>
                          {room && (
                            <p className="text-sm text-muted-foreground">
                              {room.name}
                            </p>
                          )}
                           <div className="flex items-center text-sm text-muted-foreground pt-1">
                              <User className="h-4 w-4 mr-1.5" />
                              <span>{booking.bookedBy}</span>
                           </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              ) : (
                <div className="flex items-center justify-center h-24 border-2 border-dashed rounded-lg">
                  <p className="text-muted-foreground">No bookings</p>
                </div>
              )}
              <Button
                variant="ghost"
                className="w-full mt-2"
                onClick={() => onAddBooking(day)}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add booking
              </Button>
            </div>
          </div>
        );
      })}
      {isLoading && (
         <div className="flex justify-center items-center p-4">
            <p className="text-muted-foreground">Loading more days...</p>
         </div>
      )}
    </div>
  );
};

export default DayViewCalendar;
