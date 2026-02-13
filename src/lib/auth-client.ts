import { createAuthClient } from "better-auth/vue"
export const authClient = createAuthClient({
	/** The base URL of the server (Vite will proxy /api/auth to the Express server) */
	baseURL: "http://localhost:5173"
})
