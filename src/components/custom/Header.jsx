import React, { useEffect, useState } from 'react'
import { Button } from '../ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { googleLogout, useGoogleLogin } from '@react-oauth/google';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
} from "@/components/ui/dialog"
import { FcGoogle } from "react-icons/fc";
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

function Header() {
  const [user, setUser] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const navigate = useNavigate();
  const clientId = import.meta.env.VITE_GOOGLE_AUTH_CLIENT_ID;

  // Debug environment variables
  console.log('Google OAuth Client ID:', clientId);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error('Error parsing user data:', error);
        localStorage.removeItem('user');
      }
    }
  }, []);

  // Only initialize Google Login if clientId exists
  const login = clientId ? useGoogleLogin({
    onSuccess: (res) => GetUserProfile(res),
    onError: (error) => {
      console.error('Login error:', error);
      toast.error('Failed to login with Google');
    }
  }) : null;

  const GetUserProfile = (tokenInfo) => {
    if (!tokenInfo?.access_token) {
      toast.error('Invalid token received');
      return;
    }

    axios.get(`https://www.googleapis.com/oauth2/v1/userinfo?access_token=${tokenInfo.access_token}`, {
      headers: {
        Authorization: `Bearer ${tokenInfo.access_token}`,
        Accept: 'application/json',
      },
    }).then((resp) => {
      const userData = resp.data;
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      setOpenDialog(false);
      toast.success('Successfully logged in!');
    }).catch((error) => {
      console.error("Error fetching user profile:", error);
      toast.error('Failed to fetch user profile');
    });
  };

  const handleLogout = () => {
    if (clientId) {
      try {
        googleLogout();
      } catch (error) {
        console.error('Error during logout:', error);
      }
    }
    localStorage.removeItem('user');
    setUser(null);
    navigate('/');
    toast.success('Successfully logged out!');
  };

  const handleSignIn = () => {
    if (!clientId) {
      toast.error('Google OAuth is not configured. Please contact support.');
      return;
    }
    setOpenDialog(true);
  };

  return (
    <div className='shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 px-5 py-4 sm:px-6 w-full max-w-7xl mx-auto'>
      <img src="/logo.svg" alt="Logo" className="cursor-pointer h-10 w-auto" onClick={() => navigate('/')} />
      <div className='flex flex-wrap gap-3 justify-end items-center w-full sm:w-auto'>
        {user ? (
          <div className='flex flex-wrap gap-3 items-center justify-end'>
            <Button variant="outline" className="rounded-full" onClick={() => navigate('/create-trip')}>
              + Create Trip
            </Button>
            <Button variant="outline" className="rounded-full" onClick={() => navigate('/my-trips')}>
              My Trips
            </Button>
            <Popover>
              <PopoverTrigger>
                <img src={user.picture} alt="Profile" className='h-[35px] w-[35px] rounded-full' />
              </PopoverTrigger>
              <PopoverContent>
                <div className="p-2">
                  <p className="font-medium">{user.name}</p>
                  <p className="text-sm text-gray-500">{user.email}</p>
                  <Button
                    variant="ghost"
                    className="w-full mt-2 text-red-500 hover:text-red-600"
                    onClick={handleLogout}
                  >
                    Logout
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        ) : (
          <Button onClick={handleSignIn}>Sign In</Button>
        )}
      </div>

      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogDescription>
              <img src="/logo.svg" alt="logo" width="100px" className='items-center' />
              <h2 className='font-bold text-lg'>Sign In to check out your travel plan</h2>
              <p>Sign in to the App with Google authentication securely</p>
              {clientId ? (
                <Button
                  onClick={login}
                  className="w-full mt-6 flex gap-4 items-center"
                >
                  <FcGoogle className="h-7 w-7" />Sign in With Google
                </Button>
              ) : (
                <div className="mt-6 p-4 bg-yellow-50 text-yellow-800 rounded-md">
                  <p className="text-sm">Google OAuth is not configured. Please add VITE_GOOGLE_AUTH_CLIENT_ID to your .env file.</p>
                </div>
              )}
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default Header;