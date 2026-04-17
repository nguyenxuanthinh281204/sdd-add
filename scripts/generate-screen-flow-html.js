#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const DEFAULT_INPUT = path.join("diagrams", "screen-flow-diagram.mmd");
const DEFAULT_OUTPUT = path.join("diagrams", "screen-flow.html");

function ensureDir(filePath) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
}

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function extractMermaidBody(source) {
  const lines = source.split("\n");

  if (lines[0]?.trim() === "---") {
    let endIndex = -1;

    for (let index = 1; index < lines.length; index += 1) {
      if (lines[index].trim() === "---") {
        endIndex = index;
        break;
      }
    }

    if (endIndex !== -1) {
      return lines.slice(endIndex + 1).join("\n").trim();
    }
  }

  return source.trim();
}

function buildHtml(mermaidSource) {
  const escapedSource = escapeHtml(mermaidSource);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Shuttle Operations Platform Screen Flow</title>
  <style>
    :root {
      --page-bg: #f7f3eb;
      --panel-bg: #fffdf8;
      --grid-major: rgba(120, 110, 90, 0.12);
      --grid-minor: rgba(120, 110, 90, 0.05);
      --text: #241f17;
      --muted: #6c6254;
      --border: #d7cfbf;
      --shadow: 0 18px 40px rgba(49, 40, 25, 0.08);
    }

    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif;
      color: var(--text);
      background:
        linear-gradient(var(--grid-minor) 1px, transparent 1px),
        linear-gradient(90deg, var(--grid-minor) 1px, transparent 1px),
        linear-gradient(var(--grid-major) 1px, transparent 1px),
        linear-gradient(90deg, var(--grid-major) 1px, transparent 1px),
        var(--page-bg);
      background-size: 12px 12px, 12px 12px, 60px 60px, 60px 60px, auto;
    }

    .page {
      max-width: 1600px;
      margin: 0 auto;
      padding: 32px 24px 48px;
    }

    h1 {
      margin: 0 0 8px;
      font-size: 32px;
      line-height: 1.1;
    }

    p {
      margin: 0 0 24px;
      color: var(--muted);
      font-size: 15px;
    }

    .canvas {
      overflow: auto;
      border: 1px solid var(--border);
      background: rgba(255, 253, 248, 0.9);
      box-shadow: var(--shadow);
      padding: 24px;
    }

    .mermaid {
      min-width: 1600px;
    }

    .source {
      margin-top: 20px;
      border: 1px solid var(--border);
      background: rgba(255, 253, 248, 0.75);
    }

    details summary {
      cursor: pointer;
      padding: 14px 16px;
      font-weight: 600;
    }

    pre {
      margin: 0;
      padding: 0 16px 16px;
      overflow: auto;
      font-size: 13px;
      line-height: 1.45;
    }
  </style>
</head>
<body>
  <main class="page">
    <h1>Shuttle Operations Platform Screen Flow</h1>
    <p>Role-based screen navigation for the MVP booking, operations, finance, and reporting journeys.</p>

    <section class="canvas">
      <div class="mermaid">
${escapedSource}
      </div>
    </section>

    <section class="source">
      <details>
        <summary>Mermaid Source</summary>
        <pre><code>${escapedSource}</code></pre>
      </details>
    </section>
  </main>

  <script type="module">
    import mermaid from "https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs";

    mermaid.initialize({
      startOnLoad: true,
      theme: "base",
      securityLevel: "loose",
      themeVariables: {
        primaryColor: "#ffffff",
        primaryTextColor: "#241f17",
        primaryBorderColor: "#4a4338",
        lineColor: "#585041",
        tertiaryColor: "#fffdf8",
        fontFamily: "Segoe UI, Helvetica Neue, Arial, sans-serif"
      },
      flowchart: {
        htmlLabels: true,
        curve: "linear",
        nodeSpacing: 40,
        rankSpacing: 60
      }
    });
  </script>
</body>
</html>
`;
}

function main() {
  const inputPath = path.resolve(process.cwd(), process.argv[2] || DEFAULT_INPUT);
  const outputPath = path.resolve(process.cwd(), process.argv[3] || DEFAULT_OUTPUT);

  if (!fs.existsSync(inputPath)) {
    console.error(`Input file not found: ${inputPath}`);
    process.exit(1);
  }

  const source = fs.readFileSync(inputPath, "utf8");
  const mermaidBody = extractMermaidBody(source);
  const html = buildHtml(mermaidBody);

  ensureDir(outputPath);
  fs.writeFileSync(outputPath, html, "utf8");

  console.log(`Generated screen flow HTML at ${outputPath}`);
}

main();
