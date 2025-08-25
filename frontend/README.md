# Frontend Application

## Environment Setup

1. Create a `.env.local` file in the frontend directory with the following variables:

```env
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

2. Adjust the values based on your environment:
   - `NEXT_PUBLIC_API_URL`: URL of your Django backend
   - `NEXT_PUBLIC_APP_URL`: URL of your Next.js frontend

### Important Notes:
- Never commit `.env.local` to version control
- The `.env` file serves as a template and can be committed
- Always use `NEXT_PUBLIC_` prefix for client-side environment variables in Next.js

## Development

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

The application will be available at [http://localhost:3000](http://localhost:3000).
