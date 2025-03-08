import { corsHeaders } from '../_shared/cors.ts'
import { FriendshipResponse } from '../_shared/types.ts'

/**
 * Handles retrieving a user's friends and pending friend requests
 */
export async function handleGetFriends(req: Request, supabase, user) {
  try {
    const { data: friendships, error } = await supabase
      .from('friendships')
      .select(`*`)
      .or(`requester_id.eq.${user.id},receiver_id.eq.${user.id}`)
      .order('requested_at', { ascending: false })

    if (error) {
      throw new Error(error.message)
    }
    
    // Process the results to categorize friendships
    const result = {
      friends: [],
      incoming_requests: [],
      outgoing_requests: []
    }
    
    friendships.forEach(friendship => {
      // Determine if the user is the requester or addressee
      const isRequester = friendship.requester_id === user

      //get the other user's username, if there is no username just use the user id
      let otherUsername = isRequester ? supabase.from('profiles').select('username').eq('id', friendship.receiver_id).single() 
      : supabase.from('profiles').select('username').eq('id', friendship.requester_id).single()

      if (otherUsername === null) {
        otherUsername = isRequester ? friendship.receiver_id : friendship.requester_id
      }

      // Categorize based on status and direction
      if (friendship.status === 'accepted') {
        result.friends.push({...friendship, other_username: otherUsername})
      } else if (friendship.status === 'pending') {
        if (isRequester) {
          result.outgoing_requests.push({...friendship, other_username: otherUsername})
        } else {
          result.incoming_requests.push({...friendship, other_username: otherUsername})
        }
      }
      //ignore rejected friendships
    })
    
    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  } catch (error) {
    console.error('Error in get-friends handler:', error)
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
} 