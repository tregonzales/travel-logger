import { corsHeaders } from '../_shared/cors.ts'
import { Friendship } from '../_shared/types.ts'

/**
 * Handles sending a friend request to another user
 */
export async function handleSendRequest(req: Request, supabase, user) {
  try {
    // Parse request body
    const { receiver_id } = await req.json()
    
    // Validate input
    if (!receiver_id) {
      throw new Error('receiver_id is required')
    }
    
    // Prevent sending request to self
    if (receiver_id === user.id) {
      throw new Error('Cannot send friend request to yourself')
    }
    
    // Check if addressee exists
    const { data: addressee, error: addresseeError } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', receiver_id)
      .single()
    
    if (addresseeError || !addressee) {
      throw new Error('User not found')
    }
    
    // Check if friendship already exists -- Delete after we make the unique constraint on the receiver_id and requester_id
    const { data: existingFriendships, error: existingError } = await supabase
      .from('friendships')
      .select('*')
      .or(`and(requester_id.eq.${user.id},receiver_id.eq.${receiver_id}),and(requester_id.eq.${receiver_id},receiver_id.eq.${user.id})`)
    
    if (existingError) {
      throw new Error(existingError.message)
    }
    
    if (existingFriendships && existingFriendships.length > 0) {
      const friendship = existingFriendships[0]
      
      // If there's already an accepted friendship
      if (friendship.status === 'accepted') {
        throw new Error('You are already friends with this user')
      }
      
      // If there's a pending request from the addressee to the user
      if (friendship.status === 'pending' && friendship.requester_id === receiver_id) {
        throw new Error('This user has already sent you a friend request')
      }
      
      // If there's a pending request from the user to the addressee
      if (friendship.status === 'pending' && friendship.requester_id === user.id) {
        throw new Error('You have already sent a friend request to this user')
      }
      
      // If the request was previously rejected, allow sending a new one
      if (friendship.status === 'rejected') {
        // Update the existing friendship to pending
        const { data: updatedFriendship, error: updateError } = await supabase
          .from('friendships')
          .update({
            requester_id: user.id,
            receiver_id: receiver_id,
            status: 'pending',
            updated_at: new Date().toISOString()
          })
          .eq('id', friendship.id)
          .select()
          .single()
        
        if (updateError) {
          throw new Error(updateError.message)
        }
        
        return new Response(JSON.stringify(updatedFriendship), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })
      }
    }
    
    // Create a new friendship request
    const { data: newFriendship, error: insertError } = await supabase
      .from('friendships')
      .insert({
        requester_id: user.id,
        receiver_id: receiver_id,
        status: 'pending'
      })
      .select()
      .single()
    
    if (insertError) {
      throw new Error(insertError.message)
    }
    
    return new Response(JSON.stringify(newFriendship), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  } catch (error) {
    console.error('Error in send-request handler:', error)
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
} 