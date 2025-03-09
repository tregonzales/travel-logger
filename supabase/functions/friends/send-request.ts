import { corsHeaders } from '../_shared/cors.ts'
import { Friendship } from '../_shared/types.ts'

/**
 * Handles sending a friend request to another user
 * The api signature is:
 * {
 *  "receiver_username": "string"
 * }
 */
export async function handleSendRequest(req: Request, supabase, user) {
  try {
    // Parse request body
    const { receiver_username } = await req.json()
    
    // Validate input
    if (!receiver_username) {
      throw new Error('receiver_username is required')
    }

    // Check if receiver exists by username submitted for the friend request
    const { data: receiver, error: receiverError } = await supabase
      .from('profiles')
      .select('id')
      .eq('username', receiver_username)
      .single()
    
    // Prevent sending request to self

    // set our friend request receiver
    const receiver_id = receiver.id

    if (receiver_id === user.id) {
      throw new Error('Cannot send friend request to yourself')
    }
    
    if (receiverError || !receiver) {
      throw new Error('User not found')
    }
    
    // Check if friendship already exists 
    const { data: existingFriendships, error: existingError } = await supabase
      .from('friendships')
      .select('*')
      .or(`and(requester_id.eq.${user.id},receiver_id.eq.${receiver_id}),and(requester_id.eq.${receiver_id},receiver_id.eq.${user.id})`)

    console.log('existingFriendships', existingFriendships)
    
      // handle db error once constraint is added for requester and receiver are there
    if (existingError) {
      throw new Error(existingError.message)
    }
    
    if (existingFriendships && existingFriendships.length > 0) {
      const friendship = existingFriendships[0]
      
      // If there's already an accepted friendship
      if (friendship.status === 'accepted') {
        throw new Error('You are already friends with this user')
      }
      
      // If there's a pending request from the receiver to the user
      if (friendship.status === 'pending' && friendship.requester_id === receiver_id) {
        throw new Error('This user has already sent you a friend request')
      }
      
      // If there's a pending request from the user to the receiver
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
        receiver_id: receiver_id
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