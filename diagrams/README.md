# Diagrams

## Context Diagram

Generate Mermaid context diagram from the product spec:

```bash
node scripts/generate-context-diagram.js
```

Custom input/output paths:

```bash
node scripts/generate-context-diagram.js PRODUCT_SPEC.md diagrams/context-diagram.mmd
```

Open the generated `diagrams/context-diagram.mmd` in Mermaid-compatible tools such as:

- Mermaid Live Editor
- VS Code Mermaid preview extensions
- Markdown viewers with Mermaid support

## ERD Diagram

Generate Mermaid ERD from the SQL schema:

```bash
node scripts/generate-erd-diagram.js
```

Custom input/output paths:

```bash
node scripts/generate-erd-diagram.js specs/001-shuttle-ops-platform/database-schema.sql diagrams/erd-diagram.mmd
```

Open the generated `diagrams/erd-diagram.mmd` in Mermaid-compatible tools such as:

- Mermaid Live Editor
- VS Code Mermaid preview extensions
- Markdown viewers with Mermaid support

Generate a browser-ready HTML preview:

```bash
node scripts/generate-erd-html.js
```

Custom input/output paths:

```bash
node scripts/generate-erd-html.js diagrams/erd-diagram.mmd diagrams/erd.html
```
