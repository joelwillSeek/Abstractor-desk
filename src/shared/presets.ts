import { emptyCommands } from './platform'
import type { Commands, ToolInput } from './types'

export type Preset = ToolInput & { presetId: string }

const preset = (
  presetId: string,
  name: string,
  commands: Commands,
  extra: Partial<Omit<ToolInput, 'presetId'>> = {}
): Preset => ({
  presetId,
  name,
  commands,
  kind: 'tool',
  stopCommands: emptyCommands(),
  port: null,
  transport: null,
  trigger: 'off',
  schedule: null,
  ...extra
})

const same = (command: string): Commands => ({ macos: command, linux: command, windows: command })

export const TOOL_PRESETS: Preset[] = [
  preset(
    'postgres-redis',
    'Postgres + Redis',
    {
      macos: 'brew services start postgresql@16 && brew services start redis',
      linux: 'sudo systemctl start postgresql redis-server',
      windows: 'docker compose up -d db redis'
    },
    {
      port: 5432,
      stopCommands: {
        macos: 'brew services stop postgresql@16 && brew services stop redis',
        linux: 'sudo systemctl stop postgresql redis-server',
        windows: 'docker compose stop db redis'
      }
    }
  ),
  preset(
    'web-vite',
    'Web App (Vite)',
    { macos: 'npm run dev', linux: 'npm run dev -- --host', windows: 'npm.cmd run dev' },
    { port: 5173 }
  ),
  preset(
    'api-gateway',
    'API Gateway',
    {
      macos: 'go run ./cmd/server',
      linux: 'CGO_ENABLED=0 go run ./cmd/server',
      windows: 'go run .\\cmd\\server'
    },
    { port: 8080 }
  ),
  preset('stripe-tunnel', 'Stripe Webhook Tunnel', {
    macos: 'stripe listen --forward-to localhost:8080/hooks',
    linux: 'stripe listen --forward-to 127.0.0.1:8080/hooks',
    windows: 'stripe.exe listen --forward-to localhost:8080/hooks'
  }),
  preset(
    'mailpit',
    'Mailpit Inbox',
    {
      macos: 'brew services start mailpit',
      linux: 'docker start mailpit',
      windows: 'scoop update mailpit && mailpit.exe'
    },
    {
      port: 8025,
      stopCommands: { macos: 'brew services stop mailpit', linux: 'docker stop mailpit', windows: '' }
    }
  ),
  preset(
    'localstack-s3',
    'Localstack S3',
    {
      macos: 'docker compose up -d localstack',
      linux: 'docker compose up -d localstack',
      windows: 'docker compose -f docker-compose.win.yml up -d localstack'
    },
    {
      port: 4566,
      stopCommands: {
        macos: 'docker compose stop localstack',
        linux: 'docker compose stop localstack',
        windows: 'docker compose -f docker-compose.win.yml stop localstack'
      }
    }
  ),
  preset('homebrew-watch', 'Homebrew Tap Watch', {
    macos: 'brew update && brew outdated',
    linux: '',
    windows: ''
  }),
  preset('wsl-docker-bridge', 'WSL2 Docker Bridge', {
    macos: '',
    linux: '',
    windows: 'wsl -d Ubuntu -- sudo service docker start'
  })
]

const mcp = (presetId: string, name: string, commands: Commands) =>
  preset(presetId, name, commands, { kind: 'mcp', transport: 'stdio' })

export const MCP_PRESETS: Preset[] = [
  mcp('mcp-filesystem', 'Filesystem MCP', {
    macos: 'npx -y @modelcontextprotocol/server-filesystem ~/Workspace',
    linux: 'npx -y @modelcontextprotocol/server-filesystem ~/Workspace',
    windows: 'npx.cmd -y @modelcontextprotocol/server-filesystem %USERPROFILE%\\Workspace'
  }),
  mcp('mcp-github', 'GitHub MCP', {
    ...same('npx -y @modelcontextprotocol/server-github'),
    windows: 'npx.cmd -y @modelcontextprotocol/server-github'
  }),
  mcp('mcp-postgres', 'Postgres MCP', {
    ...same('npx -y @modelcontextprotocol/server-postgres postgresql://localhost:5432/app'),
    windows: 'npx.cmd -y @modelcontextprotocol/server-postgres postgresql://localhost:5432/app'
  })
]
