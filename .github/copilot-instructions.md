# AI Agent Instructions for Académie IA Intuitive

This document provides guidelines for AI coding agents working on the Académie IA Intuitive educational platform. It contains context on the architecture, developer workflows, and project-specific conventions.

## Big Picture Architecture
- **Tech Stack:** This is a zero-build static site using Semantic HTML5, Modern CSS (Grid/Flexbox/CSS Variables), and Vanilla JavaScript. There are no bundlers (Webpack, Vite) nor frontend frameworks (React, Vue).
- **Content Organization:** The root of the website is located in the `docs/` folder. The homepage is `docs/index.html`, and structural modules/lessons reside in `docs/pages/` and its subdirectories (e.g., `docs/pages/claude/`).
- **Dynamic Navigation:** The sidebar and navigation state are dynamically constructed. To add a new page or lesson, you **must** update the `NAV_STRUCTURE` constant inside `docs/js/app.js`.
- **CSS Architecture:** Styles are heavily separated. Use `docs/css/style.css` for layout and structural UI, and `docs/css/prose.css` for article/typography styling.

## Developer Workflows
- **Local Server:** Because it is a static site without bundlers, serve the `docs/` directory locally to avoid CORS issues. Use `cd docs && python -m http.server 8000` or the VS Code Live Server extension.
- **Deployment:** The site is deployed automatically to GitHub Pages directly from the `docs/` folder. Ensure all relative paths (images, css, js) resolve correctly within the `docs` context.

## Project Conventions & Patterns
- **Primary Language:** The UI, content, code comments, and documentation must be written in **French**.
- **Page Wrapper:** Every new HTML lesson must wrap its main readable content in the following semantic structure:
  ```html
  <div class="reader-grid">
      <aside id="sidebar" class="sidebar"></aside>
      <div class="top-controls"></div>
      <main class="main-content">
          <div class="content-container">
              <article class="prose">
                  <!-- Page content here -->
              </article>
          </div>
      </main>
  </div>
  ```
- **Relative Paths:** Be acutely aware of relative paths. Pages in `docs/pages/` must link to assets using `../css/style.css`, `../js/app.js`, etc. Pages nested deeper (like `docs/pages/claude/`) need `../../`.
- **Math Rendering:** The site utilizes KaTeX for rendering mathematical formulas. Use `$$` for block math, and `\(` `\)` or `$` for inline math.
- **Icons:** The site uses Lucide icons. Instead of importing SVGs, utilize the custom attributes: e.g., `<i data-lucide="chevron-down"></i>`. Ensure the Lucide initialize script (`lucide.createIcons();`) runs or is invoked if injecting icons asynchronously.
- **Syntax Highlighting:** Code blocks use standard `<pre><code>...</code></pre>` tags. Highlighting is applied via highlight.js linked in the HTML `<head>`.
