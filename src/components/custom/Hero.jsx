import React from 'react'
import { Button } from '../ui/button'
import { Link } from 'react-router-dom'

function Hero() {
  return (
    <div className='flex flex-col items-center gap-9 px-5 py-10 sm:px-8 lg:px-20 xl:px-32 max-w-7xl mx-auto'>
      <h1 className='font-extrabold text-3xl sm:text-4xl md:text-5xl text-center leading-tight'>
        <span className='text-[#f56551]'>Discover Your Next Adventure with AI: </span>
        Personalized Itineraries at Your Fingertips
      </h1>

      <p className='text-base sm:text-lg text-gray-500 text-center max-w-3xl'>Your personal trip planner and travel curator, creating custom itineraries tailored to your interests and budget.</p>

      <Link to={'/create-trip'}><Button>Get Started, It's free</Button></Link>

      <img src="/landing.png" alt="Travel planning illustration" className='w-full max-w-3xl h-auto rounded-3xl shadow-xl' />
    </div>
  )
}

export default Hero