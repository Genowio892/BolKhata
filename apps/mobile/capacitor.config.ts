import type { CapacitorConfig } from "@capacitor/cli";
const config: CapacitorConfig = {
  appId: "in.bolkhata.app",
  appName: "BolKhata",
  webDir: "../web/dist",
  server: { androidScheme: "https" },
};
export default config;
