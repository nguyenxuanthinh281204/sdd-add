#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const DEFAULT_INPUT_DIR = path.join("diagrams", "role-screen-flows");
const DEFAULT_OUTPUT = path.join("diagrams", "screen-flows-by-role.html");
const ROLE_ORDER = [
  "PASSENGER",
  "ADMIN",
  "DRIVER",
  "CASHIER",
  "ACCOUNTANT",
  "MANAGER",
];

function ensureDir(filePath) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
}

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function parseFrontMatter(source) {
  const lines = source.split("\n");

  if (lines[0]?.trim() !== "---") {
    return { metadata: {}, body: source.trim() };
  }

  let endIndex = -1;

  for (let index = 1; index < lines.length; index += 1) {
    if (lines[index].trim() === "---") {
      endIndex = index;
      break;
    }
  }

  if (endIndex === -1) {
    return { metadata: {}, body: source.trim() };
  }

  const metadata = {};

  for (const line of lines.slice(1, endIndex)) {
    const separatorIndex = line.indexOf(":");

    if (separatorIndex === -1) {
      continue;
    }

    const key = line.slice(0, separatorIndex).trim();
    const value = line.slice(separatorIndex + 1).trim();

    if (key) {
      metadata[key] = value;
    }
  }

  return {
    metadata,
    body: lines.slice(endIndex + 1).join("\n").trim(),
  };
}

function sanitizeId(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function sortByRole(diagrams) {
  return diagrams.sort((left, right) => {
    const leftIndex = ROLE_ORDER.indexOf(left.role);
    const rightIndex = ROLE_ORDER.indexOf(right.role);
    const normalizedLeftIndex = leftIndex === -1 ? ROLE_ORDER.length : leftIndex;
    const normalizedRightIndex = rightIndex === -1 ? ROLE_ORDER.length : rightIndex;

    if (normalizedLeftIndex !== normalizedRightIndex) {
      return normalizedLeftIndex - normalizedRightIndex;
    }

    return left.title.localeCompare(right.title);
  });
}

function loadDiagrams(inputDir) {
  const entries = fs
    .readdirSync(inputDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".mmd"));

  const diagrams = entries.map((entry) => {
    const absolutePath = path.join(inputDir, entry.name);
    const relativePath = path.relative(process.cwd(), absolutePath);
    const source = fs.readFileSync(absolutePath, "utf8");
    const { metadata, body } = parseFrontMatter(source);
    const title = metadata.title || entry.name.replace(/\.mmd$/, "");
    const role = metadata.role || "";

    return {
      id: sanitizeId(role || title),
      title,
      role,
      body,
      source,
      relativePath,
    };
  });

  return sortByRole(diagrams);
}

function buildHtml(diagrams) {
  const navLinks = diagrams
    .map((diagram) => {
      const label = diagram.role || diagram.title;
      return `<a href="#${diagram.id}">${escapeHtml(label)}</a>`;
    })
    .join("");

  const sections = diagrams
    .map(
      (diagram) => `
    <section class="diagram-card" id="${diagram.id}">
      <div class="diagram-header">
        <h2>${escapeHtml(diagram.title)}</h2>
        <p>Role: <code>${escapeHtml(diagram.role || "N/A")}</code> · Source: <code>${escapeHtml(diagram.relativePath)}</code></p>
      </div>
      <div class="canvas">
        <div class="mermaid">
${escapeHtml(diagram.body)}
        </div>
      </div>
      <details class="source">
        <summary>Mermaid Source</summary>
        <pre><code>${escapeHtml(diagram.source)}</code></pre>
      </details>
    </section>`
    )
    .join("\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Shuttle Operations Platform Role-based Screen Flows</title>
  <style>
    :root {
      --page-bg: #f7f3eb;
      --panel-bg: rgba(255, 253, 248, 0.92);
      --grid-major: rgba(120, 110, 90, 0.12);
      --grid-minor: rgba(120, 110, 90, 0.05);
      --text: #241f17;
      --muted: #6c6254;
      --border: #d7cfbf;
      --shadow: 0 18px 40px rgba(49, 40, 25, 0.08);
      --accent: #8a6a33;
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
      max-width: 1680px;
      margin: 0 auto;
      padding: 32px 24px 48px;
    }

    .hero {
      margin-bottom: 24px;
    }

    h1 {
      margin: 0 0 8px;
      font-size: 32px;
      line-height: 1.1;
    }

    h2 {
      margin: 0 0 8px;
      font-size: 24px;
    }

    p {
      margin: 0;
      color: var(--muted);
      font-size: 15px;
    }

    .toc {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 18px;
    }

    .toc a {
      display: inline-flex;
      align-items: center;
      min-height: 38px;
      padding: 0 14px;
      border: 1px solid var(--border);
      border-radius: 999px;
      color: var(--text);
      background: rgba(255, 253, 248, 0.88);
      text-decoration: none;
    }

    .diagram-card {
      margin-top: 24px;
      padding: 20px;
      border: 1px solid var(--border);
      background: var(--panel-bg);
      box-shadow: var(--shadow);
    }

    .diagram-header {
      margin-bottom: 16px;
    }

    .diagram-header code {
      font-size: 13px;
    }

    .canvas {
      overflow: auto;
      border: 1px solid var(--border);
      background: rgba(255, 253, 248, 0.96);
      padding: 20px;
    }

    .mermaid {
      min-width: 980px;
    }

    .source {
      margin-top: 16px;
      border: 1px solid var(--border);
      background: rgba(255, 253, 248, 0.85);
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

    @media (max-width: 960px) {
      .page {
        padding: 24px 16px 40px;
      }

      .mermaid {
        min-width: 840px;
      }
    }
  </style>
</head>
<body>
  <main class="page">
    <section class="hero">
      <h1>Role-based Screen Flows</h1>
      <p>Separate screen flow diagrams for each system actor and role in the shuttle operations MVP.</p>
      <nav class="toc">
        ${navLinks}
      </nav>
    </section>

${sections}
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
  const inputDir = path.resolve(process.cwd(), process.argv[2] || DEFAULT_INPUT_DIR);
  const outputPath = path.resolve(process.cwd(), process.argv[3] || DEFAULT_OUTPUT);

  if (!fs.existsSync(inputDir)) {
    console.error(`Input directory not found: ${inputDir}`);
    process.exit(1);
  }

  const diagrams = loadDiagrams(inputDir);

  if (diagrams.length === 0) {
    console.error(`No Mermaid files found in: ${inputDir}`);
    process.exit(1);
  }

  const html = buildHtml(diagrams);
  ensureDir(outputPath);
  fs.writeFileSync(outputPath, html, "utf8");

  console.log(`Generated role-based screen flow HTML at ${outputPath}`);
}

main();
