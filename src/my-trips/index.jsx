import { collection } from 'firebase/firestore';
import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom';
import { query, where, getDocs } from "firebase/firestore";
import { db } from '@/service/firebaseConfig';
import UserTripCardItem from './components/UserTripCardItem';
import { toast } from 'sonner';

function MyTrips() {
    const navigate = useNavigate();
    const [userTrips, setUserTrips] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        GetUserTrips();
    }, []);

    const GetUserTrips = async () => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            if (!user) {
                toast.error('Please sign in to view your trips');
                navigate('/');
                return;
            }

            const q = query(
                collection(db, 'AITrips'), 
                where('userEmail', '==', user.email)
            );
            
            const querySnapshot = await getDocs(q);
            const trips = [];
            
            querySnapshot.forEach((doc) => {
                trips.push({
                    id: doc.id,
                    ...doc.data()
                });
            });

            setUserTrips(trips);
        } catch (error) {
            console.error('Error fetching trips:', error);
            toast.error('Failed to fetch your trips');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className='sm:px-10 md:px-32 lg:px-56 px-5 mt-10'>
            <h2 className='font-bold text-3xl'>My Trips</h2>
            <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 mt-10'>
                {loading ? (
                    // Loading skeleton
                    Array(6).fill(0).map((_, index) => (
                        <div 
                            key={index} 
                            className='h-[220px] w-full bg-slate-200 animate-pulse rounded-xl'
                        />
                    ))
                ) : userTrips.length > 0 ? (
                    userTrips.map((trip) => (
                        <UserTripCardItem 
                            key={trip.id} 
                            trip={trip} 
                        />
                    ))
                ) : (
                    <div className="col-span-full text-center py-10">
                        <p className="text-gray-500 text-lg">
                            No trips found. Create your first trip plan!
                        </p>
                        <button
                            onClick={() => navigate('/create-trip')}
                            className="mt-4 text-blue-500 hover:text-blue-600 font-medium"
                        >
                            Create New Trip
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

export default MyTrips;