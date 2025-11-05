# MCP Required Dependencies

## Overview

The DevFactory MCP (Model Context Protocol) tools require several npm packages to function properly. These packages provide integrations with external services and core functionality.

## Required Packages

### Core Dependencies

#### 1. @anthropic-ai/sdk
- **Version**: ^0.30.0
- **Purpose**: Anthropic Claude API client for AI agent interactions
- **Used in**: Agent orchestration, MCP tool execution
- **Installation**:
  ```bash
  npm install @anthropic-ai/sdk@^0.30.0
  ```

#### 2. @octokit/rest
- **Version**: ^20.0.0
- **Purpose**: GitHub REST API client for repository operations
- **Used in**:
  - `github.ts` - All GitHub MCP tools
  - Reading files from repositories
  - Creating/updating files and branches
  - Managing pull requests
- **Installation**:
  ```bash
  npm install @octokit/rest@^20.0.0
  ```

#### 3. @supabase/supabase-js
- **Version**: ^2.38.0
- **Purpose**: Supabase client for database operations
- **Used in**:
  - `supabase.ts` - Supabase MCP tools
  - `db/supabase.ts` - Database client initialization
  - Executing SQL queries
  - Reading database schemas
- **Installation**:
  ```bash
  npm install @supabase/supabase-js@^2.38.0
  ```

#### 4. @slack/web-api
- **Version**: (check package.json for current version)
- **Purpose**: Slack Web API client for messaging and integrations
- **Used in**:
  - `slack.ts` - All Slack MCP tools
  - Sending messages to channels
  - Sending direct messages
  - Uploading files
  - Listing channels
  - Posting thread replies
- **Installation**:
  ```bash
  npm install @slack/web-api
  ```

### Additional Runtime Dependencies

#### Node.js Built-in Modules
The following Node.js built-in modules are used and require no installation:
- `fs/promises` - File system operations (filesystem.ts, bash.ts)
- `path` - Path manipulation (filesystem.ts, bash.ts)
- `child_process` - Process execution (bash.ts)
- `util` - Utility functions (bash.ts)

#### TypeScript (Dev Dependency)
- **Purpose**: Type checking and compilation
- **Installation**:
  ```bash
  npm install --save-dev typescript
  ```

## Installation Commands

### Install All Required Packages

```bash
# From the root of your project or DevFactory foundation
npm install @anthropic-ai/sdk@^0.30.0 @octokit/rest@^20.0.0 @supabase/supabase-js@^2.38.0 @slack/web-api
```

### Development Dependencies

```bash
npm install --save-dev typescript @types/node
```

## Package Summary

| Package | Version | Category | MCP Tools Using It |
|---------|---------|----------|-------------------|
| @anthropic-ai/sdk | ^0.30.0 | Core | Agent orchestration |
| @octokit/rest | ^20.0.0 | GitHub | github_read_file, github_create_file, github_create_branch, github_create_pr, github_enable_auto_merge, github_merge_pr |
| @supabase/supabase-js | ^2.38.0 | Database | supabase_execute_sql, supabase_read_schema |
| @slack/web-api | latest | Communication | slack_send_message, slack_send_dm, slack_upload_file, slack_list_channels, slack_post_thread_reply |

## Verification

### Check Installed Packages

```bash
npm list @anthropic-ai/sdk @octokit/rest @supabase/supabase-js @slack/web-api
```

### Test Import (Node.js)

```javascript
// test-imports.js
const { Anthropic } = require('@anthropic-ai/sdk');
const { Octokit } = require('@octokit/rest');
const { createClient } = require('@supabase/supabase-js');
const { WebClient } = require('@slack/web-api');

console.log('✓ All MCP dependencies successfully imported');
```

Run with:
```bash
node test-imports.js
```

## Environment Variables

In addition to npm packages, the following environment variables must be configured:

- **SLACK_BOT_TOKEN**: Required for Slack MCP tools (xoxb-...)
- **SLACK_TEAM_ID**: Required for Slack MCP server (T...)
- **NEXT_PUBLIC_SYSTEM_SUPABASE_URL**: Required for Supabase MCP tools
- **NEXT_PUBLIC_SYSTEM_SUPABASE_KEY**: Required for Supabase MCP tools

See [MCP_ENV_SETUP.md](./MCP_ENV_SETUP.md) for detailed environment configuration.

## Troubleshooting

### Package Not Found
If you get "Cannot find module" errors:
```bash
# Clear npm cache and reinstall
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### Version Conflicts
If you have version conflicts with existing packages:
```bash
# Check for conflicts
npm ls <package-name>

# Force install specific version
npm install <package-name>@<version> --force
```

### TypeScript Errors
If you get TypeScript import errors:
```bash
# Install type definitions
npm install --save-dev @types/node

# Ensure tsconfig.json includes:
{
  "compilerOptions": {
    "moduleResolution": "node",
    "esModuleInterop": true,
    "resolveJsonModule": true
  }
}
```

## Notes

- All packages are specified in the main `package.json` file
- For foundation-level MCP tools, packages should be installed globally or in the foundation directory
- For project-level usage, packages should be installed in the project's `node_modules`
- The MCP tools are designed to work in both Next.js frontend and Node.js backend environments

## Last Updated

2025-11-04
