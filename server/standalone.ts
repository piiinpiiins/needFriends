import dotenv from 'dotenv';
import { createApp } from './index.js';

dotenv.config();

const app = createApp();
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`);
});
