import  Link  from 'next/link'
import React from 'react'
import DesktopNavBar from './DesktopNavBar'
import MobileNavBar from './MobileNavBar'
import { currentUser } from '@clerk/nextjs/server'
import { syncUser } from '@/actions/user.actions'

async function NavBar() {
    
    const user = await currentUser()

    if(user) await syncUser(); //POST request to sync user data with the database if the user is logged in

  return (
    <nav className="sticky top-0 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 z-50">
        <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-center justify-between h-16">
                <div className='flex items-center'>
                    <Link href="/" className="text-xl font-bold text-primary font-mono tracking-wider">
                    Socially
                    </Link>
                </div>


                <DesktopNavBar/>
                <MobileNavBar/>

            </div>
        </div>
    </nav>
  )
}

export default NavBar