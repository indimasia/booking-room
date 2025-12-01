'use client';

import * as React from 'react';
import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, SlidersHorizontal, Calendar, List, User, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Booking, Room } from '@/lib/types';
import BookingCalendar from '@/components/booking-calendar';
import DayViewCalendar from '@/components/day-view-calendar';
import BookingForm from '@/components/booking-form';
import { BookingLogo } from '@/components/icons';
import { Card, CardContent } from '@/components/ui/card';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { isAfter, isBefore, parse } from 'date-fns';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { createBooking, updateBooking, deleteBooking } from '@/app/actions';

type ViewMode = 'month' | 'day';

interface HomePageClientProps {
    initialBookings: Booking[];
    rooms: Room[];
}

export default function HomePageClient({ initialBookings, rooms }: HomePageClientProps) {
    const router = useRouter();
    const { data: session, status } = useSession();
    const { toast } = useToast();

    const [bookings, setBookings] = useState<Booking[]>(initialBookings);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedRoom, setSelectedRoom] = useState('all');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
    const [defaultBookingDate, setDefaultBookingDate] = useState<Date | undefined>(undefined);
    const [viewMode, setViewMode] = useState<ViewMode>('month');

    const roomCategories = useMemo(() => {
        const categories = new Set(rooms.map((r) => r.category));
        return ['all', ...Array.from(categories)];
    }, [rooms]);

    const handleOpenNewBookingDialog = (date?: Date) => {
        if (status !== 'authenticated') {
            router.push('/login');
            return;
        }
        setEditingBooking(null);
        setDefaultBookingDate(date || new Date());
        setIsDialogOpen(true);
    };

    const handleOpenEditDialog = (booking: Booking) => {
        if (status !== 'authenticated') {
            router.push('/login');
            return;
        }
        setEditingBooking(booking);
        setDefaultBookingDate(undefined);
        setIsDialogOpen(true);
    };

    const handleCloseDialog = () => {
        setIsDialogOpen(false);
        setEditingBooking(null);
        setDefaultBookingDate(undefined);
    };

    const isTimeConflict = (newBooking: Omit<Booking, 'id'>, existingBookings: Booking[]): boolean => {
        const newStartTime = parse(`${newBooking.date} ${newBooking.startTime}`, 'yyyy-MM-dd HH:mm', new Date());
        const newEndTime = parse(`${newBooking.date} ${newBooking.endTime}`, 'yyyy-MM-dd HH:mm', new Date());

        return existingBookings.some(existing => {
            if (existing.roomId !== newBooking.roomId) return false;

            if (editingBooking && existing.id === editingBooking.id) return false;

            const existingStartTime = parse(`${existing.date} ${existing.startTime}`, 'yyyy-MM-dd HH:mm', new Date());
            const existingEndTime = parse(`${existing.date} ${existing.endTime}`, 'yyyy-MM-dd HH:mm', new Date());

            return isBefore(newStartTime, existingEndTime) && isAfter(newEndTime, existingStartTime);
        });
    };

    const handleSaveBooking = async (
        bookingData: Omit<Booking, 'id' | 'bookedBy' | 'userId'> & { id?: string }
    ) => {
        // Optimistic update
        const bookingWithUser = {
            ...bookingData,
            bookedBy: session?.user?.name || 'Unknown',
            userId: session?.user?.id || 'unknown',
            userEmail: session?.user?.email || 'unknown'
        };

        if (isTimeConflict(bookingWithUser, bookings)) {
            toast({
                variant: 'destructive',
                title: 'Booking Conflict',
                description: 'This room is already booked for the selected time slot. Please choose a different time.',
            });
            return;
        }

        if (bookingData.id) {
            // Update
            const result = await updateBooking(bookingData.id, {
                roomId: bookingData.roomId,
                date: bookingData.date,
                startTime: bookingData.startTime,
                endTime: bookingData.endTime,
                description: bookingData.description,
            });

            if (result.error) {
                toast({ variant: 'destructive', title: 'Error', description: result.error });
                return;
            }

            setBookings(
                bookings.map((b) =>
                    b.id === bookingData.id ? ({ ...b, ...bookingWithUser } as Booking) : b
                )
            );
            toast({
                title: 'Booking Updated',
                description: `Your booking for "${bookingData.description}" has been successfully updated.`,
            });
        } else {
            // Create
            const result = await createBooking({
                roomId: bookingData.roomId,
                date: bookingData.date,
                startTime: bookingData.startTime,
                endTime: bookingData.endTime,
                description: bookingData.description,
            });

            if (result.error) {
                toast({ variant: 'destructive', title: 'Error', description: result.error });
                return;
            }

            // We should ideally fetch the new booking ID from server, but for now we reload or just add optimistically
            // Since we revalidatePath in action, router.refresh() should get new data
            router.refresh();

            toast({
                title: 'Booking Confirmed',
                description: `Your booking for "${bookingData.description}" has been successfully created.`,
            });
        }
        handleCloseDialog();
    };

    const handleDeleteBooking = async (bookingId: string) => {
        const result = await deleteBooking(bookingId);

        if (result.error) {
            toast({ variant: 'destructive', title: 'Error', description: result.error });
            return;
        }

        setBookings(bookings.filter((b) => b.id !== bookingId));
        toast({
            title: 'Booking Deleted',
            description: 'The booking has been successfully removed.',
            variant: 'destructive',
        });
        handleCloseDialog();
    };

    const filteredRooms = useMemo(() => {
        if (selectedCategory === 'all') {
            return rooms;
        }
        return rooms.filter((r) => r.category === selectedCategory);
    }, [rooms, selectedCategory]);

    const filteredBookings = useMemo(() => {
        const categoryRoomIds = new Set(filteredRooms.map(r => r.id));
        return bookings.filter((b) => {
            const roomPassesCategoryFilter = categoryRoomIds.has(b.roomId);
            const roomPassesDirectFilter = selectedRoom === 'all' || b.roomId === selectedRoom;
            return roomPassesCategoryFilter && roomPassesDirectFilter;
        });
    }, [bookings, selectedRoom, filteredRooms]);

    const handleLogout = async () => {
        await signOut({ callbackUrl: '/', redirect: true });
    };

    // Sync bookings prop with state when it changes (e.g. after router.refresh)
    useEffect(() => {
        setBookings(initialBookings);
    }, [initialBookings]);

    return (
        <div className="flex min-h-screen w-full flex-col">
            <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
                <div className="flex items-center gap-2">
                    <BookingLogo className="h-8 w-8 text-primary" />
                    <h1 className="font-headline text-xl font-semibold tracking-tight text-foreground">
                        Booking
                    </h1>
                </div>
                <div className="ml-auto flex items-center gap-4">
                    <Button onClick={() => handleOpenNewBookingDialog()}>
                        <Plus className="mr-2 h-4 w-4" />
                        New Booking
                    </Button>
                    {status === 'authenticated' && session.user ? (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                                    <Avatar className="h-8 w-8">
                                        <AvatarFallback>{session.user.name?.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-56" align="end" forceMount>
                                <DropdownMenuLabel className="font-normal">
                                    <div className="flex flex-col space-y-1">
                                        <p className="text-sm font-medium leading-none">{session.user.name}</p>
                                        <p className="text-xs leading-none text-muted-foreground">
                                            {session.user.email}
                                        </p>
                                    </div>
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />

                                <DropdownMenuItem asChild>
                                    <Link href="/profile">
                                        <User className="mr-2 h-4 w-4" />
                                        <span>Profile</span>
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={handleLogout}>
                                    Log out
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    ) : (
                        <Button onClick={() => router.push('/login')}>Login</Button>
                    )}
                </div>
            </header>

            <main className="flex-1 p-4 md:p-6 lg:p-8">
                <div className="mx-auto max-w-7xl">
                    <Card>
                        <CardContent className="p-4 sm:p-6">
                            <div className="mb-4 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                                <h2 className="font-headline text-2xl font-semibold text-foreground">
                                    Booking Calendar
                                </h2>
                                <div className="ml-auto flex flex-wrap items-center gap-2">
                                    {session?.user?.role === 'admin' && (
                                        <Link href="/admin">
                                            <Button variant="outline" className="mr-2">
                                                <SlidersHorizontal className="mr-2 h-4 w-4" />
                                                Admin Dashboard
                                            </Button>
                                        </Link>
                                    )}
                                    <ToggleGroup
                                        type="single"
                                        value={viewMode}
                                        onValueChange={(value: ViewMode) => value && setViewMode(value)}
                                        aria-label="Calendar view mode"
                                    >
                                        <ToggleGroupItem value="month" aria-label="Month view">
                                            <Calendar className="h-4 w-4" />
                                        </ToggleGroupItem>
                                        <ToggleGroupItem value="day" aria-label="Day view">
                                            <List className="h-4 w-4" />
                                        </ToggleGroupItem>
                                    </ToggleGroup>

                                    <div className="flex items-center gap-2">
                                        <Select value={selectedCategory} onValueChange={(value) => { setSelectedCategory(value); setSelectedRoom('all'); }}>
                                            <SelectTrigger className="w-[150px]">
                                                <SelectValue placeholder="Filter by category" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {roomCategories.map((category) => (
                                                    <SelectItem key={category} value={category}>
                                                        {category.charAt(0).toUpperCase() + category.slice(1)}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <Select
                                            value={selectedRoom}
                                            onValueChange={setSelectedRoom}
                                        >
                                            <SelectTrigger className="w-[180px]">
                                                <SelectValue placeholder="Filter by room" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">All Rooms</SelectItem>
                                                {filteredRooms.map((room) => (
                                                    <SelectItem key={room.id} value={room.id}>
                                                        {room.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </div>

                            {viewMode === 'month' ? (
                                <BookingCalendar
                                    currentDate={currentDate}
                                    setCurrentDate={setCurrentDate}
                                    bookings={filteredBookings}
                                    onSelectBooking={handleOpenEditDialog}
                                    onAddBooking={handleOpenNewBookingDialog}
                                    rooms={rooms}
                                />
                            ) : (
                                <DayViewCalendar
                                    bookings={filteredBookings}
                                    onSelectBooking={handleOpenEditDialog}
                                    onAddBooking={handleOpenNewBookingDialog}
                                    rooms={rooms}
                                />
                            )}

                            <div className="mt-6 rounded-lg border bg-muted/50 p-4">
                                <h3 className="mb-3 text-sm font-medium text-muted-foreground">Room Color Legend</h3>
                                <div className="flex flex-wrap gap-4">
                                    {rooms.map((room) => (
                                        <div key={room.id} className="flex items-center gap-2">
                                            <div
                                                className="h-3 w-3 rounded-full"
                                                style={{ backgroundColor: `hsl(var(--${room.color}))` }}
                                            />
                                            <span className="text-sm text-muted-foreground">{room.name}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </main>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="sm:max-w-[480px]">
                    <BookingForm
                        booking={editingBooking}
                        rooms={rooms}
                        onSave={handleSaveBooking}
                        onDelete={handleDeleteBooking}
                        onCancel={handleCloseDialog}
                        defaultDate={defaultBookingDate}
                        currentUserEmail={session?.user?.email ?? undefined}
                        currentUserId={session?.user?.id ?? undefined}
                        currentUserRole={session?.user?.role ?? undefined}
                    />
                </DialogContent>
            </Dialog>
        </div>
    );
}
