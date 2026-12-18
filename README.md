# rs-frames

## Admin authentication

For local development, create `server/.env.local` (or a repository-root `.env.local`) with:

```env
NODE_ENV=local
USERNAME=your-admin-username
PASSWORD=your-strong-admin-password-at-least-12-characters
JWT_SECRET=replace-with-at-least-32-random-bytes
```

Set the same variables in the production server's environment settings; do not deploy
`.env.local`. `CLIENT_ORIGIN` is optional and defaults to `https://rs-frames.vercel.app`.
The admin API issues a one-hour, HTTP-only cookie after login. GET catalog endpoints remain
public; all write operations require the admin session and an allowed browser origin.
Set the client's `VITE_API_BASE_URL` to the server's `/api` URL. For cross-origin production
deployments, use HTTPS and configure the frontend and API on the same site where possible;
the browser must permit the API's secure cookie for the frontend to keep its session.