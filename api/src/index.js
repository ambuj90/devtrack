import { app } from "./server.js";
import { env } from "./lib/env.js";

app.listen(env.port, () => console.log(`DevTrack API on http://localhost:${env.port}`));
