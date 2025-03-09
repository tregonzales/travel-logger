import { corsHeaders } from '../_shared/cors.ts'
import { FriendshipResponse } from '../_shared/types.ts'

/**
 * Handles retrieving a user's friends and pending friend requests
 */
export async function handleGetFriends(req: Request, supabase, user) {
  try {
    // First get all friendships
    const { data: friendships, error: friendshipsError } = await supabase
      .from('friendships')
      .select('*')
      .or(`requester_id.eq.${user.id},receiver_id.eq.${user.id}`)
      .order('created_at', { ascending: false })

    if (friendshipsError) {
      throw new Error(friendshipsError.message)
    }

    // Get the list of user IDs we need usernames for (excluding our own ID)
    const otherUserIds = friendships.map(friendship => 
      friendship.requester_id === user.id ? friendship.receiver_id : friendship.requester_id
    )

    // Get usernames for all these users in one query
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('id, username')
      .in('id', otherUserIds)

    if (profilesError) {
      throw new Error(profilesError.message)
    }

    // Create a map of user IDs to usernames for easy lookup
    const usernameMap = Object.fromEntries(
      profiles.map(profile => [profile.id, profile.username])
    )
    
    // Process the results to categorize friendships
    const result = {
      friends: [],
      incoming_requests: [],
      outgoing_requests: []
    }
    
    friendships.forEach(friendship => {
      const isRequester = friendship.requester_id === user.id
      const otherUserId = isRequester ? friendship.receiver_id : friendship.requester_id
      
      const enrichedFriendship = {
        ...friendship,
        other_username: usernameMap[otherUserId] || otherUserId
      }

      if (friendship.status === 'accepted') {
        result.friends.push(enrichedFriendship)
      } else if (friendship.status === 'pending') {
        if (isRequester) {
          result.outgoing_requests.push(enrichedFriendship)
        } else {
          result.incoming_requests.push(enrichedFriendship)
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