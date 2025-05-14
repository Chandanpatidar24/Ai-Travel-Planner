import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import CreateTrip from './create-trip/index.jsx'
import Header from './components/custom/Header.jsx'
import { Toaster } from './components/ui/sonner.jsx'
import { GoogleOAuthProvider } from '@react-oauth/google';
import Viewtrip from './view-trip/[tripId]/index.jsx'
import MyTrips from './my-trips/index.jsx'

// Debug environment variables
console.log('Environment variables:', {
  VITE_GOOGLE_AUTH_CLIENT_ID: import.meta.env.VITE_GOOGLE_AUTH_CLIENT_ID,
  NODE_ENV: import.meta.env.NODE_ENV,
  MODE: import.meta.env.MODE
});

const clientId = import.meta.env.VITE_GOOGLE_AUTH_CLIENT_ID;

// Create a wrapper component that includes the Header
const Layout = ({ children }) => (
  <>
    <Header />
    {children}
  </>
);

const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <Layout>
        <App />
      </Layout>
    )
  },
  {
    path: '/create-trip',
    element: (
      <Layout>
        <CreateTrip />
      </Layout>
    )
  },
  {
    path: '/view-trip/:tripId',
    element: (
      <Layout>
        <Viewtrip />
      </Layout>
    )
  },
  {
    path: '/my-trips',
    element: (
      <Layout>
        <MyTrips />
      </Layout>
    )
  }
], {
  future: {
    v7_startTransition: true,
    v7_relativeSplatPath: true
  }
});

// Create a wrapper component to handle Google OAuth
const AppWrapper = () => {
  if (!clientId) {
    console.error('Google OAuth Client ID is missing. Please add VITE_GOOGLE_AUTH_CLIENT_ID to your .env file');
    return (
      <>
        <Toaster />
        <RouterProvider router={router} />
      </>
    );
  }

  return (
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_AUTH_CLIENT_ID}>
      <Toaster />
      <RouterProvider router={router} />
    </GoogleOAuthProvider>
  );
};

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AppWrapper />
  </React.StrictMode>,
)
