import { supabase } from '../../config/supabaseClient.js';

// 1. Request OTP
export const requestOtp = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ error: 'Email is required' });
        }

        // Extract the domain (e.g., from 'student@iiitk.ac.in' -> 'iiitk.ac.in')
        const domain = email.split('@')[1];
        if (!domain) {
            return res.status(400).json({ error: 'Invalid email format' });
        }

        // Check if the domain exists in our universities table
        const { data: university, error: uniError } = await supabase
            .from('universities')
            .select('id, name')
            .eq('domain', domain)
            .single();

        if (uniError || !university) {
            return res.status(403).json({ 
                error: 'Unauthorized Domain. Yahora is not yet available at your university.' 
            });
        }

        // If domain is valid, tell Supabase to send the OTP
        const { data, error } = await supabase.auth.signInWithOtp({
            email: email,
            options: {
                shouldCreateUser: true, // Creates the user in auth.users if they are new
            }
        });

        if (error) throw error;

        res.status(200).json({ 
            message: 'OTP sent successfully!', 
            university: university.name 
        });

    } catch (error) {
        console.error('OTP Request Error:', error);
        res.status(500).json({ error: 'Internal server error while sending OTP.' });
    }
};

// 2. Verify OTP


// Onboarding Controller
// Inside backend/src/modules/auth/auth.controller.js

export const completeOnboarding = async (req, res) => {
    try {
        const { 
            userId, 
            full_name, 
            avatar_url, 
            qualification, 
            course_id, 
            year_of_study, 
            specialization_id, 
            bio 
        } = req.body;

        // 1. Validate the new mandatory fields
        if (!userId || !full_name || !qualification || !course_id || !year_of_study || !specialization_id) {
            return res.status(400).json({ 
                error: 'Missing required fields. Name, Qualification, Course, Year, and Specialization are mandatory.' 
            });
        }

        if (bio && bio.length > 250) {
            return res.status(400).json({ error: 'Bio must be 250 characters or less.' });
        }

        // 2. Update the user record in Supabase
        const { data: updatedUser, error: updateError } = await supabase
            .from('users')
            .update({
                full_name,
                avatar_url: avatar_url || null,
                qualification, // Frontend string (e.g., 'Graduation')
                course_id,     // UUID from the database
                year_of_study, // Frontend string (e.g., '3rd year')
                specialization_id, // UUID from the database
                bio: bio || null,
                is_profile_complete: true
            })
            .eq('id', userId)
            .select()
            .single();

        if (updateError) throw updateError;

        res.status(200).json({
            message: 'Profile completed successfully!',
            userProfile: updatedUser
        });

    } catch (error) {
        console.error('Onboarding Error:', error);
        res.status(500).json({ error: 'Internal server error during onboarding.' });
    }
};