"use server"

import { revalidatePath } from "next/cache";
import { getDbUserId } from "./user.actions"
import prisma from "@/lib/prisma";

export async function createPost(content : string, image : string) {
    try{
        const userId = await getDbUserId();

        if(!userId) return;

        const post = await prisma.post.create({
            data: {
                content,
                image,
                authorId: userId
            }
        })
        revalidatePath("/") //purge the cache from the home page
        return { success : true, post}
    } catch(error){
        console.error("Failed to create post:", error);
        return {success : false, error: "Failed to create post"};
    }
}


export async function getPost() {

    try{
        const posts = await prisma.post.findMany({
            orderBy:{
                createdAt:"desc"
            },
            include:{
                author:{
                    select:{
                        id: true,
                        name: true,
                        image: true,
                        username: true
                    }
                },
                comments:{
                    include:{
                        author: {
                            select:{
                                id: true,
                                username: true,
                                image: true,
                                name: true
                            }
                        }
                    },
                    orderBy: {
                        createdAt: "asc"
                    }
                },
                likes:{
                    select:{
                        userId: true
                    }
                },
                _count:{
                    select:{
                        likes: true,
                        comments: true
                    }
                }
            }
        })

        return posts
    }catch(error){
        console.log("Error in get posts", error)
        throw new Error("Failed to fetch posts");
        
    }
}

export async function toggleLike(postId: string) {

    try{
        const userId = await getDbUserId();

        if(!userId) return;

        //check if like exist
        const existingLike = await prisma.like.findUnique({
            where:{
                userId_postId:{
                    userId,
                    postId
                }
            }
        });

        const post = await prisma.post.findUnique({
            where:{id: postId},
            select: {authorId: true}
        });

        if(!post) throw new Error("Post not found");

        if(existingLike){
            //if like exists we are going to unlike
            await prisma.like.delete({
                where:{
                    userId_postId:{
                        userId,
                        postId
                    }
                }
            })
        } else {
            //like and create notification (only if liking someone elses post)
            await prisma.$transaction([
                prisma.like.create({
                    data:{
                        userId,
                        postId
                    }
                }),
                ...(post.authorId !== userId  //if not the owner of the post we can create a notification
                    ? [
                        prisma.notification.create({
                            data:{
                                type: "Like",
                                userId: post.authorId, //recipient (post author)
                                creatorId: userId, //person who liked 
                                postId,
                            }
                        })
                    ] : []
                )
            ])
        }


        revalidatePath("/")
        return { success : true}

    }catch(error){
        console.error("Failed to toggle like:", error)
        return { success: false, error: "Failed to toggle like"}
    }
    
}


export async function createComment(postId: string, content: string) {
    try{

        const userId = await getDbUserId()
        if(!userId) return;

        if(!content) throw new Error("Content is required");

        const post = await prisma.post.findUnique({
            where: {id: postId},
            select:{authorId: true}
        })

        if(!post) throw new Error("Post not found")
        
        //create comment and notification in a transaction
        const [comment] = await prisma.$transaction(async (tx) => {
            //create comment first
            const newComment = await tx.comment.create({
                data : {
                    content,
                    authorId : userId,
                    postId
                }
            });
            
            //create notification if commenting on someone elses post
            if(post.authorId !== userId){
                await tx.notification.create({
                    data:{
                        type: "Comment",
                        userId: post.authorId,
                        creatorId: userId,
                        postId,
                        commentId: newComment.id
                    }
                })
            }

            return [newComment]


        })
        revalidatePath("/")
        return { success: true, comment }

    } catch(error){
        console.error("Failed to create comment", error)
        return { success: false, error: "Failed to create comment"}
    }
}

export async function deletePost(postId : string) {
    try{
        const userId = await getDbUserId();

        const post = await prisma.post.findUnique({
            where:{id: postId},
            select:{authorId: true}
        })

        if(!post) throw new Error("Post not found");

        if(post.authorId !== userId) throw new Error("Unauthorized - no delete permission"); //cannot delete a pst that is not yours

        await prisma.post.delete({
            where:{
                id: postId
            }
        })
        
        revalidatePath("/"); //purge the cache
        return {success: true}
        

    } catch(error){
        console.error("Failed to delete post:", console.error);
        return {success: false, error : "Failed to delete post"}
    }
}

