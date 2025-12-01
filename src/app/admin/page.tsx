import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getAllUsers, getCategories, getRooms } from '@/app/actions';
import UserManagement from '@/components/user-management';
import CategoryManagement from '@/components/category-management';
import RoomManagement from '@/components/room-management';
import { BookingLogo } from '@/components/icons';
import Link from 'next/link';
import { ArrowLeft, Users, DoorOpen, Tags } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default async function AdminPage() {
    const session = await getServerSession(authOptions);

    // Check if user is authenticated and is an admin
    if (!session?.user || session.user.role !== 'admin') {
        redirect('/');
    }

    const [usersResult, categoriesResult, roomsResult] = await Promise.all([
        getAllUsers(),
        getCategories(),
        getRooms(),
    ]);

    if (usersResult.error || !usersResult.users) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <p className="text-destructive">Error loading users: {usersResult.error}</p>
            </div>
        );
    }

    const categories = categoriesResult.categories || [];
    const rooms = roomsResult.rooms || [];

    return (
        <div className="flex min-h-screen w-full flex-col bg-muted/40">
            <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
                <div className="flex items-center gap-2">
                    <BookingLogo className="h-8 w-8 text-primary" />
                    <h1 className="font-headline text-xl font-semibold tracking-tight text-foreground">
                        Booking - Admin
                    </h1>
                </div>
                <div className="ml-auto">
                    <Link href="/">
                        <Button variant="outline" size="sm">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Bookings
                        </Button>
                    </Link>
                </div>
            </header>

            <main className="flex-1 p-4 md:p-6 lg:p-8">
                <div className="mx-auto max-w-6xl space-y-6">
                    <Tabs defaultValue="users" className="space-y-6">
                        <TabsList className="grid w-full grid-cols-3 border bg-background p-1 shadow-sm lg:w-[400px]">
                            <TabsTrigger value="users" className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                                <Users className="h-4 w-4" />
                                Users
                            </TabsTrigger>
                            <TabsTrigger value="rooms" className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                                <DoorOpen className="h-4 w-4" />
                                Rooms
                            </TabsTrigger>
                            <TabsTrigger value="categories" className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                                <Tags className="h-4 w-4" />
                                Categories
                            </TabsTrigger>
                        </TabsList>
                        <TabsContent value="users" className="space-y-4">
                            <UserManagement initialUsers={usersResult.users} />
                        </TabsContent>
                        <TabsContent value="rooms" className="space-y-4">
                            <RoomManagement initialRooms={rooms} categories={categories} />
                        </TabsContent>
                        <TabsContent value="categories" className="space-y-4">
                            <CategoryManagement initialCategories={categories} />
                        </TabsContent>
                    </Tabs>
                </div>
            </main>
        </div>
    );
}
