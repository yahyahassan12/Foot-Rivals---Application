# Database Setup Guide for Foot Rivals App

## Overview
This guide will help you recreate your Supabase database schema after it was deleted.

## Prerequisites
- A Supabase account and project
- Access to your Supabase project's SQL Editor

## Step-by-Step Setup

### 1. Access Supabase SQL Editor
1. Go to your Supabase project dashboard: https://app.supabase.com
2. Navigate to **SQL Editor** in the left sidebar
3. Click **New Query**

### 2. Run the Schema SQL
1. Open the file `supabase_schema.sql` in this directory
2. Copy the entire contents of the file
3. Paste it into the Supabase SQL Editor
4. Click **Run** (or press `Ctrl+Enter` / `Cmd+Enter`)

### 3. Verify Tables Were Created
After running the SQL, verify the tables exist:

1. Go to **Table Editor** in the left sidebar
2. You should see the following tables:
   - `profiles` - User profile information
   - `bookings` - Pitch booking records
   - `messages` - Chat messages for bookings

### 4. Verify Row Level Security (RLS)
The schema automatically sets up Row Level Security policies. Verify they're active:

1. In the **Table Editor**, click on each table
2. Check that **RLS** is enabled (toggle should be ON)

### 5. Test the Connection
The app uses Supabase Auth, which is automatically enabled in Supabase. To test:

1. Make sure your `supabase.ts` file has the correct credentials:
   - URL: `https://ydpkkwqxubgmqyygbfbu.supabase.co`
   - Anon Key: (check your Supabase project settings)

2. Update the anon key in `foot/app/lib/supabase.ts` if needed

## Database Schema Details

### Tables Created

#### 1. `profiles`
Extends user authentication with profile data:
- `id` - UUID (references auth.users)
- `name` - User's display name
- `email` - User's email
- `avatar_url` - Optional avatar image URL
- `created_at` - Timestamp
- `updated_at` - Auto-updated timestamp

#### 2. `bookings`
Stores pitch booking information:
- `id` - UUID primary key
- `user_id` - References the user who created the booking
- `pitch_id` - The pitch identifier
- `pitch_name` - Name of the pitch
- `date` - Booking date
- `time` - Booking time
- `duration` - Duration in hours
- `status` - 'upcoming', 'completed', or 'cancelled'
- `is_public` - Whether other players can join
- `player_count` - Current player count
- `max_players` - Maximum players allowed
- `joined_players` - JSON array of joined players
- `rating` - Optional rating (1-5)
- `has_rated` - Whether the booking has been rated
- `host_name` - Name of the booking host
- Timestamps

#### 3. `messages`
Stores chat messages for bookings:
- `id` - UUID primary key
- `booking_id` - References the booking
- `user_id` - References the message author
- `user_name` - Display name of the author
- `text` - Message content
- `created_at` - Timestamp

### Security Features

1. **Row Level Security (RLS)** - Enabled on all tables
2. **Policies**:
   - Users can view their own and public data
   - Users can only create/update/delete their own records
   - Messages are only visible to booking participants

### Automatic Features

1. **Auto Profile Creation** - When a user signs up, a profile is automatically created
2. **Auto Timestamps** - `updated_at` fields are automatically updated on record changes
3. **Cascade Deletes** - Deleting a user automatically deletes their bookings and messages

## Troubleshooting

### Error: "relation already exists"
If you see this error, the tables might already exist. You can either:
1. Drop existing tables first (⚠️ This will delete all data):
   ```sql
   DROP TABLE IF EXISTS messages CASCADE;
   DROP TABLE IF EXISTS bookings CASCADE;
   DROP TABLE IF EXISTS profiles CASCADE;
   ```
2. Or modify the SQL to use `CREATE TABLE IF NOT EXISTS` (already included)

### Error: "permission denied"
Make sure you're running the SQL as a user with appropriate permissions (usually the project owner).

### Auth Users Table
The `auth.users` table is automatically managed by Supabase Auth. You don't need to create it manually.

## Next Steps

After setting up the database:

1. **Update App Code** (Optional): The current app uses AsyncStorage for local data. To migrate to Supabase:
   - Update `BookingContext.tsx` to use Supabase queries
   - Update `ChatContext.tsx` to use Supabase real-time subscriptions
   - This will enable cloud sync across devices

2. **Test Authentication**:
   - Try signing up a new user
   - Check that a profile is created automatically
   - Try logging in

3. **Test Bookings**:
   - Create a test booking
   - Verify it appears in the `bookings` table

## Additional Configuration

### Enable Real-time (Optional)
To enable real-time chat updates:

1. Go to **Database** → **Replication**
2. Enable replication for:
   - `messages` table
   - `bookings` table (optional, for live booking updates)

### Storage (Optional)
If you want to add avatar uploads:

1. Go to **Storage** in Supabase
2. Create a bucket named `avatars`
3. Set it to public or configure proper RLS policies

## Support

If you encounter issues:
1. Check the Supabase logs in **Logs** → **Postgres Logs**
2. Verify your RLS policies are correctly set
3. Check that your Supabase credentials in the app are correct

---

**Note**: The current app implementation uses AsyncStorage for local storage. The database schema provided here is ready for when you want to migrate to cloud storage for better multi-device support and data persistence.

