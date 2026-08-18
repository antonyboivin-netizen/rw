@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --font-display: "Space Grotesk", system-ui, sans-serif;
  --font-body: "Inter", system-ui, sans-serif;
  --font-mono: "IBM Plex Mono", ui-monospace, monospace;
}

html,
body {
  background-color: #0e1113;
  color: #eef1f2;
}

body {
  font-family: var(--font-body);
}

h1, h2, h3, h4, .font-display {
  font-family: var(--font-display);
  letter-spacing: -0.01em;
}

::selection {
  background-color: var(--org-primary, #e07b18);
  color: #14181a;
}

.card {
  background-color: #161b1e;
  border: 1px solid #2c343a;
  border-radius: 10px;
}

.input {
  background-color: #0e1113;
  border: 1px solid #414b52;
  border-radius: 6px;
  padding: 0.55rem 0.75rem;
  color: #eef1f2;
  font-size: 0.9rem;
  width: 100%;
  transition: border-color 0.15s ease;
}
.input:focus {
  outline: none;
  border-color: var(--org-primary, #e07b18);
}

.btn-primary {
  background-color: var(--org-primary, #e07b18);
  color: #14181a;
  font-weight: 600;
  border-radius: 6px;
  padding: 0.6rem 1.1rem;
  transition: filter 0.15s ease;
}
.btn-primary:hover {
  filter: brightness(1.1);
}
.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-secondary {
  background-color: transparent;
  border: 1px solid #414b52;
  color: #eef1f2;
  font-weight: 500;
  border-radius: 6px;
  padding: 0.6rem 1.1rem;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}
.btn-secondary:hover {
  border-color: #8993A0;
  background-color: #20262a;
}

.label {
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #8993A0;
  font-weight: 600;
  margin-bottom: 0.3rem;
  display: block;
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.72rem;
  font-weight: 600;
  padding: 0.15rem 0.55rem;
  border-radius: 999px;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}
