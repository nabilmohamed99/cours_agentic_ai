const fs = require('fs');
const path = require('path');

const srcDir = 'C:/Users/rog/Downloads/Kimi_Agent_Reproduction HTML du site/claude-section/claude';
const destDir = 'C:/Users/rog/Downloads/cours_agentic/docs/pages/claude';

function walkDir(dir, callback) {
    fs.readdirSync(dir).forEach(f => {
        const dirPath = path.join(dir, f);
        const isDirectory = fs.statSync(dirPath).isDirectory();
        if (isDirectory) {
            walkDir(dirPath, callback);
        } else if (dirPath.endsWith('.html')) {
            callback(dirPath);
        }
    });
}

walkDir(srcDir, (srcPath) => {
    const relPath = path.relative(srcDir, srcPath);
    const destPath = path.join(destDir, relPath);

    // Ensure destination dir exists
    fs.mkdirSync(path.dirname(destPath), { recursive: true });

    const srcBase = fs.readFileSync(srcPath, 'utf-8');
    const pieces = srcBase.split('<article class="prose">');
    if (pieces.length < 2) {
        console.warn("Skipping " + srcPath + " - no <article class='prose'> found");
        // If it's pure HTML, we might just copy it or we just copy everything.
        // Actually, if it doesn't have it, let's just copy it raw?
        return;
    }

    let articleContent = pieces[1].split('</article>')[0];

    // the paths for css and JS in the template should be relative:
    // for `docs/pages/claude/xxx.html`, the root `docs/` is `../../`.
    // for `docs/pages/claude/modules/xxx.html`, the root `docs/` is `../../../`.
    const depth = relPath.split(path.sep).length;
    // relPath inside claude/ -> depth 1 (e.g. playground.html) => needs ../../
    // relPath inside claude/modules/ -> depth 2 (e.g. modules/h.html) => needs ../../../
    const prefix = '../'.repeat(depth + 1);

    // Kimi links corrections:
    // Any link starting with `claude/` should just be local or from current?
    // They are relative to `docs/pages/claude/`, so `claude/foo` doesn't make sense if we are IN `claude/`.
    // Better to just leave them if they are relative, or fix standard `claude/` if it exists.
    // E.g. href="claude/playground.html" from `claude.html` was already handled.
    // In sub-pages, Kimi might have href="index.html" which should point to `docs/index.html`.
    articleContent = articleContent.replace(/href="index\.html"/g, `href="${prefix}index.html"`);

    const template = `<!DOCTYPE html>
<html lang="fr" class="theme-dark">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Claude Code - Académie IA Intuitive</title>
    <link rel="stylesheet" href="${prefix}css/style.css">
    <link rel="stylesheet" href="${prefix}css/prose.css">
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
    <script src="${prefix}js/app.js"></script>
</body>
</html>`;

    fs.writeFileSync(destPath, template, 'utf-8');
    console.log("Converted: " + destPath);
});
