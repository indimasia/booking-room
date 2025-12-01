export interface Room {
  id: string;
  name: string;
  capacity: number;
  color: string; // e.g., 'chart-1', 'chart-2'
  category: 'conference' | 'focus' | 'lounge';
}

export interface Booking {
  id: string;
  roomId: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  description: string;
  bookedBy: string; // User who made the booking
  userId: string; // ID of the user who made the booking
  userEmail?: string; // Email of the user who made the booking
}

export type TimeSlot = {
  value: string;
  label: string;
};
