# Social Frontend (Next.js)

A minimal UI for the Flask Social API.

## Quick start

1. Ensure the backend is running on `http://127.0.0.1:5000` (default).
2. Install deps:

```bash
cd social-frontend
npm install
```

3. Configure API base URL as needed (optional):

Create `.env.local`:

```
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:5000
```

4. Run the dev server:

```bash
npm run dev
```

Open http://localhost:3000

## Features

- Auth: Register, Login, Logout
- Feed (requires login) and Public Posts
- Create Post, Like/Unlike, Comments
- User Profile, Edit self, Follow/Unfollow
- Search Users

CORS is preconfigured in the backend for `http://localhost:3000`.
