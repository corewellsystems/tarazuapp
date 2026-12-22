import { adminRoute } from "@/server/platform/context";
import { savePlatformSettings, settingsInput } from "@/server/platform/services";

export const PATCH = adminRoute(settingsInput, ({ body }) => savePlatformSettings(body));
