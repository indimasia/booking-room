import { addDays, format } from 'date-fns';
import { Booking, Room, TimeSlot } from './types';

export const rooms: Room[] = [
  { id: 'conf-a', name: 'Conference Room A', capacity: 12, color: 'chart-1', category: 'conference' },
  { id: 'conf-b', name: 'Conference Room B', capacity: 8, color: 'chart-2', category: 'conference' },
  { id: 'focus-1', name: 'Focus Booth 1', capacity: 1, color: 'chart-3', category: 'focus' },
  { id: 'focus-2', name: 'Focus Booth 2', capacity: 1, color: 'chart-4', category: 'focus' },
  { id: 'lounge', name: 'Team Lounge', capacity: 20, color: 'chart-5', category: 'lounge' },
];

export const initialBookings: Booking[] = [
  {
    id: '1',
    roomId: 'conf-a',
    date: format(new Date(), 'yyyy-MM-dd'),
    startTime: '10:00',
    endTime: '11:00',
    description: 'Team Sync',
    bookedBy: 'Alice',
  },
  {
    id: '2',
    roomId: 'conf-b',
    date: format(addDays(new Date(), 2), 'yyyy-MM-dd'),
    startTime: '14:00',
    endTime: '15:30',
    description: 'Client Presentation Prep',
    bookedBy: 'Bob',
  },
  {
    id: '3',
    roomId: 'focus-1',
    date: format(addDays(new Date(), -1), 'yyyy-MM-dd'),
    startTime: '09:00',
    endTime: '12:00',
    description: 'Deep Work Session',
    bookedBy: 'Charlie',
  },
  {
    id: '4',
    roomId: 'lounge',
    date: format(addDays(new Date(), 1), 'yyyy-MM-dd'),
    startTime: '12:00',
    endTime: '13:00',
    description: 'Team Lunch',
    bookedBy: 'Alice',
  },
    {
    id: '5',
    roomId: 'conf-a',
    date: format(addDays(new Date(), 2), 'yyyy-MM-dd'),
    startTime: '11:00',
    endTime: '12:30',
    description: 'Design Review',
    bookedBy: 'David',
  },
];

export const timeSlots: TimeSlot[] = [];
for (let i = 8; i < 18; i++) {
  const hour = i.toString().padStart(2, '0');
  timeSlots.push({ value: `${hour}:00`, label: `${hour}:00` });
  if (i < 17) {
    timeSlots.push({ value: `${hour}:30`, label: `${hour}:30` });
  }
}
// Add last slot
timeSlots.push({ value: '18:00', label: '18:00' });
