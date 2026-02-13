import { toNodeHandler } from 'better-auth/node';
import express from 'express';
import { auth } from '../src/lib/auth';

const app = express();
const PORT = 3001;

app.use(express.json());

// Handle all Better Auth routes (matches /api/auth and all nested paths)
app.use('/api/auth', toNodeHandler(auth));

app.listen(PORT, () => {
	console.log(`Auth server running on http://localhost:${PORT}`);
});
