import { corsHeaders } from '../_shared/cors.ts'
import { Friendship } from '../_shared/types.ts'

/**
 * Handles responding to a friend request (accept or reject)
 * The api signature is:
 * {
 *  "friendship_id": "string",
 *  "response": "string" -- accept or reject
 * }
 */
export async function handleRespondToRequest(req: Request, supabase, user) {
  try {
    // Parse request body
    const { friendship_id, response } = await req.json()
    
    // Validate input
    if (!friendship_id) {
      throw new Error('friendship_id is required')
    }
    
    if (!response || (response !== 'accept' && response !== 'reject')) {
      throw new Error('response must be either "accept" or "reject"')
    }
    
    // Verify the friendship exists and user is the receiver -- i dont really need to do this since the db policy handles it but we dont care about extra queries rn
    const { data: friendship, error: fetchError } = await supabase
      .from('friendships')
      .select('*')
      .eq('id', friendship_id)
      .eq('receiver_id', user.id)
      .eq('status', 'pending')
      .single()
    
    if (fetchError || !friendship) {
      throw new Error('Friend request not found or you are not authorized to respond to it')
    }

    console.log('friendship', friendship)

    // Update the friendship status based on the response
    const newStatus = response === 'accept' ? 'accepted' : 'rejected'
    
    const { data: updatedFriendship, error: updateError } = await supabase
      .from('friendships')
      .update({ 
        status: newStatus,
        updated_at: new Date().toISOString()
      })
      .eq('id', friendship_id)
      .select()
      .single()
    
    if (updateError) {
      throw new Error(updateError.message)
    }
    
    // Return the updated friendship with requester profile
    const result = {
      ...updatedFriendship,
    }

    console.log('new friend result', result)
    
    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  } catch (error) {
    console.error('Error in respond-to-request handler:', error)
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
} 