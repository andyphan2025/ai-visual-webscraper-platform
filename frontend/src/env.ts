import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
    clientPrefix: "VITE_",
    client: {
        VITE_WS_URL:  z.string().default("http://localhost:3000"),
        VITE_API_URL: z.string().url().optional(),
    },
    runtimeEnv: import.meta.env,
    emptyStringAsUndefined: true,
});
