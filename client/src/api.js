// Base URL of the Express server. Set EXPO_PUBLIC_API_URL in a .env file
// (e.g. http://192.168.0.10:3001) to reach the server from a physical device.
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3001';
