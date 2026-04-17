#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const DEFAULT_INPUT = "PRODUCT_SPEC.md";
const DEFAULT_OUTPUT = path.join("diagrams", "context-diagram.mmd");

function readFile(filePath) {
  return fs.readFileSync(filePath, "utf8");
}

function ensureDir(filePath) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
}

function sanitizeId(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function cleanCell(value) {
  return value.replace(/`/g, "").trim();
}

function parseHeadingTitle(markdown) {
  const match = markdown.match(/^##\s+(.+)$/m);
  return match ? match[1].trim() : "AI Shuttle Booking System";
}

function extractSection(markdown, heading) {
  const escapedHeading = heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(
    `^###\\s+${escapedHeading}\\s*$([\\s\\S]*?)(?=^###\\s+|^##\\s+|\\Z)`,
    "m"
  );
  const match = markdown.match(regex);
  return match ? match[1].trim() : "";
}

function parseMarkdownTable(section) {
  const lines = section
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.startsWith("|"));

  if (lines.length < 3) {
    return [];
  }

  const headers = lines[0]
    .split("|")
    .slice(1, -1)
    .map(cleanCell);

  return lines.slice(2).map((line) => {
    const cells = line
      .split("|")
      .slice(1, -1)
      .map(cleanCell);

    return headers.reduce((row, header, index) => {
      row[header] = cells[index] || "";
      return row;
    }, {});
  });
}

function getActors(markdown) {
  const targetUsersSection = extractSection(
    markdown,
    "1.2 Target Users and System Actors"
  );
  const responsibilitiesSection = extractSection(
    markdown,
    "1.2.1 Actor Responsibilities"
  );

  const needsRows = parseMarkdownTable(targetUsersSection);
  const responsibilityRows = parseMarkdownTable(responsibilitiesSection);
  const responsibilityByActor = new Map(
    responsibilityRows.map((row) => [row.Actor, row["Primary Responsibilities"]])
  );

  return needsRows.map((row) => ({
    name: row["User Type"],
    needs: row.Needs,
    responsibilities: responsibilityByActor.get(row["User Type"]) || row.Needs,
  }));
}

function wrapText(text, maxLength) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let currentLine = "";

  for (const word of words) {
    const nextLine = currentLine ? `${currentLine} ${word}` : word;

    if (nextLine.length > maxLength && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = nextLine;
    }
  }

  if (currentLine) {
    lines.push(currentLine);
  }

  return lines.join("<br/>");
}

function buildMermaid(systemName, actors) {
  const lines = [
    "---",
    "title: System Context Diagram",
    "---",
    "flowchart LR",
    "  classDef actor fill:#FFF4DB,stroke:#B7791F,color:#5B3416,stroke-width:1px;",
    "  classDef system fill:#DBEAFE,stroke:#1D4ED8,color:#1E3A8A,stroke-width:2px;",
    `  system[\"${wrapText(systemName, 28)}\"]`,
    "  class system system;",
    "",
  ];

  for (const actor of actors) {
    const id = sanitizeId(actor.name);
    const nodeLabel = `${actor.name}<br/><br/>${wrapText(actor.needs, 26)}`;
    const edgeLabel = wrapText(actor.responsibilities, 32);

    lines.push(`  ${id}[\"${nodeLabel}\"]`);
    lines.push(`  class ${id} actor;`);
    lines.push(`  ${id} <-->|\"${edgeLabel}\"| system`);
    lines.push("");
  }

  return `${lines.join("\n").trim()}\n`;
}

function main() {
  const inputPath = path.resolve(process.cwd(), process.argv[2] || DEFAULT_INPUT);
  const outputPath = path.resolve(process.cwd(), process.argv[3] || DEFAULT_OUTPUT);

  if (!fs.existsSync(inputPath)) {
    console.error(`Input file not found: ${inputPath}`);
    process.exit(1);
  }

  const markdown = readFile(inputPath);
  const systemName = parseHeadingTitle(markdown);
  const actors = getActors(markdown);

  if (actors.length === 0) {
    console.error(
      "Could not find actor tables in the spec. Expected sections 1.2 and 1.2.1."
    );
    process.exit(1);
  }

  const mermaid = buildMermaid(systemName, actors);
  ensureDir(outputPath);
  fs.writeFileSync(outputPath, mermaid, "utf8");

  console.log(`Generated Mermaid context diagram at ${outputPath}`);
}

main();
