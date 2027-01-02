import { getProfileByUsername, getUserLikedPosts, getUserPosts, isFollowing } from '@/actions/profile.action';
import { notFound } from 'next/navigation';
import { title } from 'process';
import React from 'react'
import ProfilePageClient from './ProfilePageClient';

//dynamic function
export async function generateMetadata({ params } : { params : Promise<{ username : string}> }) {

  const { username } = await params
  const user = await getProfileByUsername(username)
  if(!user) return

  return {
    title : `${user.name ?? user.username}`,
    description : user.bio || `Check out ${user.username}'s profile`
  }
}


const ProfilePageServer = async ({
  params,
}: {
  params: Promise<{ username: string }>;
}) => {

      const { username } = await params;
      const user = await getProfileByUsername(username);

      if(!user) notFound(); //next js in built function 
        
      const [posts, likedPosts, isCurrentFollowing] = await Promise.all([
        getUserPosts(user.id),
        getUserLikedPosts(user.id),
        isFollowing(user.id)
      ]);
      
      
      return <ProfilePageClient 
                user={user}
                posts={posts}
                likedPosts={likedPosts}
                isFollowing={isCurrentFollowing}
              />
}


export default ProfilePageServer;
