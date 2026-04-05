import { Input } from '@/components/ui/input';
import { AI_PROMPT, SelectBudgetOptions, SelectTravelList } from '@/constants/options';
import React, { useEffect, useState } from 'react'
import GooglePlacesAutocomplete from 'react-google-places-autocomplete'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner';
import { chatSession } from '@/service/AIModel';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
} from "@/components/ui/dialog"
import { FcGoogle } from "react-icons/fc";
import { useGoogleLogin } from '@react-oauth/google';
import axios from 'axios';
import { doc, setDoc } from "firebase/firestore";
import { db } from '@/service/firebaseConfig';
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { useNavigate } from 'react-router-dom';

function CreateTrip() {
  const [place, setPlace] = useState();
  const [formData, setFormData] = useState({});
  const [openDialog, setOpenDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const clientId = import.meta.env.VITE_GOOGLE_AUTH_CLIENT_ID;

  const handleInputChange = (name, value) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateForm = () => {
    if (!formData?.location) {
      toast.error('Please select a destination');
      return false;
    }
    if (!formData?.noOfDays || formData.noOfDays < 1) {
      toast.error('Please enter a valid number of days');
      return false;
    }
    if (!formData?.budget) {
      toast.error('Please select a budget');
      return false;
    }
    if (!formData?.traveler) {
      toast.error('Please select who you are traveling with');
      return false;
    }
    return true;
  };

  const onGenerateTrip = async () => {
    if (!clientId) {
      toast.error('Google OAuth is not configured. Please contact support.');
      return;
    }

    const user = localStorage.getItem('user');
    if (!user) {
      if (!validateForm()) {
        return;
      }
      setOpenDialog(true);
      return;
    }

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const FINAL_PROMPT = AI_PROMPT
        .replace('{location}', formData?.location?.label)
        .replace('{totalDays}', formData?.noOfDays)
        .replace('{traveler}', formData?.traveler)
        .replace('{budget}', formData?.budget);

      const result = await chatSession.sendMessage(FINAL_PROMPT);
      const responseText = result?.response?.text();
      
      if (!responseText) {
        throw new Error('No response from AI');
      }

      await SaveAiTrip(responseText);
    } catch (error) {
      console.error('Error generating trip:', error);
      toast.error('Failed to generate trip plan. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const SaveAiTrip = async (tripData) => {
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      const docId = Date.now().toString();
      
      const parsedTripData = JSON.parse(tripData);
      
      await setDoc(doc(db, "AITrips", docId), {
        userSelection: formData,
        tripData: parsedTripData,
        userEmail: user?.email,
        id: docId,
        createdAt: new Date().toISOString()
      });
      
      toast.success('Trip plan generated successfully!');
      navigate('/view-trip/' + docId);
    } catch (error) {
      console.error('Error saving trip:', error);
      toast.error('Failed to save trip plan. Please try again.');
      throw error;
    }
  };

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
      setOpenDialog(false);
      toast.success('Successfully logged in!');
      onGenerateTrip();
    }).catch((error) => {
      console.error("Error fetching user profile:", error);
      toast.error('Failed to fetch user profile');
    });
  };

  return (
    <div className='max-w-5xl mx-auto sm:px-10 md:px-12 lg:px-16 xl:px-20 px-5 mt-10'>
      <h2 className='font-bold text-3xl'>Tell us your travel preferences🏕️🌴</h2>
      <p className='mt-3 text-gray-500 text-lg sm:text-xl'>Just provide some basic information, and our trip planner will generate a customized itinerary based on your preferences.</p>

      <div className='mt-20 flex flex-col gap-10'>
        <div>
          <h2 className='text-xl my-3 font-medium'>What is destination of choice?</h2>
          <GooglePlacesAutocomplete
            apiKey={import.meta.env.VITE_GOOGLE_PLACE_API_KEY}
            selectProps={{
              place,
              onChange: (v) => { setPlace(v); handleInputChange('location', v) }
            }}
          />
        </div>

        <div>
          <h2 className='text-xl my-3 font-medium'>How many days are you planning your trip?</h2>
          <Input 
            placeholder={'Ex.4'} 
            type='number' 
            min="1"
            onChange={(e) => handleInputChange('noOfDays', e.target.value)} 
          />
        </div>

        <div>
          <h2 className='text-xl my-3 font-medium'>What is Your Budget?</h2>
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-5'>
            {SelectBudgetOptions.map((item, index) => (
              <div 
                key={index}
                onClick={() => handleInputChange('budget', item.title)}
                className={`p-4 border cursor-pointer rounded-lg hover:shadow-lg transition-all min-h-[150px] ${
                  formData?.budget === item.title ? 'shadow-lg border-black' : ''
                }`}
              >
                <h2 className='text-4xl'>{item.icon}</h2>
                <h2 className='font-bold text-lg'>{item.title}</h2>
                <h2 className='text-sm text-gray-500'>{item.desc}</h2>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className='text-xl my-3 font-medium'>Who do you plan on traveling with on your next adventure?</h2>
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-5'>
            {SelectTravelList.map((item, index) => (
              <div 
                key={index}
                onClick={() => handleInputChange('traveler', item.people)}
                className={`p-4 border cursor-pointer rounded-lg hover:shadow-lg transition-all min-h-[150px] ${
                  formData?.traveler === item.people ? 'shadow-lg border-black' : ''
                }`}
              >
                <h2 className='text-4xl'>{item.icon}</h2>
                <h2 className='font-bold text-lg'>{item.title}</h2>
                <h2 className='text-sm text-gray-500'>{item.desc}</h2>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className='my-10 justify-center sm:justify-end flex'>
        <Button 
          disabled={loading} 
          onClick={onGenerateTrip}
          className="min-w-[200px]"
        >
          {loading ? (
            <AiOutlineLoading3Quarters className='h-7 w-7 animate-spin' />
          ) : (
            'Generate Trip'
          )}
        </Button>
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

export default CreateTrip;