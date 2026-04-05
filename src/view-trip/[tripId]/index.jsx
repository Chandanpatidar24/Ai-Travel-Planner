import { db } from '@/service/firebaseConfig';
import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc } from "firebase/firestore";
import { toast } from 'sonner';
import InfoSection from '../components/InfoSection';
import Hotels from '../components/Hotels';
import PlacesToVisit from '../components/PlacesToVisit';
import Footer from '../components/Footer';
import { AiOutlineLoading3Quarters } from "react-icons/ai";

function Viewtrip() {
    const { tripId } = useParams();
    const navigate = useNavigate();
    const [trip, setTrip] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (tripId) {
            GetTripData();
        }
    }, [tripId]);

    const GetTripData = async () => {
        try {
            setLoading(true);
            setError(null);
            
            const docRef = doc(db, 'AITrips', tripId);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                const tripData = docSnap.data();
                // Validate trip data structure
                if (!tripData.tripData || !tripData.userSelection) {
                    throw new Error('Invalid trip data structure');
                }
                setTrip(tripData);
            } else {
                setError('Trip not found');
                toast.error('Trip not found');
                navigate('/my-trips');
            }
        } catch (error) {
            console.error('Error fetching trip:', error);
            setError(error.message);
            toast.error('Failed to load trip details');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <AiOutlineLoading3Quarters className="h-12 w-12 animate-spin text-blue-500" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen">
                <p className="text-red-500 text-lg mb-4">{error}</p>
                <button
                    onClick={() => navigate('/my-trips')}
                    className="text-blue-500 hover:text-blue-600"
                >
                    Back to My Trips
                </button>
            </div>
        );
    }

    if (!trip) {
        return null;
    }

    return (
        <div className='px-5 py-8 md:px-10 lg:px-20 xl:px-32 max-w-7xl mx-auto'>
            {/* Information Section */}
            <InfoSection trip={trip} />

            {/* Recommended Hotels */}
            <Hotels trip={trip} />

            {/* Daily Plan */}
            <PlacesToVisit trip={trip} />

            {/* Footer */}
            <Footer trip={trip} />
        </div>
    );
}

export default Viewtrip;