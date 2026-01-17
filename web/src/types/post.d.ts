// src/types/post.ts
export interface Post {
    _id: string;
    application_status?: string;
    is_active?: boolean;
    title: string;
    // Add other fields as needed
}