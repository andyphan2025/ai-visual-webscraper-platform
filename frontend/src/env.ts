import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
    clientPrefix: "VITE_",
    client: {
        VITE_API_URL: z.string().url().default("http://localhost:8000"),
        VITE_WS_URL: z.string().default("ws://localhost:8000"),
    },
    runtimeEnv: import.meta.env,
    emptyStringAsUndefined: true,
});
