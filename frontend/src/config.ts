// Configuration for the application
export const config = {
  api: {
    // Base URL for API requests
    baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000',
  },
  app: {
    // Base URL for the frontend application
    baseUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  },
}; 