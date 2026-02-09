import { createEnv } from "@t3-oss/env-core";
// import { z } from "zod";

export const env = createEnv({
    clientPrefix: "VITE_",
    client: {
        // Add your client-side environment variables here
        // VITE_API_URL: z.string().url(),
    },
    runtimeEnv: import.meta.env,
    emptyStringAsUndefined: true,
});
