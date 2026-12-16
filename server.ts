import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs";
import archiver from "archiver";
import { exec } from "child_process";
import { promisify } from "util";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { ensureWorkspaceHydrated } from "./scripts/ensure_workspace_integrity.mjs";

const execPromise = promisify(exec);

function resolveServerClient(userKey: string | undefined, isTts: boolean): GoogleGenAI | null {
  const playerKey = typeof userKey === "string" ? userKey.trim() : "";
  if (!playerKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey: playerKey,
    ...(isTts ? { apiVersion: "v1beta" } : {}),
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

async function startServer() {
  await ensureWorkspaceHydrated(process.cwd());
  const app = express();
  const PORT = 3000;

  // Express Router for API routes supporting both root and /Poodle_Ride_Adventure/ prefix
  const apiRouter = express.Router();
  apiRouter.use(express.json({ limit: "2mb" }));

  apiRouter.post("/gemini/generate", async (req, res) => {
    try {
      const userKey = req.header("x-gemini-user-key");
      const client = resolveServerClient(userKey, false);
      if (!client) {
        return res.status(400).json({
          error: "No player Gemini API key found. Please enter your own key in the Insert AI modal.",
        });
      }

      const {
        model = "gemini-4-hydrogen",
        prompt,
        contents,
        systemInstruction,
        responseMimeType,
        thinkingLevel,
      } = req.body || {};

      const activeContents = contents || prompt;
      if (!activeContents) {
        return res.status(400).json({ error: "Request body must provide prompt or contents." });
      }

      const config: Record<string, any> = {};
      if (systemInstruction) config.systemInstruction = String(systemInstruction);
      if (responseMimeType) config.responseMimeType = String(responseMimeType);

      const targetModel = String(model || "gemini-4-hydrogen");
      const isGemini4Series = /^gemini-4-(?:hydrogen|neon|argon|carbon)\b/i.test(targetModel);
      if (thinkingLevel === "MINIMAL") {
        config.thinkingConfig = {
          thinkingLevel: isGemini4Series ? ThinkingLevel.LOW : ThinkingLevel.MINIMAL,
        };
      } else if (thinkingLevel === "LOW") config.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
      else if (thinkingLevel === "MEDIUM") config.thinkingConfig = { thinkingLevel: ThinkingLevel.MEDIUM };
      else if (thinkingLevel === "HIGH") config.thinkingConfig = { thinkingLevel: ThinkingLevel.HIGH };
      else if (thinkingLevel === "XHIGH") config.thinkingConfig = { thinkingLevel: ThinkingLevel.XHIGH };

      const response = await client.models.generateContent({
        model: targetModel,
        contents: activeContents,
        ...(Object.keys(config).length > 0 ? { config } : {}),
      });

      return res.json({
        text: response.text ?? "",
        model: String(model || "gemini-4-hydrogen"),
      });
    } catch (err: any) {
      const status = typeof err?.status === "number" ? err.status : 500;
      console.error("[/api/gemini/generate] Error:", err?.message || err);
      return res.status(status).json({
        error: err?.message || "Gemini content generation failed.",
      });
    }
  });

  apiRouter.post("/gemini/tts", async (req, res) => {
    try {
      const userKey = req.header("x-gemini-user-key");
      const client = resolveServerClient(userKey, true);
      if (!client) {
        return res.status(400).json({
          error: "No player Gemini API key found. Please enter your own key in the Insert AI modal.",
        });
      }

      const {
        text,
        voiceName = "Kore",
        accentStyle = "Friendly, clear storyteller",
        model = "gemini-3.8-flash-lite-tts",
      } = req.body || {};

      if (!text || !String(text).trim()) {
        return res.status(400).json({ error: "Request body must include non-empty text for speech synthesis." });
      }

      const ttsModel = String(model || "gemini-3.8-flash-lite-tts");
      const response = await client.models.generateContent({
        model: ttsModel,
        contents: [
          {
            role: "user",
            parts: [
              {
                text: String(text),
                speechMetadata: {
                  style: String(accentStyle),
                },
              } as any,
            ],
          },
        ],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: String(voiceName || "Kore") },
            },
          },
        },
      });

      const audioPart = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      const base64Audio = audioPart?.data;
      if (!base64Audio) {
        return res.status(502).json({ error: "No audio data returned by Gemini TTS." });
      }

      return res.json({
        audioBase64: base64Audio,
        mimeType: audioPart?.mimeType || "audio/wav",
        model: ttsModel,
      });
    } catch (err: any) {
      const status = typeof err?.status === "number" ? err.status : 500;
      console.error("[/api/gemini/tts] Error:", err?.message || err);
      return res.status(status).json({
        error: err?.message || "Gemini TTS synthesis failed.",
      });
    }
  });

  const isExcludedFromSourceArchive = (name: string): boolean => {
    if (
      [
        "node_modules",
        "dist",
        "Poodle_Ride_Adventure",
        "Poodle_Ride_Adventure_Build",
        "Poodle_Ride_Adventure_Temp_Build",
        ".git",
        ".DS_Store",
        "npm-debug.log",
        ".integrity_progress.json",
      ].includes(name)
    ) {
      return true;
    }
    if (name.endsWith(".zip")) return true;
    if (name.startsWith(".env") && name !== ".env.example") return true;
    return false;
  };

  const countFilesInTree = (dirPath: string): number => {
    if (!fs.existsSync(dirPath)) return 0;
    let total = 0;
    const stack = [dirPath];
    while (stack.length > 0) {
      const current = stack.pop()!;
      for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
        if (entry.isDirectory()) {
          stack.push(path.join(current, entry.name));
        } else if (entry.isFile()) {
          total++;
        }
      }
    }
    return total;
  };

  const getSourceArchiveStats = () => {
    const rootDir = process.cwd();
    let totalFiles = 0;
    for (const item of fs.readdirSync(rootDir)) {
      if (isExcludedFromSourceArchive(item)) continue;
      const fullPath = path.join(rootDir, item);
      const stats = fs.statSync(fullPath);
      totalFiles += stats.isDirectory() ? countFilesInTree(fullPath) : 1;
    }
    const srcFiles = countFilesInTree(path.join(rootDir, "src"));
    const publicFiles = countFilesInTree(path.join(rootDir, "public"));
    return { totalFiles, srcFiles, publicFiles };
  };

  apiRouter.get("/source-integrity-summary", (_req, res) => {
    try {
      const stats = getSourceArchiveStats();
      res.json({ ok: stats.srcFiles >= 7500, ...stats });
    } catch (err: any) {
      res.status(500).json({ ok: false, error: err?.message || String(err) });
    }
  });

  // API Route to download the SOURCE code without AI Studio UI truncation
  apiRouter.get("/download-source", (_req, res) => {
    console.log("Source ZIP request received");
    const folderName = "Poodle_Ride_Adventure";
    const statsSummary = getSourceArchiveStats();

    res.set({
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${folderName}_Source.zip"`,
      "Cache-Control": "no-cache",
      "X-Source-File-Count": String(statsSummary.totalFiles),
      "X-Source-Src-Count": String(statsSummary.srcFiles),
    });

    const archive = archiver("zip", {
      zlib: { level: 4 },
    });

    archive.on("error", (err) => {
      console.error("Source Zip error:", err);
      if (!res.headersSent) {
        res.status(500).send(`Failed to generate source zip: ${err.message}`);
      }
    });

    archive.pipe(res);

    const rootDir = process.cwd();
    const items = fs.readdirSync(rootDir);

    items.forEach((item) => {
      if (isExcludedFromSourceArchive(item)) {
        return;
      }
      const fullPath = path.join(rootDir, item);
      const stats = fs.statSync(fullPath);

      if (stats.isDirectory()) {
        archive.directory(fullPath, `${folderName}/${item}`);
      } else {
        archive.file(fullPath, { name: `${folderName}/${item}` });
      }
    });

    archive.finalize();
  });

  // Track build state in memory
  const buildState = {
    isBuilding: false,
    progress: "idle", // "idle" | "compiling" | "packaging" | "ready" | "failed"
    error: null as string | null,
    lastBuilt: 0,
  };

  const zipPath = path.join(process.cwd(), "Poodle_Ride_Adventure_Production.zip");

  // API Route to fetch current build status
  apiRouter.get("/build-production-status", (req, res) => {
    res.json({
      isBuilding: buildState.isBuilding,
      progress: buildState.progress,
      error: buildState.error,
      lastBuilt: buildState.lastBuilt,
      zipExists: fs.existsSync(zipPath),
    });
  });

  // API Route to trigger background compilation
  apiRouter.get("/build-production-trigger", (req, res) => {
    if (buildState.isBuilding) {
      return res.json({ status: "already_building", progress: buildState.progress });
    }

    // Cache build if ZIP exists and was built in the last 2 minutes
    if (buildState.lastBuilt > Date.now() - 2 * 60 * 1000 && fs.existsSync(zipPath) && req.query.force !== "true") {
      return res.json({ status: "ready" });
    }

    buildState.isBuilding = true;
    buildState.progress = "compiling";
    buildState.error = null;

    // Send instant success response so client knows the build started without browser timing out
    res.json({ status: "started" });

    // Execute heavy Vite compilation in the background asynchronously
    (async () => {
      const folderName = "Poodle_Ride_Adventure";
      const buildFolderName = "Poodle_Ride_Adventure";
      const buildPath = path.join(process.cwd(), buildFolderName);
      const tempBuildFolderName = "Poodle_Ride_Adventure_Temp_Build";
      const tempBuildPath = path.join(process.cwd(), tempBuildFolderName);

      try {
        console.log("Background build: cleaning stale temp folders...");
        if (fs.existsSync(tempBuildPath)) {
          fs.rmSync(tempBuildPath, { recursive: true, force: true });
        }

        console.log("Background build: compiling live assets using Vite...");
        buildState.progress = "compiling";
        await execPromise(`npx vite build --outDir ${tempBuildFolderName} --mode production`);
        console.log("Background build: compiled successfully");

        // Validate the temp build directory exists
        if (!fs.existsSync(tempBuildPath)) {
          throw new Error("Temporary build folder was not created by Vite process!");
        }

        // Generate platform desktop launchers
        fs.writeFileSync(path.join(tempBuildPath, 'start-windows.bat'), `@echo off\r\ntitle Poodle Ride Adventure - Windows Desktop Edition\r\ncls\r\necho ========================================================\r\necho   Poodle Ride Adventure - Windows Desktop Edition\r\necho ========================================================\r\necho Opening game in default browser...\r\nstart "" "index.html"\r\n`);
        fs.writeFileSync(path.join(tempBuildPath, 'start-mac.command'), `#!/bin/bash\ncd "$(dirname "$0")"\necho "========================================================"\necho "  Poodle Ride Adventure - macOS Desktop Edition"\necho "========================================================"\nopen "index.html"\n`);
        try { fs.chmodSync(path.join(tempBuildPath, 'start-mac.command'), 0o755); } catch (_) {}

        fs.writeFileSync(path.join(tempBuildPath, 'start-linux.sh'), `#!/bin/bash\nDIR="$( cd "$( dirname "\${BASH_SOURCE[0]}" )" && pwd )"\ncd "$DIR"\necho "========================================================"\necho "  Poodle Ride Adventure - Linux Desktop Edition"\necho "========================================================"\nif command -v xdg-open > /dev/null; then\n  xdg-open "index.html"\nelif command -v firefox > /dev/null; then\n  firefox "index.html"\nelif command -v google-chrome > /dev/null; then\n  google-chrome "index.html"\nelse\n  echo "Please open index.html in your web browser."\nfi\n`);
        try { fs.chmodSync(path.join(tempBuildPath, 'start-linux.sh'), 0o755); } catch (_) {}

        fs.writeFileSync(path.join(tempBuildPath, 'START.BAT'), `@ECHO OFF\r\nCLS\r\nECHO ========================================================\r\nECHO   POODLE RIDE ADVENTURE - FREEDOS / DOS EDITION\r\nECHO ========================================================\r\nECHO Opening INDEX.HTML...\r\nINDEX.HTML\r\n`);
        fs.writeFileSync(path.join(tempBuildPath, 'READ_DOS.TXT'), `========================================================\r\n POODLE RIDE ADVENTURE - FREEDOS / DOS COMPATIBILITY GUIDE\r\n========================================================\r\n1. Open INDEX.HTML with any DOS GUI browser (Arachne, Dillo for DOS, Links/Lynx).\r\n2. For full audio & canvas graphics acceleration, play on any desktop browser.\r\n3. Keyboard controls (Arrow keys / Numpad 1-9) are fully active.\r\n`);

        buildState.progress = "packaging";
        console.log("Background build: generating Source code ZIP to place in production build...");

        const sourceZipPath = path.join(tempBuildPath, `${folderName}_Source.zip`);
        const sourceArchive = archiver('zip', { zlib: { level: 4 } });
        const sourceOutput = fs.createWriteStream(sourceZipPath);

        const sourceZipFinished = new Promise((resolve, reject) => {
          sourceOutput.on('close', () => resolve(undefined));
          sourceOutput.on('error', reject);
          sourceArchive.on('error', reject);
        });

        sourceArchive.pipe(sourceOutput);

        const rootDir = process.cwd();
        const items = fs.readdirSync(rootDir);
        items.forEach(item => {
          if (isExcludedFromSourceArchive(item)) {
            return;
          }
          const fullPath = path.join(rootDir, item);
          const stats = fs.statSync(fullPath);

          if (stats.isDirectory()) {
            sourceArchive.directory(fullPath, item);
          } else {
            sourceArchive.file(fullPath, { name: item });
          }
        });

        await sourceArchive.finalize();
        await sourceZipFinished;
        console.log("Background build: Source code ZIP successfully created inside temp path");

        // Create temporary Production Zip file
        const tempZipPath = zipPath + ".tmp";
        if (fs.existsSync(tempZipPath)) {
          fs.unlinkSync(tempZipPath);
        }

        const archive = archiver('zip', { zlib: { level: 9 } });
        const outputStream = fs.createWriteStream(tempZipPath);

        const zipFinished = new Promise((resolve, reject) => {
          outputStream.on('close', () => resolve(undefined));
          outputStream.on('error', reject);
          archive.on('error', reject);
        });

        archive.pipe(outputStream);
        archive.directory(tempBuildPath, folderName);

        // Include README.md if present
        const readmePath = path.join(process.cwd(), 'README.md');
        if (fs.existsSync(readmePath)) {
          archive.file(readmePath, { name: `${folderName}/README.md` });
        }

        await archive.finalize();
        await zipFinished;
        console.log("Background build: production raw zip finalized successfully");

        // Overwrite old ZIP with the newly produced ZIP file safely
        if (fs.existsSync(zipPath)) {
          fs.unlinkSync(zipPath);
        }
        fs.renameSync(tempZipPath, zipPath);

        // Safely replace the running production folder with the new build
        if (fs.existsSync(buildPath)) {
          fs.rmSync(buildPath, { recursive: true, force: true });
        }
        fs.renameSync(tempBuildPath, buildPath);
        console.log("Background build: copied build to live hosting directory successfully");

        buildState.isBuilding = false;
        buildState.progress = "ready";
        buildState.lastBuilt = Date.now();
      } catch (err: any) {
        console.error("Background build failed:", err);
        buildState.isBuilding = false;
        buildState.progress = "failed";
        buildState.error = err.message || String(err);

        // Cleanup temporary directory in case of failure
        if (fs.existsSync(tempBuildPath)) {
          try {
            fs.rmSync(tempBuildPath, { recursive: true, force: true });
          } catch (_) {}
        }
      }
    })();
  });

  // API Route to STREAM the pre-compiled PRODUCTION build ZIP
  apiRouter.get("/download-production", (req, res) => {
    const folderName = "Poodle_Ride_Adventure";
    let filename = `${folderName}_Production.zip`;

    const platform = (req.query.platform as string || '').toLowerCase();
    if (platform === 'windows') {
      filename = `${folderName}_Windows_Desktop.zip`;
    } else if (platform === 'mac' || platform === 'macos') {
      filename = `${folderName}_macOS_Desktop.zip`;
    } else if (platform === 'linux') {
      filename = `${folderName}_Linux_Desktop.zip`;
    } else if (platform === 'freedos' || platform === 'dos') {
      filename = `${folderName}_FreeDOS_Edition.zip`;
    } else if (platform === 'web') {
      filename = `${folderName}_Web_Server.zip`;
    }

    if (fs.existsSync(zipPath)) {
      res.set({
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-cache"
      });
      res.download(zipPath, filename, (err) => {
        if (err) {
          console.error("Error sending production zip file:", err);
        }
      });
    } else {
      res.status(404).send("Production ZIP has not been generated yet. Please trigger the build from the Downloads panel.");
    }
  });

  // Mount API router for both /api and /Poodle_Ride_Adventure/api
  app.use("/api", apiRouter);
  app.use("/Poodle_Ride_Adventure/api", apiRouter);

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const buildPath = path.join(process.cwd(), 'Poodle_Ride_Adventure');
    app.use('/Poodle_Ride_Adventure', express.static(buildPath));
    app.use(express.static(buildPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(buildPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
