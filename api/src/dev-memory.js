// Run the API without a database (data resets on restart). Handy for a quick UI check.
import { createApp } from "./app.js";
import { memoryRepos } from "./repos/memory.js";
const app = createApp({ repos: memoryRepos(), secret: process.env.JWT_SECRET || "dev-only-secret" });
app.listen(4000, () => console.log("DevTrack API (memory) on http://localhost:4000"));
