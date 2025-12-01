'use server';

import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import bcrypt from 'bcryptjs';

export async function updateProfile(data: { name: string; password?: string }) {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
        return { error: 'Not authenticated' };
    }

    try {
        const updateData: any = { name: data.name };
        if (data.password) {
            // Hash the password before storing
            updateData.password = await bcrypt.hash(data.password, 10);
        }

        await prisma.user.update({
            where: { email: session.user.email },
            data: updateData,
        });

        revalidatePath('/profile');
        return { success: true };
    } catch (error) {
        return { error: 'Failed to update profile' };
    }
}

export async function createBooking(data: {
    roomId: string;
    date: string;
    startTime: string;
    endTime: string;
    description?: string;
}) {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
        return { error: 'Not authenticated' };
    }

    try {
        // Get user ID from email
        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
        });

        if (!user) {
            return { error: 'User not found' };
        }

        await prisma.booking.create({
            data: {
                roomId: data.roomId,
                userId: user.id,
                date: data.date,
                startTime: data.startTime,
                endTime: data.endTime,
                description: data.description,
            },
        });

        revalidatePath('/');
        return { success: true };
    } catch (error) {
        console.error(error);
        return { error: 'Failed to create booking' };
    }
}

export async function updateBooking(id: string, data: {
    roomId: string;
    date: string;
    startTime: string;
    endTime: string;
    description?: string;
}) {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
        return { error: 'Not authenticated' };
    }

    try {
        // Verify ownership or admin role
        const booking = await prisma.booking.findUnique({
            where: { id },
            include: { user: true },
        });

        if (!booking) {
            return { error: 'Booking not found' };
        }

        if (booking.userId !== session.user.id && session.user.role !== 'admin') {
            return { error: 'Unauthorized' };
        }

        await prisma.booking.update({
            where: { id },
            data: {
                roomId: data.roomId,
                date: data.date,
                startTime: data.startTime,
                endTime: data.endTime,
                description: data.description,
            },
        });

        revalidatePath('/');
        return { success: true };
    } catch (error) {
        return { error: 'Failed to update booking' };
    }
}

export async function deleteBooking(id: string) {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
        return { error: 'Not authenticated' };
    }

    try {
        // Verify ownership or admin role
        const booking = await prisma.booking.findUnique({
            where: { id },
            include: { user: true },
        });

        if (!booking) {
            return { error: 'Booking not found' };
        }

        if (booking.userId !== session.user.id && session.user.role !== 'admin') {
            return { error: 'Unauthorized' };
        }

        await prisma.booking.delete({
            where: { id },
        });

        revalidatePath('/');
        return { success: true };
    } catch (error) {
        return { error: 'Failed to delete booking' };
    }
}

// Admin User Management Actions

export async function getAllUsers() {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email || session.user.role !== 'admin') {
        return { error: 'Unauthorized' };
    }

    try {
        const users = await prisma.user.findMany({
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        return { users };
    } catch (error) {
        return { error: 'Failed to fetch users' };
    }
}

export async function createUser(data: {
    name: string;
    email: string;
    password: string;
    role: string;
}) {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email || session.user.role !== 'admin') {
        return { error: 'Unauthorized' };
    }

    try {
        // Hash password before creating user
        const hashedPassword = await bcrypt.hash(data.password, 10);

        const user = await prisma.user.create({
            data: {
                name: data.name,
                email: data.email,
                password: hashedPassword,
                role: data.role,
            },
        });

        revalidatePath('/admin/users');
        return { success: true, user };
    } catch (error: any) {
        if (error.code === 'P2002') {
            return { error: 'Email already exists' };
        }
        return { error: 'Failed to create user' };
    }
}

export async function updateUser(userId: string, data: {
    name?: string;
    email?: string;
    password?: string;
    role?: string;
}) {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email || session.user.role !== 'admin') {
        return { error: 'Unauthorized' };
    }

    try {
        const updateData: any = {};
        if (data.name !== undefined) updateData.name = data.name;
        if (data.email !== undefined) updateData.email = data.email;
        if (data.role !== undefined) updateData.role = data.role;
        if (data.password) {
            // Hash password if provided
            updateData.password = await bcrypt.hash(data.password, 10);
        }

        await prisma.user.update({
            where: { id: userId },
            data: updateData,
        });

        revalidatePath('/admin/users');
        return { success: true };
    } catch (error: any) {
        if (error.code === 'P2002') {
            return { error: 'Email already exists' };
        }
        return { error: 'Failed to update user' };
    }
}

export async function deleteUser(userId: string) {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email || session.user.role !== 'admin') {
        return { error: 'Unauthorized' };
    }

    try {
        // Prevent admin from deleting themselves
        const currentUser = await prisma.user.findUnique({
            where: { email: session.user.email },
        });

        if (currentUser?.id === userId) {
            return { error: 'Cannot delete your own account' };
        }

        await prisma.user.delete({
            where: { id: userId },
        });

        revalidatePath('/admin/users');
        return { success: true };
    } catch (error) {
        return { error: 'Failed to delete user' };
    }
}

// Category Management Actions

export async function getCategories() {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email || session.user.role !== 'admin') {
        return { error: 'Unauthorized' };
    }

    try {
        const categories = await prisma.category.findMany({
            include: {
                _count: {
                    select: { rooms: true },
                },
            },
            orderBy: {
                name: 'asc',
            },
        });

        return { categories };
    } catch (error) {
        return { error: 'Failed to fetch categories' };
    }
}

export async function createCategory(data: { name: string }) {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email || session.user.role !== 'admin') {
        return { error: 'Unauthorized' };
    }

    try {
        const category = await prisma.category.create({
            data: {
                name: data.name,
            },
        });

        revalidatePath('/admin');
        return { success: true, category };
    } catch (error: any) {
        if (error.code === 'P2002') {
            return { error: 'Category name already exists' };
        }
        return { error: 'Failed to create category' };
    }
}

export async function updateCategory(id: string, data: { name: string }) {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email || session.user.role !== 'admin') {
        return { error: 'Unauthorized' };
    }

    try {
        await prisma.category.update({
            where: { id },
            data: {
                name: data.name,
            },
        });

        revalidatePath('/admin');
        return { success: true };
    } catch (error: any) {
        if (error.code === 'P2002') {
            return { error: 'Category name already exists' };
        }
        return { error: 'Failed to update category' };
    }
}

export async function deleteCategory(id: string) {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email || session.user.role !== 'admin') {
        return { error: 'Unauthorized' };
    }

    try {
        await prisma.category.delete({
            where: { id },
        });

        revalidatePath('/admin');
        return { success: true };
    } catch (error) {
        return { error: 'Failed to delete category' };
    }
}

// Room Management Actions

export async function getRooms() {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email || session.user.role !== 'admin') {
        return { error: 'Unauthorized' };
    }

    try {
        const rooms = await prisma.room.findMany({
            include: {
                category: true,
            },
            orderBy: {
                name: 'asc',
            },
        });

        return { rooms };
    } catch (error) {
        return { error: 'Failed to fetch rooms' };
    }
}

export async function createRoom(data: {
    name: string;
    capacity: number;
    color: string;
    categoryId: string;
}) {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email || session.user.role !== 'admin') {
        return { error: 'Unauthorized' };
    }

    try {
        const room = await prisma.room.create({
            data: {
                name: data.name,
                capacity: data.capacity,
                color: data.color,
                categoryId: data.categoryId,
            },
        });

        revalidatePath('/admin');
        return { success: true, room };
    } catch (error) {
        return { error: 'Failed to create room' };
    }
}

export async function updateRoom(id: string, data: {
    name?: string;
    capacity?: number;
    color?: string;
    categoryId?: string;
}) {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email || session.user.role !== 'admin') {
        return { error: 'Unauthorized' };
    }

    try {
        await prisma.room.update({
            where: { id },
            data,
        });

        revalidatePath('/admin');
        return { success: true };
    } catch (error) {
        return { error: 'Failed to update room' };
    }
}

export async function deleteRoom(id: string) {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email || session.user.role !== 'admin') {
        return { error: 'Unauthorized' };
    }

    try {
        await prisma.room.delete({
            where: { id },
        });

        revalidatePath('/admin');
        return { success: true };
    } catch (error) {
        return { error: 'Failed to delete room' };
    }
}
