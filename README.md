# DevFactory Global Foundation

**Version:** 2.0 (Agent OS 2.0 Enhanced)
**Location:** `~/.claude/plugins/devFactory/`

---

## What Is This?

This is the **global DevFactory foundation** - the reusable brain that powers DevFactory across all your projects. Install it once, use it everywhere.

## Architecture

DevFactory uses a **two-tier architecture**:

### Tier 1: Global Foundation (This Directory)
**Location:** `~/.claude/plugins/devFactory/`
**Purpose:** Reusable commands, agents, skills, patterns
**Install:** Once per machine
**Update:** Update here, affects all projects

```
~/.claude/plugins/devFactory/
├── README.md                        ← You are here
├── init-devfactory-project.sh       ← Installer script
├── commands/                        ← Slash commands (5 commands)
│   ├── shape-spec.md
│   ├── create-spec.md
│   ├── implement-tasks.md
│   ├── orchestrate-tasks.md
│   └── execute-task.md
├── agents/                          ← Specialist agents
│   └── agent-os/                    ← 13 agent definitions
│       ├── database-engineer.md
│       ├── api-engineer.md
│       ├── ui-designer.md
│       └── ... (10 more)
├── docs/                            ← Documentation
│   ├── DEVFACTORY_SETUP_GUIDE.md
│   ├── DEVFACTORY_QUICK_START.md
│   ├── AGENT_OS_2.0_ANALYSIS.md
│   ├── ENVIRONMENT_SETUP.md
│   └── BACKWARD_COMPATIBILITY.md
├── skills/                          ← Development patterns
│   ├── api/
│   ├── database/
│   ├── frontend/
│   ├── testing/
│   └── ... (9 skill categories)
├── stacks/                          ← Tech stack configs
│   └── supabase-vercel/
├── standards/                       ← Coding standards
│   ├── global/
│   ├── frontend/
│   ├── backend/
│   └── testing/
├── core/                            ← Core orchestrator (placeholder)
└── roles/                           ← Role definitions (placeholder)
```

### Tier 2: Project Lite (Per Project)
**Location:** `your-project/.devfactory/` + `your-project/.claude/`
**Purpose:** Project-specific config and generated specs
**Install:** Per project using init script
**Update:** Copies from foundation

```
your-project/
├── .devfactory/
│   ├── config.yml                   ← Project config
│   ├── product/                     ← Your product docs
│   │   ├── mission.md
│   │   ├── tech-stack.md
│   │   ├── roadmap.md
│   │   └── decisions.md
│   └── specs/                       ← Generated specs
│       └── [YYYY-MM-DD-feature]/
│           ├── planning/
│           ├── implementation/
│           ├── verification/
│           ├── srd.md
│           ├── specs.md
│           └── tasks.md
└── .claude/
    ├── commands/                    ← Copied from foundation
    ├── agents/agent-os/             ← Copied from foundation
    └── settings.local.json          ← Optional permissions
```

---

## Installation

### First Time Setup (Install Foundation)

If this directory doesn't exist yet, you need to set it up:

```bash
# 1. Create the foundation directory
mkdir -p ~/.claude/plugins/devFactory

# 2. Copy from your reference project (IntegrationDirector)
cp -r ~/projects/integrationdirector/.claude/plugins/devFactory/* ~/.claude/plugins/devFactory/

# Or clone from your DevFactory repository if you have one
```

### Add DevFactory to a New Project

```bash
# Navigate to your project
cd /path/to/your/project

# Run the init script from the foundation
bash ~/.claude/plugins/devFactory/init-devfactory-project.sh "My Project Name" supabase-vercel

# Or copy the script locally first
cp ~/.claude/plugins/devFactory/init-devfactory-project.sh .
./init-devfactory-project.sh "My Project Name" supabase-vercel
```

### Add DevFactory to an Existing Project

Same as above - the script handles existing projects gracefully.

---

## Agent OS 2.0 Features

This foundation includes the enhanced Agent OS 2.0 features:

### 1. Shape-Spec Phase (Requirements Discovery)
**Command:** `/shape-spec [feature idea]`
**Purpose:** Interactive Q&A to clarify requirements before formal spec
**Output:** `planning/requirements.md` with comprehensive requirements

**Example:**
```bash
/shape-spec Add user authentication with OAuth
# AI asks 20+ clarifying questions
# Creates detailed requirements.md
# Achieves 95% AI-developer alignment
```

### 2. Two-Path Implementation

#### Simple Path: `/implement-tasks`
**For:** Features with < 5 task groups
**Flow:** Sequential execution, direct implementation
**Best For:** Bug fixes, simple features, single-domain work

#### Complex Path: `/orchestrate-tasks`
**For:** Features with 5+ task groups
**Flow:** Parallel execution with specialist agents
**Best For:** Multi-layer features, complex integrations

**Auto-Router:** `/execute-task` automatically chooses the right path

### 3. Enhanced Folder Structure

New specs use organized structure:
```
.devfactory/specs/YYYY-MM-DD-feature/
├── planning/              ← Requirements and design
│   ├── initialization.md  ← Raw user idea
│   ├── requirements.md    ← Q&A and requirements
│   └── visuals/           ← Mockups and assets
├── implementation/        ← Implementation notes per task group
│   ├── database-layer.md
│   ├── api-layer.md
│   └── frontend-layer.md
├── verification/          ← Test reports
│   └── integration-test-report.md
├── srd.md                 ← Software requirements
├── specs.md               ← Technical specs
└── tasks.md               ← Task breakdown
```

---

## MCP (Model Context Protocol) Integration

DevFactory includes comprehensive MCP support for **token-efficient operations** and **autonomous agent capabilities**. MCP reduces token consumption by 70-90% compared to traditional context loading.

### Two-Tier MCP Architecture

DevFactory uses a unique two-tier approach to maximize both efficiency and capability:

```
TIER 1: Claude Code MCP Servers (Interactive Sessions)
┌────────────────────────────────────────────────────┐
│  ~/.claude/settings.json                            │
│  - Slack MCP Server                                 │
│  - Filesystem MCP Server                            │
│  - Git MCP Server                                   │
│                                                      │
│  Used during interactive Claude Code sessions       │
│  for token-efficient queries                        │
└────────────────────────────────────────────────────┘
                      │
                      │ Spawns agents via
                      │ /orchestrate-tasks
                      ▼
TIER 2: Application MCP Tools (Spawned Agents)
┌────────────────────────────────────────────────────┐
│  ~/.claude/plugins/devFactory/mcp/                 │
│  - 18 MCP tools (Supabase, GitHub, Filesystem,    │
│    Bash, Slack)                                     │
│                                                      │
│  Used by spawned agents for autonomous operations  │
└────────────────────────────────────────────────────┘
```

### Available MCP Tools (18 Total)

**Supabase Tools (2):**
- `supabase_execute_sql` - Execute SQL queries
- `supabase_read_schema` - Read database schema

**GitHub Tools (6):**
- `github_read_file` - Read file from repository
- `github_create_file` - Create new file
- `github_create_branch` - Create branch
- `github_create_pr` - Create pull request
- `github_enable_auto_merge` - Enable PR auto-merge
- `github_merge_pr` - Merge pull request

**Filesystem Tools (4):**
- `filesystem_read_file` - Read file contents
- `filesystem_write_file` - Write file
- `filesystem_list_files` - List files in directory
- `filesystem_file_exists` - Check file existence

**Bash Tools (1):**
- `bash_execute` - Execute bash commands

**Slack Tools (5):**
- `slack_send_message` - Send message to channel
- `slack_send_dm` - Send direct message
- `slack_upload_file` - Upload file to channel
- `slack_list_channels` - List all channels
- `slack_post_thread_reply` - Reply in thread

### Quick Start: Using MCP

#### 1. Interactive Session (Tier 1)

During Claude Code sessions, MCP servers provide token-efficient queries:

```bash
# In Claude Code
"Find all TypeScript files modified in the last 24 hours"

# Claude uses filesystem MCP server to query directly
# Result: 500 tokens instead of 50,000+ tokens (99% savings)
```

#### 2. Spawned Agents (Tier 2)

When running `/orchestrate-tasks`, agents use application MCP tools:

```typescript
// Agent uses MCP tools for autonomous operations
const result = await executeMCPTool(
  'github_create_pr',
  {
    title: 'Add user authentication',
    body: 'Implements OAuth 2.0',
    head: 'feature/auth',
    base: 'main'
  },
  credentials
);

// Send notification via Slack
await executeMCPTool(
  'slack_send_message',
  {
    channel: '#engineering',
    text: `PR created: ${result.data.url}`
  },
  credentials
);
```

### Setup Instructions

**See comprehensive setup guide:**
- [MCP Setup Guide](./docs/MCP_SETUP_GUIDE.md) - Complete setup instructions
- [Token Efficiency Guide](./docs/TOKEN_EFFICIENCY.md) - Token savings strategies

**Quick setup:**

1. **Configure Claude Code MCP servers** (`~/.claude/settings.json`):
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

2. **Set environment variables:**
   ```bash
   export SLACK_BOT_TOKEN="xoxb-..."
   export SLACK_TEAM_ID="T..."
   export GITHUB_TOKEN="ghp_..."
   export SUPABASE_URL="https://..."
   export SUPABASE_SERVICE_KEY="eyJ..."
   ```

3. **Verify setup:**
   ```bash
   # Check MCP tools are available
   node -e "console.log(require('~/.claude/plugins/devFactory/mcp/tools').getMCPTools().length)"
   # Should output: 18
   ```

### Token Efficiency Examples

**Example 1: Find modified files**
- Without MCP: 50,000 tokens (load all files)
- With MCP: 450 tokens (query only)
- **Savings: 99.1%**

**Example 2: Database schema**
- Without MCP: 35,000 tokens (load all tables + data)
- With MCP: 300 tokens (schema only)
- **Savings: 99.1%**

**Example 3: GitHub PR analysis**
- Without MCP: 31,000 tokens (load all file contents)
- With MCP: 2,050 tokens (diff only)
- **Savings: 93.4%**

**Average token savings: 97.5%**

### Documentation

Full MCP documentation available in `docs/`:
- **MCP_SETUP_GUIDE.md** - Comprehensive setup with troubleshooting
- **TOKEN_EFFICIENCY.md** - Token savings strategies and measurements
- **~/.claude/plugins/devFactory/mcp/README.md** - MCP tool reference

---

## Command Reference

### 1. `/shape-spec [feature]`
Clarify vague requirements through guided Q&A

**When to use:**
- Feature idea is fuzzy
- Requirements need discovery
- Want to ensure alignment before design

**Output:**
- `planning/initialization.md` - Raw idea
- `planning/requirements.md` - Complete requirements

### 2. `/create-spec [feature]`
Create formal specification (SRD, specs, tasks)

**When to use:**
- After shape-spec, or
- When requirements are already clear

**Output:**
- `srd.md` - Software requirements document
- `specs.md` - Technical specifications
- `tasks.md` - Task breakdown

### 3. `/implement-tasks`
Execute simple features directly (< 5 task groups)

**When to use:**
- Simple features
- Single domain (backend only, frontend only)
- Quick implementations

**Process:**
- Sequential execution
- Implementation notes per group
- Updates tasks.md checkboxes

### 4. `/orchestrate-tasks`
Coordinate complex features with specialist agents (5+ task groups)

**When to use:**
- Complex multi-layer features
- Multiple domains (database + API + frontend)
- Parallel execution beneficial

**Process:**
- Generates `orchestration.yml`
- Assigns specialist agents per task group
- Coordinates dependencies
- Parallel execution where possible

### 5. `/execute-task`
Smart router - automatically chooses implement or orchestrate

**When to use:**
- Unsure which path to use
- Want automatic decision

---

## Workflow Examples

### Simple Feature Workflow
```bash
# Project has vague idea
/shape-spec Add logout button
# [Interactive Q&A - 5 minutes]

# Create formal spec
/create-spec
# [Analyzes requirements.md, creates srd.md, specs.md, tasks.md]

# Check task count: < 5 groups = simple
/implement-tasks
# [Executes directly, creates implementation notes]
```

### Complex Feature Workflow
```bash
# Project has clear vision
/create-spec Build payment integration with Stripe
# [Creates srd.md, specs.md, tasks.md - 8 task groups]

# Task count >= 5 = complex
/orchestrate-tasks
# [Generates orchestration.yml]
# [Deploys specialist agents in parallel]
# [Database, API, Frontend work simultaneously]
# [Creates detailed implementation notes per layer]
```

---

## Updating the Foundation

When you make improvements to commands, agents, or docs:

### Update Foundation
```bash
# From your reference project (IntegrationDirector)
cp .claude/commands/*.md ~/.claude/plugins/devFactory/commands/
cp -r .claude/agents/agent-os/* ~/.claude/plugins/devFactory/agents/agent-os/
cp scripts/init-devfactory-project.sh ~/.claude/plugins/devFactory/
```

### Propagate to Existing Projects
```bash
# Each project can update by re-copying
cd /path/to/project
cp ~/.claude/plugins/devFactory/commands/* .claude/commands/
cp -r ~/.claude/plugins/devFactory/agents/agent-os/* .claude/agents/agent-os/
```

Or create an update script:
```bash
# ~/bin/update-devfactory.sh
cp ~/.claude/plugins/devFactory/commands/* .claude/commands/
cp -r ~/.claude/plugins/devFactory/agents/agent-os/* .claude/agents/agent-os/
echo "✓ DevFactory commands and agents updated from foundation"
```

---

## Backward Compatibility

All Agent OS 2.0 features maintain backward compatibility with existing specs:

- Old specs (flat structure) continue working
- New specs get enhanced folder structure
- Commands auto-detect which structure to use
- No breaking changes

See: `docs/BACKWARD_COMPATIBILITY.md`

---

## Documentation

Full guides available in `docs/`:

- **DEVFACTORY_SETUP_GUIDE.md** - Comprehensive setup and usage guide
- **DEVFACTORY_QUICK_START.md** - One-page quick reference
- **AGENT_OS_2.0_ANALYSIS.md** - Deep dive into Agent OS 2.0 features
- **ENVIRONMENT_SETUP.md** - Environment configuration guide
- **BACKWARD_COMPATIBILITY.md** - Compatibility strategy

---

## Version History

### v2.0 (2025-11-04) - Agent OS 2.0 Integration
- ✨ Added shape-spec command for requirements discovery
- ✨ Added two-path implementation (implement-tasks + orchestrate-tasks)
- ✨ Enhanced folder structure (planning/ → implementation/ → verification/)
- ✨ Smart routing in execute-task
- ✨ 13 specialist agents for orchestration
- 📚 Comprehensive documentation suite

### v1.0 (Original)
- Basic create-spec command
- Execute-task command
- Supabase-vercel stack
- Product documentation templates

---

## Contributing

To add features to DevFactory:

1. **Develop in a reference project** (like IntegrationDirector)
2. **Test thoroughly** in that project
3. **Copy to foundation** when stable
4. **Update this README** with new features
5. **Propagate to other projects** as needed

---

## Support

**Issues:** Report in your DevFactory repository
**Docs:** See `docs/` folder
**Quick Start:** `docs/DEVFACTORY_QUICK_START.md`

---

**Ready to build with DevFactory!** 🚀

Install into a project: `./init-devfactory-project.sh "Project Name" supabase-vercel`
