# MCP (Model Context Protocol) Integrations

This directory contains MCP server implementations that provide AI agents with tools to interact with external services and systems.

## Overview

DevFactory uses MCP servers to give AI agents access to:
- **Database operations** (Supabase) - 2 tools
- **Version control** (GitHub) - 6 tools
- **Terminal/Shell operations** (Bash) - 1 tool
- **Filesystem operations** - 4 tools
- **Slack communication** (NEW) - 5 tools

**Total: 18 MCP tools**

These tools enable agents to autonomously perform development tasks like:
- Creating and modifying code files
- Running tests and builds
- Managing database schemas
- Creating pull requests
- Installing dependencies
- Sending Slack notifications
- Uploading files to Slack
- Generating daily reports

## Available MCP Servers

### 1. Supabase MCP Server (`supabase.ts`)

Provides database operations through Supabase.

**Available Tools:**
- `supabase_execute_sql` - Execute SQL queries
- `supabase_read_schema` - Read database schema

**Documentation:** See [Supabase SDK Docs](https://supabase.com/docs)

---

### 2. GitHub MCP Server (`github.ts`)

Provides version control and repository operations.

**Available Tools:**
- `github_read_file` - Read files from repository
- `github_create_file` - Create or update files
- `github_create_branch` - Create new branches
- `github_create_pr` - Create pull requests
- `github_merge_pr` - Merge pull requests

**Documentation:** See [GitHub REST API Docs](https://docs.github.com/en/rest)

---

### 3. Bash/Terminal MCP Server (`bash.ts`)

Provides shell command execution and filesystem operations.

**Available Tools:**
- `bash_execute` - Execute single bash command
- `filesystem_read_file` - Read file from filesystem
- `filesystem_write_file` - Write file to filesystem
- `filesystem_list_files` - List files in directory
- `filesystem_file_exists` - Check if file/directory exists

**Documentation:** See [README-BASH.md](./README-BASH.md) for detailed docs and examples

**Use Cases:**
```typescript
// Install dependencies
await executeMCPTool('bash_execute', {
  command: 'npm install'
}, credentials);

// Run tests
await executeMCPTool('bash_execute', {
  command: 'npm test',
  cwd: './project'
}, credentials);
```

---

### 4. Slack MCP Server (`slack.ts`) ✨ NEW

Provides Slack communication capabilities for notifications and reporting.

**Available Tools:**
- `slack_send_message` - Send message to channel with formatting
- `slack_send_dm` - Send direct message to user
- `slack_upload_file` - Upload file to channel
- `slack_list_channels` - List all accessible channels
- `slack_post_thread_reply` - Reply in thread

**Use Cases:**
```typescript
// Send simple notification
await executeMCPTool('slack_send_message', {
  channel: '#engineering',
  text: 'Deployment complete!'
}, credentials);

// Send formatted report
await executeMCPTool('slack_send_message', {
  channel: '#ci-notifications',
  text: 'Daily Report',
  blocks: [
    {
      type: 'header',
      text: { type: 'plain_text', text: '📊 Daily Report' }
    },
    {
      type: 'section',
      fields: [
        { type: 'mrkdwn', text: '*Tests:* ✅ 45 passed' },
        { type: 'mrkdwn', text: '*Commits:* 12' }
      ]
    }
  ]
}, credentials);

// Upload test results
await executeMCPTool('slack_upload_file', {
  channel: '#qa',
  file_path: './test-results.json',
  title: 'Test Results',
  initial_comment: 'Latest test run completed'
}, credentials);
```

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   Agent (Claude)                        │
│                                                         │
│  System Prompt + Task + 18 Available MCP Tools         │
└────────────────────┬────────────────────────────────────┘
                     │
                     │ Tool Use (JSON)
                     │
┌────────────────────▼────────────────────────────────────┐
│              executeMCPTool()                           │
│                                                         │
│  Routes tool calls to appropriate MCP server           │
└───┬───────┬──────────┬──────────────────┬──────────────┘
    │       │          │                  │
┌───▼───┐ ┌─▼────┐ ┌──▼──────┐  ┌───────▼──────┐
│Supa-  │ │GitHub│ │  Bash/  │  │    Slack     │
│base   │ │ MCP  │ │  FS MCP │  │     MCP      │
│MCP    │ │      │ │         │  │    (NEW)     │
│(2)    │ │ (6)  │ │  (5)    │  │     (5)      │
└───┬───┘ └─┬────┘ └──┬──────┘  └───────┬──────┘
    │       │         │                  │
┌───▼───┐ ┌─▼────┐ ┌──▼──────┐  ┌───────▼──────┐
│Postgre│ │GitHub│ │ Shell/  │  │   Slack      │
│SQL DB │ │ API  │ │   FS    │  │    API       │
└───────┘ └──────┘ └─────────┘  └──────────────┘
```

## Usage

### Getting Tool Definitions

```typescript
import { getMCPTools } from './lib/mcp/tools';

const tools = getMCPTools();
// Returns array of tool definitions for Claude API
```

### Executing Tools

```typescript
import { executeMCPTool } from './lib/mcp/tools';
import { Credentials } from './lib/types/credentials';

const credentials: Credentials = {
  anthropic_api_key: process.env.ANTHROPIC_API_KEY!,
  github_token: process.env.GITHUB_TOKEN!,
  github_repo: 'owner/repo',
  supabase_url: process.env.SUPABASE_URL!,
  supabase_service_key: process.env.SUPABASE_SERVICE_KEY!
};

// Execute a tool
const result = await executeMCPTool(
  'bash_execute',
  { command: 'npm test' },
  credentials
);

if (result.success) {
  console.log('Output:', result.data);
} else {
  console.error('Error:', result.error);
}
```

### Integration with Agent Spawner

```typescript
import { Anthropic } from '@anthropic-ai/sdk';
import { getMCPTools, executeMCPTool } from './lib/mcp/tools';

const anthropic = new Anthropic({
  apiKey: credentials.anthropic_api_key
});

const tools = getMCPTools();

let response = await anthropic.messages.create({
  model: 'claude-sonnet-4-5-20250929',
  max_tokens: 8000,
  system: systemPrompt,
  messages: [{ role: 'user', content: taskDescription }],
  tools  // Provide available MCP tools
});

// Handle tool use
while (response.stop_reason === 'tool_use') {
  const toolResults = [];

  for (const block of response.content) {
    if (block.type === 'tool_use') {
      const result = await executeMCPTool(
        block.name,
        block.input,
        credentials
      );
      
      toolResults.push({
        tool_use_id: block.id,
        content: JSON.stringify(result)
      });
    }
  }

  // Continue conversation with tool results
  response = await anthropic.messages.create({
    model: 'claude-sonnet-4-5-20250929',
    max_tokens: 8000,
    system: systemPrompt,
    messages: [
      { role: 'user', content: taskDescription },
      { role: 'assistant', content: response.content },
      { role: 'user', content: toolResults }
    ],
    tools
  });
}
```

## File Structure

```
~/.claude/plugins/devFactory/mcp/
├── README.md                   # This file
├── types.ts                    # Shared type definitions
├── tools.ts                    # Main tool router and definitions
├── supabase.ts                 # Supabase MCP implementation (2 tools)
├── github.ts                   # GitHub MCP implementation (6 tools)
├── bash.ts                     # Bash/Terminal MCP implementation (1 tool)
├── filesystem.ts               # Filesystem MCP implementation (4 tools)
├── slack.ts                    # Slack MCP implementation (5 tools) ✨ NEW
├── examples/
│   ├── bash-example.ts         # Bash usage examples
│   ├── slack-example.ts        # Slack usage examples ✨ NEW
│   └── integration-example.ts  # Multi-tool workflows ✨ NEW
└── __tests__/
    ├── bash.test.ts            # Bash unit tests
    ├── slack.test.ts           # Slack unit tests ✨ NEW
    └── integration.test.ts     # Integration tests ✨ NEW
```

## Adding New MCP Servers

To add a new MCP server:

1. **Create implementation file** (e.g., `slack.ts`)
   ```typescript
   import { MCPToolResult } from './types';
   
   export async function sendSlackMessage(
     channel: string,
     message: string
   ): Promise<MCPToolResult> {
     // Implementation
   }
   ```

2. **Add tool definitions to `tools.ts`**
   ```typescript
   {
     name: 'slack_send_message',
     description: 'Send message to Slack channel',
     input_schema: {
       type: 'object',
       properties: {
         channel: { type: 'string' },
         message: { type: 'string' }
       },
       required: ['channel', 'message']
     }
   }
   ```

3. **Add execution handler to `executeMCPTool()`**
   ```typescript
   if (toolName === 'slack_send_message') {
     return sendSlackMessage(input.channel, input.message);
   }
   ```

4. **Write tests** in `__tests__/`

5. **Update documentation**

## Security Considerations

### Credential Management

- ✅ Never log credentials
- ✅ Store credentials encrypted in database
- ✅ Use environment variables for local development
- ✅ Rotate credentials regularly

### Command Execution (Bash MCP)

- ⚠️ **High Risk**: Direct shell access
- ✅ Validate all inputs
- ✅ Use timeouts to prevent infinite loops
- ✅ Implement command whitelisting for production
- ✅ Run in sandboxed/containerized environment
- ✅ Log all command executions for audit

### API Access (GitHub/Supabase)

- ✅ Use minimum required permissions
- ✅ Implement rate limiting
- ✅ Handle API errors gracefully
- ✅ Validate all responses

### Slack Integration (NEW)

- ✅ Use bot tokens (xoxb-), not user tokens
- ✅ Grant only required OAuth scopes:
  - `chat:write` - Send messages
  - `chat:write.public` - Post without joining
  - `channels:read` - List channels
  - `files:write` - Upload files
  - `users:read` - Read user info
  - `im:write` - Send DMs
- ✅ Store bot token in environment variables
- ✅ Never commit tokens to version control
- ✅ Monitor bot activity in Slack audit logs
- ✅ Rate limit message sending to avoid API limits

## Error Handling

All MCP tools return consistent result format:

```typescript
interface MCPToolResult {
  success: boolean;
  data?: any;      // On success
  error?: string;  // On failure
}
```

**Success Example:**
```typescript
{
  success: true,
  data: {
    stdout: "Tests passed!",
    exitCode: 0
  }
}
```

**Error Example:**
```typescript
{
  success: false,
  error: "Command 'npm test' failed with exit code 1",
  data: {
    stderr: "Test suite failed",
    exitCode: 1
  }
}
```

## Testing

Run all MCP tests:
```bash
npm test lib/mcp/__tests__/
```

Run specific test file:
```bash
npm test lib/mcp/__tests__/bash.test.ts
```

## Examples

See practical examples in:
- [bash-example.ts](./examples/bash-example.ts) - Bash workflow examples
- [slack-example.ts](./examples/slack-example.ts) - Slack notification patterns ✨ NEW
- [integration-example.ts](./examples/integration-example.ts) - Multi-tool workflows (GitHub + Slack, Bash + Slack, Supabase + Slack, IntegrationDirector daily report) ✨ NEW

## Performance Tips

### 1. Batch Operations

❌ **Don't:**
```typescript
await executeMCPTool('bash_execute', { command: 'npm install' });
await executeMCPTool('bash_execute', { command: 'npm test' });
await executeMCPTool('bash_execute', { command: 'npm build' });
```

✅ **Do:**
```typescript
await executeMCPTool('bash_execute_batch', {
  commands: ['npm install', 'npm test', 'npm build']
});
```

### 2. Parallel Independent Operations

```typescript
// These can run in parallel
const [testResult, lintResult, buildResult] = await Promise.all([
  executeMCPTool('bash_execute', { command: 'npm test' }),
  executeMCPTool('bash_execute', { command: 'npm run lint' }),
  executeMCPTool('bash_execute', { command: 'npm run build' })
]);
```

### 3. Timeout Management

```typescript
// Short timeout for quick commands
await executeMCPTool('bash_execute', {
  command: 'echo "test"',
  timeout: 1000  // 1 second
});

// Longer timeout for complex operations
await executeMCPTool('bash_execute', {
  command: 'npm install',
  timeout: 300000  // 5 minutes
});
```

## Troubleshooting

### Tool Not Found

**Problem:** `Unknown tool: tool_name`

**Solution:** 
- Check tool name spelling in `getMCPTools()`
- Verify tool is added to `executeMCPTool()` switch/if statement

### Command Execution Fails

**Problem:** Bash commands fail with "command not found"

**Solution:**
- Use full paths: `/usr/local/bin/npm install`
- Check PATH environment variable
- Verify command exists: `which npm`

### Permission Denied

**Problem:** File/command operations fail with EACCES

**Solution:**
- Check file permissions
- Verify write access to directories
- Consider running with appropriate user permissions

## Contributing

When contributing new MCP tools:

1. Follow existing patterns in `supabase.ts`, `github.ts`, `bash.ts`
2. Write comprehensive tests
3. Document all functions with JSDoc
4. Update this README
5. Add practical examples
6. Consider security implications

## Resources

- [Anthropic SDK - Tool Use](https://docs.anthropic.com/claude/docs/tool-use)
- [MCP Protocol Specification](https://modelcontextprotocol.io/)
- [Agent-OS 2.0 Documentation](~/.claude/plugins/agent-os-2)

---

**Built with Agent-OS 2.0** | [Report Issues](https://github.com/JohnNorquay/DevFactoryMVP/issues)
