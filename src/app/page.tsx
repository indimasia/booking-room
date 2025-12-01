import { prisma } from '@/lib/prisma';
import HomePageClient from '@/components/home-page-client';
import { Booking, Room } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const roomsData = await prisma.room.findMany({
    include: { category: true },
  });

  const bookingsData = await prisma.booking.findMany({
    include: { user: true },
  });

  // Transform data to match UI types
  const rooms: Room[] = roomsData.map((r) => ({
    id: r.id,
    name: r.name,
    capacity: r.capacity,
    color: r.color,
    category: r.category.name as 'conference' | 'focus' | 'lounge',
  }));

  const bookings: Booking[] = bookingsData.map((b) => ({
    id: b.id,
    roomId: b.roomId,
    date: b.date,
    startTime: b.startTime,
    endTime: b.endTime,
    description: b.description || '',
    bookedBy: b.user.name || 'Unknown',
    userId: b.user.id,
    userEmail: b.user.email,
  }));

  return <HomePageClient initialBookings={bookings} rooms={rooms} />;
}
