# MCP Setup Guide

**Version:** 1.0
**Last Updated:** 2025-11-04
**Audience:** Developers using DevFactory

---

## Table of Contents

1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [Two-Tier Architecture](#two-tier-architecture)
4. [Setting Up Foundation MCP Tools](#setting-up-foundation-mcp-tools)
5. [Configuring Claude Code MCP Servers](#configuring-claude-code-mcp-servers)
6. [Getting Your Slack Bot Token](#getting-your-slack-bot-token)
7. [Testing Your Setup](#testing-your-setup)
8. [Troubleshooting](#troubleshooting)
9. [Next Steps](#next-steps)

---

## Overview

DevFactory uses **Model Context Protocol (MCP)** to provide token-efficient operations and enable autonomous agent capabilities. This guide walks you through setting up the complete MCP integration.

### What is MCP?

MCP (Model Context Protocol) is a standardized protocol for AI assistants to interact with external tools and services. Instead of loading entire codebases into context (consuming thousands of tokens), MCP allows targeted queries that use 70-90% fewer tokens.

### Why Two Tiers?

DevFactory uses a two-tier MCP architecture:

1. **Tier 1: Claude Code MCP Servers** - Used during interactive sessions for token efficiency
2. **Tier 2: Application MCP Tools** - Used by spawned agents for autonomous operations

Both tiers provide similar capabilities but are optimized for different use cases.

---

## Prerequisites

Before setting up MCP integration, ensure you have:

### Required Software

- **Node.js** >= 18.0.0
  ```bash
  node --version  # Should show v18.0.0 or higher
  ```

- **npm** >= 9.0.0
  ```bash
  npm --version  # Should show 9.0.0 or higher
  ```

- **Claude Code** (latest version)
  ```bash
  claude --version
  ```

### Required Access

- **Slack Workspace** (if using Slack integration)
  - Admin access to create bot tokens
  - Permission to add apps to workspace

- **GitHub Account** (if using GitHub tools)
  - Personal access token with repo permissions

- **Supabase Project** (if using database tools)
  - Service role key

### DevFactory Foundation

Ensure DevFactory foundation is installed:
```bash
ls ~/.claude/plugins/devFactory/
# Should show: README.md, commands/, agents/, docs/, etc.
```

If not installed, see [DEVFACTORY_SETUP_GUIDE.md](./DEVFACTORY_SETUP_GUIDE.md).

---

## Two-Tier Architecture

Understanding the architecture helps you know which tier to use when.

```
┌─────────────────────────────────────────────────────────────────┐
│                    DevFactory MCP Architecture                   │
└─────────────────────────────────────────────────────────────────┘

TIER 1: Claude Code MCP Servers (Interactive Sessions)
┌────────────────────────────────────────────────────────────────┐
│  ~/.claude/settings.json                                        │
│                                                                  │
│  ┌──────────────┐  ┌───────────────┐  ┌──────────────┐       │
│  │ Slack MCP    │  │ Filesystem    │  │  Git MCP     │       │
│  │ Server       │  │ MCP Server    │  │  (optional)  │       │
│  └──────┬───────┘  └───────┬───────┘  └──────┬───────┘       │
└─────────┼──────────────────┼─────────────────┼────────────────┘
          │                  │                  │
          └─────────▼────────┴──────────▼───────┘
                    │                   │
          Used by YOU during      Used for token-efficient
          interactive Claude      queries like "find all
          Code sessions           files modified today"
                    │
                    │
┌───────────────────┼────────────────────────────────────────────┐
│                   ▼                                             │
│         User <──> Claude Code Session                           │
│                   │                                             │
│                   │ When you run /orchestrate-tasks            │
│                   │ or agents are spawned                       │
│                   ▼                                             │
└───────────────────┼────────────────────────────────────────────┘
                    │
TIER 2: Application MCP Tools (Spawned Agents)
┌───────────────────┼────────────────────────────────────────────┐
│  ~/.claude/plugins/devFactory/mcp/                             │
│                   │                                             │
│  ┌────────────────▼──────────────────────────┐                │
│  │  tools.ts - Tool Registry & Executor      │                │
│  │  - getMCPTools() → 18 tool definitions    │                │
│  │  - executeMCPTool() → Executes tools      │                │
│  └────┬────┬────┬────┬────┬────────────────┘                │
│       │    │    │    │    │                                   │
│  ┌────▼─┐ ┌▼───┐ ┌▼──┐ ┌▼─┐ ┌▼────────┐                    │
│  │Supa- │ │Git-│ │Bash│ │FS│ │Slack    │                    │
│  │base  │ │Hub │ │    │ │  │ │(5 tools)│                    │
│  │(2)   │ │(6) │ │(1) │ │(4)│ │         │                    │
│  └──────┘ └────┘ └────┘ └──┘ └─────────┘                    │
│                                                                 │
│  Used by spawned agents for autonomous operations              │
└─────────────────────────────────────────────────────────────────┘
```

### When to Use Each Tier

**Use Tier 1 (Claude Code MCP Servers) when:**
- You're working interactively in Claude Code
- You need to query large codebases efficiently
- You want to save tokens during exploration
- You're reading files, searching code, checking git status

**Use Tier 2 (Application MCP Tools) when:**
- Running `/orchestrate-tasks` or `/implement-tasks`
- Spawning specialist agents
- Building autonomous workflows
- Agents need to perform operations independently

---

## Setting Up Foundation MCP Tools

Foundation MCP tools are used by spawned agents. If you're using DevFactory's orchestration features, you need these.

### Step 1: Verify MCP Directory Exists

```bash
ls ~/.claude/plugins/devFactory/mcp/
```

**Expected output:**
```
types.ts
tools.ts
supabase.ts
github.ts
filesystem.ts
bash.ts
slack.ts
README.md
examples/
__tests__/
```

If the directory doesn't exist, it will be created during the full MCP integration implementation.

### Step 2: Install Required Dependencies

The MCP tools require several npm packages. These are typically installed at the project level:

```bash
# In your DevFactory project (e.g., IntegrationDirector)
cd /path/to/your/project

# Install MCP dependencies
npm install @slack/web-api @octokit/rest @supabase/supabase-js
```

### Step 3: Verify Tools Load Correctly

Create a test script to verify the tools load:

```bash
# Create test-mcp-tools.js
cat > test-mcp-tools.js << 'EOF'
const { getMCPTools } = require('~/.claude/plugins/devFactory/mcp/tools.ts');

async function test() {
  const tools = getMCPTools();
  console.log(`Loaded ${tools.length} MCP tools:`);
  tools.forEach(tool => {
    console.log(`  - ${tool.name}: ${tool.description}`);
  });
}

test();
EOF

# Run test
node test-mcp-tools.js
```

**Expected output:**
```
Loaded 18 MCP tools:
  - supabase_execute_sql: Execute SQL query on Supabase database
  - supabase_read_schema: Read current database schema
  - github_read_file: Read file from GitHub repository
  - github_create_file: Create new file in GitHub repository
  ...
  - slack_send_message: Send message to Slack channel
  - slack_send_dm: Send direct message to Slack user
  ...
```

### Step 4: Configure Credentials

Application MCP tools require credentials to be passed when executing. Set up environment variables:

```bash
# Add to ~/.bashrc or ~/.zshrc
export ANTHROPIC_API_KEY="sk-ant-..."
export GITHUB_TOKEN="ghp_..."
export GITHUB_REPO="yourusername/yourrepo"
export SUPABASE_URL="https://your-project.supabase.co"
export SUPABASE_SERVICE_KEY="eyJ..."
export SLACK_BOT_TOKEN="xoxb-..."
export SLACK_TEAM_ID="T..."

# Reload shell config
source ~/.bashrc  # or source ~/.zshrc
```

---

## Configuring Claude Code MCP Servers

Claude Code MCP servers enable token-efficient queries during interactive sessions.

### Step 1: Create settings.json

Check if the file exists:
```bash
ls ~/.claude/settings.json
```

If it doesn't exist, create it:
```bash
cat > ~/.claude/settings.json << 'EOF'
{
  "mcpServers": {}
}
EOF
```

If it exists, back it up first:
```bash
cp ~/.claude/settings.json ~/.claude/settings.json.backup
```

### Step 2: Configure Slack MCP Server

Add Slack MCP server configuration:

```json
{
  "mcpServers": {
    "slack": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-slack"],
      "env": {
        "SLACK_BOT_TOKEN": "${SLACK_BOT_TOKEN}",
        "SLACK_TEAM_ID": "${SLACK_TEAM_ID}"
      }
    }
  }
}
```

**What this does:**
- Runs the official Slack MCP server via npx
- Passes your Slack credentials from environment variables
- Enables Slack operations during Claude Code sessions

### Step 3: Configure Filesystem MCP Server

Add filesystem access for efficient file operations:

```json
{
  "mcpServers": {
    "slack": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-slack"],
      "env": {
        "SLACK_BOT_TOKEN": "${SLACK_BOT_TOKEN}",
        "SLACK_TEAM_ID": "${SLACK_TEAM_ID}"
      }
    },
    "filesystem": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "/home/john/projects"
      ]
    }
  }
}
```

**Important:** Replace `/home/john/projects` with your actual projects directory.

**Security Note:** The filesystem server will only have access to the directory you specify. Choose carefully!

### Step 4: Configure Git MCP Server (Optional)

Add Git operations if needed:

```json
{
  "mcpServers": {
    "slack": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-slack"],
      "env": {
        "SLACK_BOT_TOKEN": "${SLACK_BOT_TOKEN}",
        "SLACK_TEAM_ID": "${SLACK_TEAM_ID}"
      }
    },
    "filesystem": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "/home/john/projects"
      ]
    },
    "git": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-git"],
      "env": {
        "GIT_REPO_PATH": "/home/john/projects"
      }
    }
  }
}
```

### Step 5: Verify Configuration

Validate your JSON syntax:
```bash
cat ~/.claude/settings.json | jq .
```

If you see formatted JSON output, your syntax is correct. If you see an error, fix the JSON syntax.

### Step 6: Restart Claude Code

MCP servers are loaded when Claude Code starts. Restart to load your configuration:

```bash
# Exit Claude Code
exit

# Start new session
claude
```

You should see messages indicating MCP servers are loading:
```
Loading MCP servers...
  ✓ slack
  ✓ filesystem
  ✓ git
```

---

## Getting Your Slack Bot Token

To use Slack MCP integration, you need a bot token from your workspace.

### Step 1: Create Slack App

1. Go to https://api.slack.com/apps
2. Click **"Create New App"**
3. Choose **"From scratch"**
4. Enter:
   - **App Name:** "DevFactory Bot"
   - **Workspace:** Select your workspace
5. Click **"Create App"**

### Step 2: Add Bot Scopes

1. In your app settings, go to **"OAuth & Permissions"**
2. Scroll to **"Scopes"** section
3. Under **"Bot Token Scopes"**, add:
   - `chat:write` - Send messages
   - `chat:write.public` - Send messages to public channels
   - `channels:read` - List public channels
   - `channels:history` - Read channel history (optional)
   - `files:write` - Upload files
   - `users:read` - Read user information
   - `im:write` - Send direct messages

### Step 3: Install App to Workspace

1. Scroll to top of **"OAuth & Permissions"** page
2. Click **"Install to Workspace"**
3. Review permissions and click **"Allow"**
4. Copy the **"Bot User OAuth Token"**
   - Starts with `xoxb-`
   - Example: `xoxb-YOUR-BOT-TOKEN-HERE`

### Step 4: Get Team ID

1. Go to https://api.slack.com/methods/auth.test/test
2. Paste your bot token
3. Click **"Test Method"**
4. Copy the `team_id` from the response
   - Starts with `T`
   - Example: `T1234567890`

### Step 5: Set Environment Variables

Add to your shell profile:

```bash
# Add to ~/.bashrc or ~/.zshrc
export SLACK_BOT_TOKEN="xoxb-YOUR-BOT-TOKEN-HERE"
export SLACK_TEAM_ID="TYOURTEAMID"

# Reload shell
source ~/.bashrc  # or source ~/.zshrc
```

### Step 6: Verify Variables

```bash
echo $SLACK_BOT_TOKEN | grep "xoxb-"
echo $SLACK_TEAM_ID | grep "T"
```

Both commands should output your tokens.

---

## Testing Your Setup

Let's verify everything works correctly.

### Test 1: Verify MCP Servers Load

Start Claude Code and look for server loading messages:

```bash
claude
```

Expected output:
```
Loading MCP servers...
  ✓ slack
  ✓ filesystem
  ✓ git (if configured)

Claude Code ready.
```

### Test 2: Test Filesystem MCP

In Claude Code, ask:
```
List all TypeScript files modified in the last 24 hours
```

Claude should use the filesystem MCP server to efficiently query files without loading everything into context.

### Test 3: Test Slack MCP (Application Tool)

Create a test script:

```javascript
// test-slack.js
const { executeMCPTool } = require('~/.claude/plugins/devFactory/mcp/tools.ts');

async function testSlack() {
  const result = await executeMCPTool(
    'slack_send_message',
    {
      channel: 'C1234567890',  // Replace with your channel ID
      text: 'DevFactory MCP Test - ' + new Date().toISOString()
    },
    {
      slack_bot_token: process.env.SLACK_BOT_TOKEN
    }
  );

  console.log('Result:', result);

  if (result.success) {
    console.log('✓ Slack message sent successfully!');
  } else {
    console.log('✗ Failed:', result.error);
  }
}

testSlack();
```

Run it:
```bash
node test-slack.js
```

Expected output:
```
Result: { success: true, data: { ts: '1234567890.123456', channel: 'C1234567890' } }
✓ Slack message sent successfully!
```

Check your Slack channel - you should see the test message!

### Test 4: Verify Token Efficiency

Compare token usage with and without MCP:

**Without MCP (loading files manually):**
```bash
# Load all files to find TypeScript files
ls -R *.ts | wc -l
# Loads all file contents into context
# Estimated: 50,000 tokens
```

**With MCP (targeted query):**
```
# In Claude Code session
Find all TypeScript files in the project
```

MCP queries the filesystem directly and returns only the list.
- Estimated: 500 tokens
- **Savings: 99%**

---

## Troubleshooting

### Problem: MCP Servers Don't Load

**Symptoms:**
```
Error loading MCP server: slack
```

**Solutions:**

1. **Check JSON syntax:**
   ```bash
   cat ~/.claude/settings.json | jq .
   ```
   Fix any JSON errors.

2. **Verify environment variables:**
   ```bash
   echo $SLACK_BOT_TOKEN
   echo $SLACK_TEAM_ID
   ```
   Ensure they're set and not empty.

3. **Check npx is available:**
   ```bash
   npx --version
   ```
   If not found, install Node.js.

4. **Check network connectivity:**
   ```bash
   ping api.slack.com
   ```

### Problem: Slack Messages Not Sending

**Symptoms:**
```
Result: { success: false, error: 'invalid_auth' }
```

**Solutions:**

1. **Verify bot token format:**
   - Should start with `xoxb-`
   - No extra spaces or quotes

2. **Check bot permissions:**
   - Go to https://api.slack.com/apps
   - Select your app
   - Check "OAuth & Permissions"
   - Ensure `chat:write` scope is added

3. **Verify bot is in channel:**
   - In Slack, type `/invite @DevFactory Bot`
   - Or make the channel public

4. **Check channel ID format:**
   - Should start with `C`
   - Example: `C1234567890`
   - Find it: Right-click channel → "View channel details" → Copy ID from URL

### Problem: Filesystem MCP Can't Access Files

**Symptoms:**
```
Error: EACCES: permission denied
```

**Solutions:**

1. **Check directory path:**
   ```bash
   ls /home/john/projects  # Should list your projects
   ```

2. **Check permissions:**
   ```bash
   ls -ld /home/john/projects
   ```
   Ensure you have read/write access.

3. **Use absolute paths:**
   - Always use `/home/john/projects`, not `~/projects`
   - MCP servers need absolute paths

### Problem: Application MCP Tools Not Found

**Symptoms:**
```
Error: Cannot find module '~/.claude/plugins/devFactory/mcp/tools.ts'
```

**Solutions:**

1. **Verify directory exists:**
   ```bash
   ls ~/.claude/plugins/devFactory/mcp/
   ```

2. **Check file permissions:**
   ```bash
   ls -l ~/.claude/plugins/devFactory/mcp/tools.ts
   ```
   Should be readable.

3. **Install TypeScript if needed:**
   ```bash
   npm install -g typescript ts-node
   ```

### Problem: Environment Variables Not Loading

**Symptoms:**
Variables are undefined when scripts run.

**Solutions:**

1. **Check which shell you're using:**
   ```bash
   echo $SHELL
   ```
   - If `/bin/bash`: Edit `~/.bashrc`
   - If `/bin/zsh`: Edit `~/.zshrc`

2. **Source the correct file:**
   ```bash
   source ~/.bashrc  # or ~/.zshrc
   ```

3. **Verify variables are exported:**
   ```bash
   export SLACK_BOT_TOKEN="xoxb-..."
   # Note the "export" keyword
   ```

4. **Check for typos:**
   ```bash
   printenv | grep SLACK
   ```
   Should show both SLACK_BOT_TOKEN and SLACK_TEAM_ID.

---

## Next Steps

Now that MCP is set up, you can:

1. **Read the Token Efficiency Guide**
   - See [TOKEN_EFFICIENCY.md](./TOKEN_EFFICIENCY.md)
   - Learn best practices for token savings
   - Understand measurement strategies

2. **Explore MCP Tools**
   - See [~/.claude/plugins/devFactory/mcp/README.md](../mcp/README.md)
   - Review all 18 available tools
   - Check code examples

3. **Build Multi-Tool Workflows**
   - See [examples/integration-example.ts](../mcp/examples/integration-example.ts)
   - Learn to combine GitHub + Slack
   - Create automated reports

4. **Set Up Daily Reports**
   - Configure IntegrationDirector daily report
   - Send to Slack automatically
   - Track project progress

5. **Optimize Your Projects**
   - Identify token-heavy operations
   - Replace with MCP queries
   - Measure token savings

---

## Reference

### Environment Variables Summary

```bash
# Required for Claude Code MCP Servers
export SLACK_BOT_TOKEN="xoxb-..."     # From Slack app OAuth page
export SLACK_TEAM_ID="T..."           # From auth.test API method

# Required for Application MCP Tools
export ANTHROPIC_API_KEY="sk-ant-..."  # For spawned agents
export GITHUB_TOKEN="ghp_..."          # For GitHub operations
export GITHUB_REPO="user/repo"         # Your repository
export SUPABASE_URL="https://..."      # Supabase project URL
export SUPABASE_SERVICE_KEY="eyJ..."   # Supabase service key
```

### File Locations

```
~/.claude/
├── settings.json              # Claude Code MCP server config
└── plugins/devFactory/
    ├── mcp/                   # Application MCP tools
    │   ├── tools.ts           # Tool registry
    │   ├── slack.ts           # Slack implementation
    │   └── examples/          # Usage examples
    └── docs/
        ├── MCP_SETUP_GUIDE.md        # This file
        └── TOKEN_EFFICIENCY.md       # Token savings guide
```

### Quick Commands

```bash
# Verify MCP tools load
node -e "console.log(require('~/.claude/plugins/devFactory/mcp/tools.ts').getMCPTools().length)"

# Test Slack connection
curl -H "Authorization: Bearer $SLACK_BOT_TOKEN" \
  https://slack.com/api/auth.test

# Validate settings.json
cat ~/.claude/settings.json | jq .

# Check environment variables
printenv | grep -E "SLACK|GITHUB|SUPABASE|ANTHROPIC"
```

---

## Support

**Issues:**
- Check troubleshooting section above
- Review [ENVIRONMENT_SETUP.md](./ENVIRONMENT_SETUP.md)
- Verify all prerequisites are met

**Documentation:**
- [MCP Tools Reference](../mcp/README.md)
- [Token Efficiency Guide](./TOKEN_EFFICIENCY.md)
- [DevFactory Quick Start](./DEVFACTORY_QUICK_START.md)

**Token Efficiency:**
- Target: 70-90% reduction in token usage
- Measure with before/after tests
- See TOKEN_EFFICIENCY.md for detailed examples

---

**Setup complete! You're ready to use DevFactory's MCP integration.**
