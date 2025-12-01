import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format, parse } from 'date-fns';
import { CalendarIcon, Trash2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Booking, Room } from '@/lib/types';
import { cn } from '@/lib/utils';
import { timeSlots } from '@/lib/data';

interface BookingFormProps {
  booking: Booking | null;
  rooms: Room[];
  defaultDate?: Date;
  currentUserEmail?: string;
  currentUserId?: string;
  currentUserRole?: string;
  onSave: (data: Omit<Booking, 'id' | 'bookedBy' | 'userId'> & { id?: string }) => void;
  onDelete: (bookingId: string) => void;
  onCancel: () => void;
}

const bookingSchema = z
  .object({
    roomId: z.string().min(1, 'Please select a room'),
    date: z.date({ required_error: 'Please select a date' }),
    startTime: z.string().min(1, 'Please select a start time'),
    endTime: z.string().min(1, 'Please select an end time'),
    description: z
      .string()
      .min(3, 'Description must be at least 3 characters')
      .max(100, 'Description is too long'),
  })
  .refine((data) => data.startTime < data.endTime, {
    message: 'End time must be after start time',
    path: ['endTime'],
  })
  .refine((data) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return data.date >= today;
  }, {
    message: 'Cannot book dates in the past',
    path: ['date'],
  });

type BookingFormValues = z.infer<typeof bookingSchema>;

const BookingForm: React.FC<BookingFormProps> = ({
  booking,
  rooms,
  onSave,
  onDelete,
  onCancel,
  defaultDate,
  currentUserEmail,
  currentUserId,
  currentUserRole,
}) => {
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  // Check if user can edit/delete this booking
  // Users can edit their own bookings, admins can edit any booking
  const isOwner = booking?.userId === currentUserId;
  const isAdmin = currentUserRole === 'admin';

  const canEdit = !booking || isAdmin || isOwner;
  const canDelete = booking && (isAdmin || isOwner);

  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      roomId: booking?.roomId || '',
      date: booking ? parse(booking.date, 'yyyy-MM-dd', new Date()) : defaultDate || new Date(),
      startTime: booking?.startTime || '',
      endTime: booking?.endTime || '',
      description: booking?.description || '',
    },
  });

  const onSubmit = async (values: BookingFormValues) => {
    setIsSubmitting(true);
    try {
      const bookingData = {
        ...values,
        date: format(values.date, 'yyyy-MM-dd'),
      };
      if (booking) {
        await onSave({ ...bookingData, id: booking.id });
      } else {
        await onSave(bookingData);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle className="font-headline">
          {booking ? 'Edit Booking' : 'New Booking'}
        </DialogTitle>
        <DialogDescription>
          {booking
            ? 'Update the details for your booking.'
            : 'Fill out the form to book a room.'}
        </DialogDescription>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
          <FormField
            control={form.control}
            name="description"
            render={({ field, fieldState }) => (
              <FormItem>
                <FormLabel className={cn(fieldState.error && "text-foreground")}>Booking Title</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="e.g., Team Standup" 
                    {...field} 
                    disabled={!canEdit}
                    className="aria-[invalid=true]:border-input"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="roomId"
            render={({ field, fieldState }) => (
              <FormItem>
                <FormLabel className={cn(fieldState.error && "text-foreground")}>Room</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger disabled={!canEdit} className="aria-[invalid=true]:border-input">
                      <SelectValue placeholder="Select a room" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {rooms.map((room) => (
                      <SelectItem key={room.id} value={room.id}>
                        {room.name} (Capacity: {room.capacity})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="date"
            render={({ field, fieldState }) => (
              <FormItem className="flex flex-col">
                <FormLabel className={cn(fieldState.error && "text-foreground")}>Date</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant={'outline'}
                        className={cn(
                          'w-full pl-3 text-left font-normal aria-[invalid=true]:border-input',
                          !field.value && 'text-muted-foreground'
                        )}
                        disabled={!canEdit}
                      >
                        {field.value ? (
                          format(field.value, 'PPP')
                        ) : (
                          <span>Pick a date</span>
                        )}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="startTime"
              render={({ field, fieldState }) => (
                <FormItem>
                  <FormLabel className={cn(fieldState.error && "text-foreground")}>Start Time</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger disabled={!canEdit} className="aria-[invalid=true]:border-input">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {timeSlots.map((slot) => (
                        <SelectItem key={slot.value} value={slot.value}>
                          {slot.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="endTime"
              render={({ field, fieldState }) => (
                <FormItem>
                  <FormLabel className={cn(fieldState.error && "text-foreground")}>End Time</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger disabled={!canEdit} className="aria-[invalid=true]:border-input">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {timeSlots.map((slot) => (
                        <SelectItem key={slot.value} value={slot.value}>
                          {slot.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <DialogFooter className="pt-4">
            {booking && canDelete && (
              <Button
                type="button"
                variant="destructive"
                onClick={() => onDelete(booking.id)}
                className="mr-auto"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </Button>
            )}
            <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
              {canEdit ? 'Cancel' : 'Close'}
            </Button>
            {canEdit && (
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {booking ? 'Save Changes' : 'Confirm Booking'}
              </Button>
            )}
          </DialogFooter>
        </form>
      </Form>
    </>
  );
};

export default BookingForm;
