import { corsHeaders } from '../_shared/cors.ts'
import { FriendshipResponse, EnrichedFriendship } from '../_shared/types.ts'

/**
 * Handles retrieving a user's friends and pending friend requests
 */
export async function handleGetFriends(req: Request, supabase, user) {
  try {
    // Parse query parameters
    const url = new URL(req.url)
    const status = url.searchParams.get('status') // Optional filter by status
    
    // Base query to get all friendships where the user is involved
    let query = supabase
      .from('friendships')
      .select(`
        id,
        requester_id,
        addressee_id,
        status,
        created_at,
        updated_at,
        profiles_requester:requester_id(id, username, full_name, avatar_url),
        profiles_addressee:addressee_id(id, username, full_name, avatar_url)
      `)
      .or(`requester_id.eq.${user.id},addressee_id.eq.${user.id}`)
    
    // Apply status filter if provided
    if (status) {
      query = query.eq('status', status)
    }
    
    // Execute the query
    const { data: friendships, error } = await query.order('created_at', { ascending: false })
    
    if (error) {
      throw new Error(error.message)
    }
    
    // Process the results to categorize friendships
    const result = {
      friends: [],
      incoming_requests: [],
      outgoing_requests: [],
      rejected: []
    }
    
    friendships.forEach(friendship => {
      // Determine if the user is the requester or addressee
      const isRequester = friendship.requester_id === user

      // Categorize based on status and direction
      if (friendship.status === 'accepted') {
        result.friends.push(friendship)
      } else if (friendship.status === 'pending') {
        if (isRequester) {
          result.outgoing_requests.push(friendship)
        } else {
          result.incoming_requests.push(friendship)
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