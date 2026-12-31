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
  :root { color-scheme: light dark; --bg: #faf9f5; --card: #fff; --line: #e3e1da; --text: #1d252c; --soft: #5b6a74 }
  @media (prefers-color-scheme: dark) {
    :root { --bg: #141a21; --card: #1b232c; --line: #2c3742; --text: #e6edf2; --soft: #9fb0bc }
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
