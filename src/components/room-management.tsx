'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { createRoom, updateRoom, deleteRoom } from '@/app/actions';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface Category {
    id: string;
    name: string;
}

interface Room {
    id: string;
    name: string;
    capacity: number;
    color: string;
    categoryId: string;
    category: Category;
}

interface RoomManagementProps {
    initialRooms: Room[];
    categories: Category[];
}

const COLORS = [
    { name: 'Chart 1', value: 'chart-1' },
    { name: 'Chart 2', value: 'chart-2' },
    { name: 'Chart 3', value: 'chart-3' },
    { name: 'Chart 4', value: 'chart-4' },
    { name: 'Chart 5', value: 'chart-5' },
];

export default function RoomManagement({ initialRooms, categories }: RoomManagementProps) {
    const router = useRouter();
    const { toast } = useToast();
    const [rooms, setRooms] = useState<Room[]>(initialRooms);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [editingRoom, setEditingRoom] = useState<Room | null>(null);
    const [roomToDelete, setRoomToDelete] = useState<Room | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        capacity: 0,
        color: 'chart-1',
        categoryId: '',
    });

    useEffect(() => {
        setRooms(initialRooms);
    }, [initialRooms]);

    const handleOpenNewDialog = () => {
        setEditingRoom(null);
        setFormData({
            name: '',
            capacity: 0,
            color: 'chart-1',
            categoryId: categories.length > 0 ? categories[0].id : '',
        });
        setIsDialogOpen(true);
    };

    const handleOpenEditDialog = (room: Room) => {
        setEditingRoom(room);
        setFormData({
            name: room.name,
            capacity: room.capacity,
            color: room.color,
            categoryId: room.categoryId,
        });
        setIsDialogOpen(true);
    };

    const handleCloseDialog = () => {
        setIsDialogOpen(false);
        setEditingRoom(null);
        setFormData({ name: '', capacity: 0, color: 'chart-1', categoryId: '' });
    };

    const handleSave = async () => {
        if (!formData.name || !formData.categoryId || formData.capacity <= 0) {
            toast({
                variant: 'destructive',
                title: 'Validation Error',
                description: 'Name, category, and valid capacity are required',
            });
            return;
        }

        try {
            if (editingRoom) {
                // Update existing room
                const result = await updateRoom(editingRoom.id, formData);
                if (result.error) {
                    toast({
                        variant: 'destructive',
                        title: 'Error',
                        description: result.error,
                    });
                    return;
                }

                toast({
                    title: 'Room Updated',
                    description: 'Room has been successfully updated',
                });
            } else {
                // Create new room
                const result = await createRoom(formData);
                if (result.error) {
                    toast({
                        variant: 'destructive',
                        title: 'Error',
                        description: result.error,
                    });
                    return;
                }

                toast({
                    title: 'Room Created',
                    description: 'Room has been successfully created',
                });
            }

            handleCloseDialog();
            router.refresh();
        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'An unexpected error occurred',
            });
        }
    };

    const handleDeleteClick = (room: Room) => {
        setRoomToDelete(room);
        setIsDeleteDialogOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!roomToDelete) return;

        try {
            const result = await deleteRoom(roomToDelete.id);
            if (result.error) {
                toast({
                    variant: 'destructive',
                    title: 'Error',
                    description: result.error,
                });
                return;
            }

            toast({
                title: 'Room Deleted',
                description: 'Room has been successfully deleted',
                variant: 'destructive',
            });

            setIsDeleteDialogOpen(false);
            setRoomToDelete(null);
            router.refresh();
        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'An unexpected error occurred',
            });
        }
    };

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-7">
                <div className="space-y-1">
                    <CardTitle className="text-2xl font-bold">Room Management</CardTitle>
                    <CardDescription>
                        Manage meeting rooms
                    </CardDescription>
                </div>
                <Button onClick={handleOpenNewDialog} disabled={categories.length === 0}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Room
                </Button>
            </CardHeader>
            <CardContent>

                {categories.length === 0 && (
                    <div className="rounded-md bg-yellow-50 p-4 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-200">
                        You need to create categories before adding rooms.
                    </div>
                )}

                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Capacity</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead>Color</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {rooms.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center text-muted-foreground">
                                        No rooms found
                                    </TableCell>
                                </TableRow>
                            ) : (
                                rooms.map((room) => (
                                    <TableRow key={room.id}>
                                        <TableCell className="font-medium">{room.name}</TableCell>
                                        <TableCell>{room.capacity}</TableCell>
                                        <TableCell>{room.category.name}</TableCell>
                                        <TableCell>
                                            <div
                                                className="h-4 w-4 rounded-full"
                                                style={{ backgroundColor: `hsl(var(--${room.color}))` }}
                                            />
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-2">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => handleOpenEditDialog(room)}
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => handleDeleteClick(room)}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>

            {/* Edit/Create Dialog */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {editingRoom ? 'Edit Room' : 'Create New Room'}
                        </DialogTitle>
                        <DialogDescription>
                            {editingRoom
                                ? 'Update room information'
                                : 'Add a new room to the system'}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Name</Label>
                            <Input
                                id="name"
                                value={formData.name}
                                onChange={(e) =>
                                    setFormData({ ...formData, name: e.target.value })
                                }
                                placeholder="Conference Room A"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="capacity">Capacity</Label>
                            <Input
                                id="capacity"
                                type="number"
                                min="1"
                                value={formData.capacity}
                                onChange={(e) =>
                                    setFormData({ ...formData, capacity: parseInt(e.target.value) || 0 })
                                }
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="category">Category</Label>
                            <Select
                                value={formData.categoryId}
                                onValueChange={(value) =>
                                    setFormData({ ...formData, categoryId: value })
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a category" />
                                </SelectTrigger>
                                <SelectContent>
                                    {categories.map((category) => (
                                        <SelectItem key={category.id} value={category.id}>
                                            {category.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="color">Color</Label>
                            <Select
                                value={formData.color}
                                onValueChange={(value) =>
                                    setFormData({ ...formData, color: value })
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {COLORS.map((color) => (
                                        <SelectItem key={color.value} value={color.value}>
                                            <div className="flex items-center gap-2">
                                                <div
                                                    className="h-3 w-3 rounded-full"
                                                    style={{ backgroundColor: `hsl(var(--${color.value}))` }}
                                                />
                                                {color.name}
                                            </div>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={handleCloseDialog}>
                            Cancel
                        </Button>
                        <Button onClick={handleSave}>
                            {editingRoom ? 'Save Changes' : 'Create Room'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will permanently delete the room{' '}
                            <strong>{roomToDelete?.name}</strong>. This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteConfirm}>
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </Card>
    );
}
