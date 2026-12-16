import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL("../", import.meta.url)));
export const config = JSON.parse(readFileSync("profile/config.json", "utf8"));
export const { username } = config;
