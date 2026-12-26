import { SignInButton, Show, UserButton } from "@clerk/nextjs";
import { Button } from '@/components/ui/button'
import ModeToggle from "@/components/ModeToggle";
import prisma from "@/lib/prisma";


export default async function Home() {

  

  return (
    <div className="m-4">
      home page content
    </div>
  );
}
