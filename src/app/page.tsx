import { SignInButton, Show, UserButton } from "@clerk/nextjs";
import { Button } from '@/components/ui/button'
import ModeToggle from "@/components/ModeToggle";

export default function Home() {
  return (
    <div>
      <Show when="signed-out">
          <SignInButton mode="modal">
            <Button>Sign in</Button>
          </SignInButton>
      </Show>
      <Show when="signed-in">
          <UserButton/>
      </Show>

      <ModeToggle />
    </div>
  );
}
