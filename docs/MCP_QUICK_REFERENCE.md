# MCP Quick Reference Card

**Quick access guide for DevFactory MCP tools**

---

## Getting Started (3 Steps)

### 1. Set Environment Variables (Slack only)
```bash
export SLACK_BOT_TOKEN="xoxb-your-token"
export SLACK_TEAM_ID="T-your-team-id"
```

### 2. Restart Claude Code
MCP servers load at startup. After setting variables, restart Claude Code.

### 3. Verify Setup
```bash
# Check MCP servers loaded
/mcp list

# Run tool loading test
node ~/.claude/plugins/devFactory/mcp/__tests__/test-tool-loading.js
```

---

## 18 Available MCP Tools

### Supabase (2)
- `supabase_execute_sql` - Execute SQL queries
- `supabase_read_schema` - Read database schema

### GitHub (6)
- `github_read_file` - Read file from repository
- `github_create_file` - Create/update file
- `github_create_branch` - Create new branch
- `github_create_pr` - Create pull request
- `github_enable_auto_merge` - Enable PR auto-merge
- `github_merge_pr` - Merge pull request

### Filesystem (4)
- `filesystem_read_file` - Read local file
- `filesystem_write_file` - Write to local file
- `filesystem_list_files` - List directory contents
- `filesystem_file_exists` - Check file existence

### Bash (1)
- `bash_execute` - Execute shell commands

### Slack (5)
- `slack_send_message` - Send message to channel
- `slack_send_dm` - Send direct message
- `slack_upload_file` - Upload file to channel
- `slack_list_channels` - List available channels
- `slack_post_thread_reply` - Reply to thread

---

## Common Usage Patterns

### Send Slack Message
```typescript
await executeMCPTool('slack_send_message', {
  channel: 'C1234567890',
  text: 'Hello from DevFactory!'
}, credentials);
```

### List Files in Directory
```typescript
await executeMCPTool('filesystem_list_files', {
  directory: '/path/to/dir',
  pattern: '*.ts'
}, credentials);
```

### Create GitHub PR
```typescript
await executeMCPTool('github_create_pr', {
  title: 'Add new feature',
  head: 'feature-branch',
  base: 'main',
  body: 'Description here'
}, credentials);
```

### Execute Bash Command
```typescript
await executeMCPTool('bash_execute', {
  command: 'npm test',
  cwd: '/project/path'
}, credentials);
```

---

## Test Scripts

### Test Tool Loading
```bash
node ~/.claude/plugins/devFactory/mcp/__tests__/test-tool-loading.js
```
Verifies all 18 tools load correctly.

### Test Slack Integration
```bash
node ~/.claude/plugins/devFactory/mcp/__tests__/test-slack-send.js [channel-id]
```
Sends test message to Slack channel.

### Test Token Efficiency
```bash
node ~/.claude/plugins/devFactory/mcp/__tests__/test-token-efficiency.js
```
Demonstrates 99.3% average token savings.

---

## Documentation

| Guide | Lines | Purpose |
|-------|-------|---------|
| MCP_SETUP_GUIDE.md | 813 | Complete setup instructions |
| TOKEN_EFFICIENCY.md | 749 | Token savings optimization |
| MCP_ENV_SETUP.md | 213 | Environment variable setup |
| MCP_DEPENDENCIES.md | 183 | Package requirements |

**Location:** `~/.claude/plugins/devFactory/docs/`

---

## Examples

| Example | Lines | Coverage |
|---------|-------|----------|
| bash-example.ts | 434 | Bash command patterns |
| slack-example.ts | 473 | 8 Slack integrations |
| integration-example.ts | 736 | Multi-tool workflows |

**Location:** `~/.claude/plugins/devFactory/mcp/examples/`

---

## Token Efficiency Tips

✅ **Use MCP for file operations** (99.6% savings)
✅ **Use MCP for function extraction** (97.7% savings)
✅ **Use MCP for directory listings** (99%+ savings)
⚠️ **Avoid MCP for very small files** (may be less efficient)

**Average Savings:** 99.3% across typical operations

---

## Troubleshooting

### Slack: "channel_not_found"
- Check channel ID is correct
- Ensure bot added to channel: `/invite @bot-name`

### Slack: "invalid_auth"
- Verify SLACK_BOT_TOKEN is set
- Token should start with "xoxb-"
- Check token hasn't been revoked

### MCP servers not loading
- Restart Claude Code
- Check settings.json syntax: `python3 -m json.tool ~/.claude/settings.json`
- Verify environment variables set

### Tool not found
- Run test-tool-loading.js to verify tools
- Check tools.ts has tool definition
- Ensure correct tool name (e.g., slack_send_message not slackSendMessage)

---

## Support Resources

- Setup Guide: `~/.claude/plugins/devFactory/docs/MCP_SETUP_GUIDE.md`
- Integration Report: `.devfactory/specs/2025-11-04-mcp-full-integration/verification/integration-test-report.md`
- GitHub: https://github.com/your-org/devfactory
- Slack: https://api.slack.com/apps

---

**Quick Reference v1.0**
**Last Updated:** 2025-11-04
**Status:** Production Ready
