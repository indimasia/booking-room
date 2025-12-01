'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useSession, signOut } from 'next-auth/react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { updateProfile } from '@/app/actions';

export default function ProfilePage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const { toast } = useToast();

  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');

  useEffect(() => {
    if (status === 'authenticated' && session?.user) {
      setNameInput(session.user.name || '');
      setEmailInput(session.user.email || '');
    } else if (status === 'unauthenticated') {
      // Optional: redirect to login
    }
  }, [session, status]);

  const handleSaveChanges = async (e: React.FormEvent) => {
    e.preventDefault();

    const result = await updateProfile({
      name: nameInput,
      password: passwordInput || undefined,
    });

    if (result.error) {
      toast({
        title: 'Error',
        description: result.error,
        variant: 'destructive',
      });
    } else {
      toast({
        title: 'Profile Updated',
        description: 'Your changes have been saved successfully.',
      });
      setPasswordInput('');
      setConfirmPasswordInput('');
    }
  };

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/' });
  };

  if (status === 'loading') {
    return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  }

  if (status === 'unauthenticated') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <Card className="w-full max-w-sm text-center">
          <CardHeader>
            <CardTitle>Not Logged In</CardTitle>
            <CardDescription>Please log in to view your profile.</CardDescription>
          </CardHeader>
          <CardFooter className="flex-col gap-4">
            <Button className="w-full" onClick={() => router.push('/login')}>
              Login
            </Button>
            <Button className="w-full" variant="secondary" onClick={() => router.push('/')}>
              Back to Calendar
            </Button>
          </CardFooter>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <form onSubmit={handleSaveChanges}>
          <CardHeader className="text-center items-center">
            <div className="mb-4 flex justify-center">
              <Avatar className="h-20 w-20">
                <AvatarFallback>{nameInput.charAt(0)}</AvatarFallback>
              </Avatar>
            </div>
            <CardTitle className="font-headline text-2xl">{session?.user?.name}</CardTitle>
            <CardDescription>
              {session?.user?.email}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" value={nameInput} onChange={(e) => setNameInput(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={emailInput} disabled />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">New Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter a new password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm Password</Label>
              <Input
                id="confirm-password"
                type="password"
                placeholder="Confirm your new password"
                value={confirmPasswordInput}
                onChange={(e) => setConfirmPasswordInput(e.target.value)}
              />
            </div>
          </CardContent>
          <CardFooter className="flex-col gap-4">
            <Button type="submit" className="w-full">Save Changes</Button>
            <Button className="w-full" variant="outline" onClick={handleLogout} type="button">
              Logout
            </Button>
            <Button className="w-full" variant="secondary" onClick={() => router.push('/')} type="button">
              Back to Calendar
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
