import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { post } from '../../api/apiService';
import { ErrorAlert, SuccessAlert } from '../../config/common';

// Define types
interface Post {
    post_id: string;
    title: string;
    content: string;
    status: number;
    created_at: string;
    updated_at: string;
}

interface PaginatedPosts {
    items: Post[];
    totalCount: number;
    currentRowCount: number;
}

interface PostState {
    posts: PaginatedPosts;
    createPost: { data: any, error: string | null };
    updatePost: { data: any, error: string | null };
    deletePost: { data: any, error: string | null };
    applyJob: { data: any, error: string | null };
    postDetails: { data: any, error: string | null };
    postBlockUnblock: { data: any, error: string | null };
    isLoading: boolean;
    isActionDisabled: boolean;
    loading: boolean;
    error: null;
}

// Initial state
const initialState: PostState = {
    posts: { items: [], totalCount: 0, currentRowCount: 0 }, // Updated    
    createPost: { data: null, error: null },
    updatePost: { data: null, error: null },
    deletePost: { data: null, error: null },
    applyJob: { data: null, error: null },
    postDetails: { data: null, error: null },
    postBlockUnblock: { data: null, error: null },
    isLoading: false,
    isActionDisabled: false,
    loading: false,
    error: null
};


// Async thunks
export const getPosts = createAsyncThunk(
    'post/getPosts',
    async (data: any, { rejectWithValue }) => {
        try {
            const response: any = await post.getPosts(data);
            if (response.code === 1) {
                return response.data;
            }
            return rejectWithValue(response.message || 'Failed to fetch posts');
        } catch (error) {
            return rejectWithValue('An error occurred while fetching posts');
        }
    }
);

export const createPost = createAsyncThunk(
    'post/createPost',
    async (postData: Post, { rejectWithValue }) => {
        try {
            const response: any = await post.createPost(postData);

            if (response.code !== 1) {
                // Safe controlled throw
                throw new Error(response.message);
            }

            return response
        } catch (error: any) {
            // Handle both API errors and business logic errors
            return rejectWithValue({
                message: error.message || 'Oops! Something went wrong',
                code: error.code || 0
            });
        }
    }
);


export const applyJob = createAsyncThunk(
    'post/applyJob',
    async (postData: Partial<Post>, { rejectWithValue }) => {
        try {
            const response: any = await post.applyJob(postData);
            if (response.code === 1) {
                SuccessAlert(response.message);
                return response;
            }
            return rejectWithValue(response.message || 'Failed to apply job');
        } catch (error) {
            return rejectWithValue('An error occurred while applying job');
        }
    }
);

export const getPostDetails = createAsyncThunk(
    'post/getPostDetails',
    async (postData: Partial<Post>, { rejectWithValue }) => {
        try {
            const response: any = await post.getPostDetails(postData);
            if (response.code === 1) {
                return response.data;
            }
            return rejectWithValue(response.message || 'Failed to get post details');
        } catch (error) {
            return rejectWithValue('An error occurred while getting post details');
        }
    }
);

export const updatePost = createAsyncThunk(
    'post/updatePost',
    async (postData: Partial<Post>, { rejectWithValue }) => {
        try {
            const response: any = await post.editPost(postData);
            if (response.code === 1) {
                SuccessAlert(response.message);
                return response;
            }
            return rejectWithValue(response.message || 'Failed to update post');
        } catch (error) {
            return rejectWithValue('An error occurred while updating post');
        }
    }
);

export const deletePost = createAsyncThunk(
    'post/deletePost',
    async (postData: Partial<Post>, { rejectWithValue }) => {
        try {
            const response: any = await post.deletePost(postData);
            if (response.code === 1) {
                // SuccessAlert(response.message);
                return response;
            }
            return rejectWithValue(response.message || 'Failed to delete post');
        } catch (error) {
            return rejectWithValue('An error occurred while deleting post');
        }
    }
);

export const blockUnblockPost = createAsyncThunk(
    'post/blockUnblockPost',
    async (postData: Partial<Post>, { rejectWithValue }) => {
        try {
            const response: any = await post.blockUnblockPost(postData);
            if (response.code === 1) {
                return response;
            }
            return rejectWithValue(response.message || 'Failed to block post');
        } catch (error) {
            return rejectWithValue('An error occurred while blocking post');
        }
    }
);

// Slice
const postSlice = createSlice({
    name: 'post',
    initialState,
    reducers: {
        setLoader: (state, action) => {
            state.isLoading = action.payload;
        },
        setActionDisabled: (state, action) => {
            state.isActionDisabled = action.payload;
        },
    },
    extraReducers: (builder) => {
        builder
            // Get Posts
            .addCase(getPosts.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getPosts.fulfilled, (state, action) => {
                state.loading = false;
                state.posts = action.payload;
                state.error = null;
            })
            .addCase(getPosts.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as null;
            })
            // Create Post
            .addCase(createPost.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createPost.fulfilled, (state, action) => {
                state.loading = false;
                state.error = null;
            })
            .addCase(createPost.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as null;
            })
            // Update Post
            .addCase(updatePost.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updatePost.fulfilled, (state, action) => {
                state.loading = false;
                state.error = null;
            })
            .addCase(updatePost.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as null;
            })
            // Delete Post
            .addCase(deletePost.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(deletePost.fulfilled, (state, action) => {
                state.loading = false;
                state.error = null;
            })
            .addCase(deletePost.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as null;
            })

            // Apply Job
            .addCase(applyJob.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(applyJob.fulfilled, (state, action) => {
                state.loading = false;
                state.error = null;
            })
            .addCase(applyJob.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as null;
            })

            // Get Post Details
            .addCase(getPostDetails.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getPostDetails.fulfilled, (state, action) => {
                state.loading = false;
                state.postDetails = action.payload;
                state.error = null;
            })
            .addCase(getPostDetails.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as null;
            })

            // Block Unblock Post
            .addCase(blockUnblockPost.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(blockUnblockPost.fulfilled, (state, action) => {
                state.loading = false;
                state.postBlockUnblock = action.payload;
                state.error = null;
            })
            .addCase(blockUnblockPost.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as null;
            });
    }
});

export const { setLoader, setActionDisabled } = postSlice.actions;
export default postSlice.reducer;
