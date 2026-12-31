// The page the browser shows when Google sends the user back.
import logo from '../../../../resources/logo.svg?raw'

/** The page loads nothing from anywhere: its styles and logo are inside it. */
export const PAGE_HEADERS = {
  'content-type': 'text/html; charset=utf-8',
  'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'"
}

export const signInPage = (signedIn: boolean) => {
  const title = signedIn ? 'You are signed in' : 'Sign-in cancelled'
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · Abstractor</title>
<style>
  :root { color-scheme: light dark; --bg: #f3f4f6; --card: #fff; --line: #d1d5db; --text: #111827; --soft: #4b5563 }
  @media (prefers-color-scheme: dark) {
    :root { --bg: #0d1117; --card: #161b22; --line: #30363d; --text: #f0f6fc; --soft: #9ca3af }
  }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: var(--bg);
    color: var(--text); font: 16px/1.5 system-ui, sans-serif }
  main { width: min(360px, 90vw); box-sizing: border-box; padding: 40px 32px; text-align: center;
    background: var(--card); border: 1px solid var(--line); border-radius: 12px }
  svg { width: 88px; height: 88px }
  h1 { margin: 16px 0 4px; font-size: 22px; font-weight: 600 }
  p { margin: 0; color: var(--soft) }
</style>
</head>
<body>
<main>
${logo}
<h1>${title}</h1>
<p>Close this tab and return to Abstractor.</p>
</main>
</body>
</html>`
}
