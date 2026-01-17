import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { auth } from '../../api/apiService';
import { ErrorAlert, removeSessionStorageData, setSessionStorageData, SuccessAlert } from '../../config/common';

// Define types

interface AuthState {
    updateProfile: { data: any, error: string | null };
    loading: boolean;
    error: null;
}

// Initial state
const initialState: AuthState = {
    updateProfile: { data: null, error: null },
    loading: false,
    error: null
};


export const updateProfile = createAsyncThunk(
    'auth/updateProfile',
    async (data: any, { rejectWithValue }) => {
        try {
            const response: any = await auth.editProfile(data);
            if (response.code === 1) {
                SuccessAlert(response.message);
                return response;
            }
            return rejectWithValue(response.message || 'Update profile failed');
        } catch (error) {
            return rejectWithValue('An error occurred during update profile');
        }
    }
);


// Slice
const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            // Update Profile
            .addCase(updateProfile.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateProfile.fulfilled, (state, action) => {
                state.loading = false;
                state.error = null;
            })
            .addCase(updateProfile.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as null;
            });
    }
});

export default authSlice.reducer;
