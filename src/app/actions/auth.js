'use server';

import { supabase } from '@/lib/supabase';

/**
 * Verifies the admin password against the database.
 * @param {string} password - The password entered by the user.
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export async function verifyAdminPassword(password) {
    try {
        if (!supabase.isConfigured) {
            return { success: false, error: 'Database not connected' };
        }

        // In a real production app, we would use bcrypt.compare here.
        // For this specific request, we check against the admin_auth table.
        const { data, error } = await supabase
            .from('admin_auth')
            .select('password_text')
            .limit(1)
            .single();

        if (error) {
            console.error('Auth Error:', error);
            return { success: false, error: 'Authentication failed' };
        }

        if (data && data.password_text === password) {
            return { success: true };
        }

        return { success: false, error: 'Access Denied' };
    } catch (err) {
        console.error('Unexpected Auth Error:', err);
        return { success: false, error: 'An unexpected error occurred' };
    }
}
