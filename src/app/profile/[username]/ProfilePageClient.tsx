"use client"

import { getProfileByUsername, getUserPosts, updateProfile } from '@/actions/profile.action'
import { toggleFollow } from '@/actions/user.actions'
import { useUser } from '@clerk/nextjs'
import { format } from 'date-fns'
import React, { useState } from 'react'
import toast from 'react-hot-toast'


type User = Awaited<ReturnType<typeof getProfileByUsername>>
type Posts = Awaited<ReturnType<typeof getUserPosts>>


interface ProfilePageClientProps {
    user : NonNullable<User>
    posts : Posts
    likedPosts : Posts
    isFollowing : Boolean
}


const ProfilePageClient = ({isFollowing : initialIsFollowing, likedPosts, posts, user} : ProfilePageClientProps) => {

    const {user : currentUser} = useUser();
    const [showEditDialog, setShowEditDialog] = useState(false)
    const [isFollowing, setIsFollowing] = useState(initialIsFollowing)
    const [isUpdatingFollow, setIsUpdatingFollow] = useState(false)


    const [editForm, setEditForm] = useState({
        name : user.name || "",
        bio : user.bio || "",
        location : user.location || "",
        website : user.website || ""
    });


    //handle submit function
    const handleSubmit = async () => {
        const formData = new FormData();

        Object.entries(editForm).forEach(([Key, value]) => {
            formData.append(Key, value)
        });

        const result = await updateProfile(formData)

        if(result.success){
            setShowEditDialog(false)
            toast.success("Profile updated successfully")
        }
    }

    //handle Follow function 
    const handleFollow = async () => {
        if(!currentUser) return 

        try {
            setIsUpdatingFollow(true)
            await toggleFollow(user.id)
            setIsFollowing(!isFollowing)
        } catch (error) {
            toast.error("Failed to update follow status")

        } finally {
            setIsUpdatingFollow(false)
        }
    }


    const isOwnProfile = 
                    currentUser?.username === user.username ||
                    currentUser?.emailAddresses[0].emailAddress.split("@")[0] === user.username

    const formattedDate = format(new Date(user.createdAt), "MMMM yyyy")

  return (
    <div>ProfilePageClient</div>
  )
}

export default ProfilePageClient