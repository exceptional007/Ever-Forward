import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig(({ mode }) => {
  return {
    envPrefix: "VITE_SUPABASE_",
    resolve: {
      tsconfigPaths: true,
    },
    plugins: [
      react(),
      {
        name: "local-project-analyzer",
        configureServer(server) {
          const env = loadEnv(mode, process.cwd(), "");
          server.middlewares.use("/.netlify/functions/analyze", async (req, res, next) => {
            try {
              const { analyze } = await server.ssrLoadModule("/netlify/functions/analyze.mjs");
              let body = "";
              for await (const chunk of req) {
                body += chunk;
                if (body.length > 10000) {
                  res.writeHead(413).end();
                  return;
                }
              }
              const reply = await analyze(
                new Request("http://localhost/analyze", {
                  method: req.method || "GET",
                  headers: { authorization: req.headers.authorization || "" },
                  ...(body ? { body } : {}),
                }),
                env,
              );
              res
                .writeHead(reply.status, { "Content-Type": "application/json" })
                .end(await reply.text());
            } catch (error) {
              next(error);
            }
          });
        },
      },
      tailwind(),
      VitePWA({
        registerType: "autoUpdate",
        includeAssets: [
          "favicon.ico",
          "apple-touch-icon.png",
          "site.webmanifest",
          "android-chrome-*.png",
          "favicon-*.png",
          "*.jpg",
          "*.webp",
        ],
        manifest: {
          name: "Akshhat Srivastava — Software & AI Engineer",
          short_name: "Akshhat.ai",
          description: "Full-stack & AI Engineer Portfolio of Akshhat Srivastava",
          theme_color: "#000000",
          background_color: "#000000",
          display: "standalone",
          orientation: "any",
          start_url: "/",
          scope: "/",
          icons: [
            {
              src: "/android-chrome-192x192.png",
              sizes: "192x192",
              type: "image/png",
              purpose: "any maskable",
            },
            {
              src: "/android-chrome-512x512.png",
              sizes: "512x512",
              type: "image/png",
              purpose: "any maskable",
            },
            {
              src: "/apple-touch-icon.png",
              sizes: "180x180",
              type: "image/png",
            },
          ],
        },
        workbox: {
          navigateFallbackDenylist: [/^\/privacy(?:\/|$)/],
          globPatterns: ["**/*.{js,css,html,ico,svg,webp,jpg,json}"],
        },
      }),
    ],
  };
});
