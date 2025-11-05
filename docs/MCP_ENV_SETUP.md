# MCP Environment Variables Setup Guide

## Overview
This guide explains how to configure environment variables required for the Model Context Protocol (MCP) servers used in Claude Code integration.

## Required Environment Variables

### SLACK_BOT_TOKEN
The authentication token for your Slack bot.

**How to get your Slack Bot Token:**

1. Go to [Slack App Management](https://api.slack.com/apps)
2. Select or create your app
3. Navigate to "OAuth & Permissions" in the left sidebar
4. Under "Bot Token Scopes", ensure the following scopes are added:
   - `chat:write`
   - `channels:history`
   - `channels:read`
   - `users:read`
   - `team:read`
5. Copy the "Bot User OAuth Token" (starts with `xoxb-`)
6. Keep this token secure - never commit it to version control

### SLACK_TEAM_ID
The Workspace ID (Team ID) for your Slack workspace.

**How to get your Slack Team ID:**

1. Open your Slack workspace in a browser
2. Look at the URL: `https://app.slack.com/client/T1234567/`
3. The `T1234567` portion is your Team ID
4. Alternatively, you can find it in Slack App settings under "Basic Information"

## Setup Instructions

### Option 1: Shell Profile (Recommended for Local Development)

Add these environment variables to your shell profile file (`~/.bashrc`, `~/.zshrc`, or `~/.bash_profile`):

```bash
# Slack MCP Configuration
export SLACK_BOT_TOKEN="xoxb-your-token-here"
export SLACK_TEAM_ID="T1234567890"
```

Then reload your shell:
```bash
source ~/.bashrc
# or
source ~/.zshrc
```

### Option 2: Environment File (.env)

Create a `.env` file in your project root:

```env
SLACK_BOT_TOKEN=xoxb-your-token-here
SLACK_TEAM_ID=T1234567890
```

Load it before running Claude Code:
```bash
source .env
```

### Option 3: System Environment Variables

Set environment variables system-wide using your system's configuration:

**Linux/Mac:**
```bash
echo 'export SLACK_BOT_TOKEN="xoxb-your-token-here"' >> ~/.bashrc
echo 'export SLACK_TEAM_ID="T1234567890"' >> ~/.bashrc
source ~/.bashrc
```

**Windows (PowerShell):**
```powershell
[Environment]::SetEnvironmentVariable("SLACK_BOT_TOKEN", "xoxb-your-token-here", "User")
[Environment]::SetEnvironmentVariable("SLACK_TEAM_ID", "T1234567890", "User")
```

## Claude Code Configuration

The MCP servers are configured in `~/.claude/settings.json`:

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
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "/home/john/projects"]
    }
  }
}
```

The `${SLACK_BOT_TOKEN}` and `${SLACK_TEAM_ID}` variables reference your shell environment variables.

## Verification

### Test Environment Variables Are Set

```bash
echo $SLACK_BOT_TOKEN
echo $SLACK_TEAM_ID
```

Both should output their respective values. If they're empty, your environment variables aren't set correctly.

### Test Slack MCP Server

Once environment variables are configured:

```bash
# Install dependencies
npm install -g @modelcontextprotocol/server-slack

# Test the server (in a new shell with env vars loaded)
npx @modelcontextprotocol/server-slack
```

### Test Filesystem MCP Server

```bash
# Install and test filesystem server
npm install -g @modelcontextprotocol/server-filesystem

# Test the server
npx @modelcontextprotocol/server-filesystem /home/john/projects
```

## Troubleshooting

### Issue: "SLACK_BOT_TOKEN is not defined"

**Solution:**
- Verify the environment variable is set: `echo $SLACK_BOT_TOKEN`
- Make sure you've reloaded your shell after editing profile files: `source ~/.bashrc`
- Check that you're using the correct shell (bash vs. zsh)

### Issue: "Cannot find module '@modelcontextprotocol/server-slack'"

**Solution:**
- Ensure Node.js and npm are installed
- The MCP server will auto-install when first run with `npx -y`
- Force reinstall: `npm install -g @modelcontextprotocol/server-slack`

### Issue: Slack connection fails with "Invalid token"

**Solution:**
- Verify you're using a "Bot User OAuth Token" (starts with `xoxb-`)
- Check that the token hasn't been rotated or revoked in Slack settings
- Ensure the bot has the correct OAuth scopes
- Verify the token doesn't have leading/trailing spaces

### Issue: "Filesystem path not found"

**Solution:**
- Verify `/home/john/projects` exists: `ls -la /home/john/projects`
- Ensure you have read permissions on the directory
- Update the path in `~/.claude/settings.json` if using a different location

### Issue: Claude Code doesn't recognize MCP servers

**Solution:**
- Verify `~/.claude/settings.json` exists and has valid JSON
- Validate with: `python3 -m json.tool ~/.claude/settings.json`
- Restart Claude Code after modifying settings
- Check Claude Code logs for MCP initialization errors

## Security Best Practices

1. **Never commit secrets to version control**
   - Add `.env` to `.gitignore`
   - Don't hardcode tokens in `settings.json`
   - Always use environment variable references like `${SLACK_BOT_TOKEN}`

2. **Rotate tokens regularly**
   - Review and regenerate Slack bot tokens periodically
   - Update environment variables when tokens are rotated

3. **Limit token permissions**
   - Only add necessary OAuth scopes to your Slack bot
   - Restrict file access in filesystem MCP to needed directories

4. **Monitor token usage**
   - Review Slack's audit logs for unusual activity
   - Monitor logs for MCP server errors

## Additional Resources

- [Slack API Documentation](https://api.slack.com/)
- [Model Context Protocol Specification](https://modelcontextprotocol.io/)
- [Claude Code Documentation](https://claude.com/docs)

## Support

For issues with Slack MCP integration, check:
- Slack App error logs in [Slack App Management](https://api.slack.com/apps)
- Claude Code debug logs in `~/.claude/debug/`

For general MCP questions, refer to the Model Context Protocol documentation.
