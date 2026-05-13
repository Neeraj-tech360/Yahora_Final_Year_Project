// backend/src/modules/messages/messages.controller.js
import { supabase } from '../../config/supabaseClient.js';



// 3. Send a Message
export const sendMessage = async (req, res) => {
    try {
        const { sender_id, receiver_id, product_id, content } = req.body;

        // Fetch university_id to strictly enforce campus isolation
        const { data: user, error: userError } = await supabase
            .from('users')
            .select('university_id')
            .eq('id', sender_id)
            .single();

        if (userError || !user) throw new Error('User not found.');

        const { data: message, error } = await supabase
            .from('messages')
            .insert([{
                sender_id,
                receiver_id,
                product_id,
                university_id: user.university_id,
                content,
                is_read: false
            }])
            .select()
            .single();

        if (error) throw error;

        res.status(201).json({ message });
    } catch (error) {
        console.error('Send Message Error:', error);
        res.status(500).json({ error: 'Failed to send message.' });
    }
};

// 4. Mark Messages as Read
export const markAsRead = async (req, res) => {
    try {
        const { userId, contactId, productId } = req.body;
        const { error } = await supabase
            .from('messages')
            .update({ is_read: true, is_delivered: true }) // <-- added is_delivered: true
            .eq('receiver_id', userId)
            .eq('sender_id', contactId)
            .eq('product_id', productId)
            .eq('is_read', false);

        if (error) throw error;
        res.status(200).json({ success: true });
    } catch (error) {
        console.error('Mark as Read Error:', error);
        res.status(500).json({ error: 'Failed to update read status.' });
    }
};

export const markAsDelivered = async (req, res) => {
    try {
        const { userId } = req.body;
        // Marks all messages sent TO this user as delivered (because they just opened the app)
        const { error } = await supabase
            .from('messages')
            .update({ is_delivered: true })
            .eq('receiver_id', userId)
            .eq('is_delivered', false);

        if (error) throw error;
        res.status(200).json({ success: true });
    } catch (error) {
        console.error('Mark as Delivered Error:', error);
        res.status(500).json({ error: 'Failed to update delivery status.' });
    }
};