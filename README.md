Set up

Main needs:
1. Docker
2. supabase cli
3. npm and all that
4. clone repo and run npm install to resolve all the package stuff (i forget if its npm install but just google how to clone a react js project)

Local dev setup:
1. Add environment file "env.local" to the react front end directory (travel-logger/travel-logger). This should follow what .env.example looks like. Our env.local should have the local supabase info:
VITE_SUPABASE_URL: "http://127.0.0.1:54321"
VITE_SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0"
VITE_FUNCTION_URL: "http://127.0.0.1:54321/functions/v1"

2. Supabase needs a .env file as well IN THE FUNCTIONS FOLDER. The .env file in supabase only needs GOOGLE_MAPS_API_KEY=<KEY> and nothing else. It goes in the supabase directory (travel-logger/supabase). There is also an env.local in the root directory and tbh idk which one it uses. Im pretty sure it just uses the .env file

3. Start the back: Run the docker desktop and run 'supabase start' in terminal from the project level directory (/travel-logger). This is because it FINDS the supabase subdirectory in the project and then runs the local sim of the services
4. Start the front-end: npm run dev


Providers:
- supabase backend
- Vercel front end deployments
- Square space domains
- Resend for emails
