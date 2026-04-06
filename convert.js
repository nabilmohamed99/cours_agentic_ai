const fs = require('fs');
const path = require('path');

const srcPath = 'C:/Users/rog/Downloads/Kimi_Agent_Reproduction HTML du site/claude-section/claude.html';
const destPath = 'C:/Users/rog/Downloads/cours_agentic/docs/pages/claude/claude.html';

const srcBase = fs.readFileSync(srcPath, 'utf-8');

const splitStr = '<article class="prose">';
const pieces = srcBase.split(splitStr);
if (pieces.length < 2) {
    console.error("Prose tag not found!");
    process.exit(1);
}

let articleContent = pieces[1].split('</article>')[0];

articleContent = articleContent
  .replace(/href="claude\//g, 'href="')
  .replace(/href="index\.html"/g, 'href="../../index.html"');

const template = `<!DOCTYPE html>
<html lang="fr" class="theme-dark">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Claude Code - Académie IA Intuitive</title>
    <link rel="stylesheet" href="../../css/style.css">
    <link rel="stylesheet" href="../../css/prose.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/github-dark.min.css">
    <script src="https://unpkg.com/lucide@latest"></script>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css">
    <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.js"></script>
    <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/contrib/auto-render.min.js"></script>
    <script>
        document.addEventListener("DOMContentLoaded", function() {
            renderMathInElement(document.body, {
                delimiters: [
                    {left: "$$", right: "$$", display: true},
                    {left: "\\\\(", right: "\\\\)", display: false},
                    {left: "$", right: "$", display: false}
                ]
            });
            setTimeout(() => { if (window.lucide) lucide.createIcons(); }, 100);
        });
    </script>
</head>
<body>
    <div class="reader-grid">
        <aside id="sidebar" class="sidebar"></aside>

        <div class="top-controls"></div>

        <main class="main-content">
            <div class="content-container">
                <article class="prose">
${articleContent}
                </article>
            </div>
        </main>
    </div>

    <script src="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/highlight.min.js"></script>
    <script>hljs.highlightAll();</script>
    <script src="../../js/app.js"></script>
</body>
</html>`;

fs.writeFileSync(destPath, template, 'utf-8');
console.log("Converted successfully!");