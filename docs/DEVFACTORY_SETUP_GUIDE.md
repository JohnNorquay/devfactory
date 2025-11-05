# DevFactory Setup Guide
## Making DevFactory Portable Across Projects

This guide explains how DevFactory is structured and how to set it up in new or existing projects.

---

## 🏗️ DevFactory Architecture

DevFactory uses a **two-tier architecture**:

### 1. Global Plugin (Reusable Framework)
**Location:** `~/.claude/plugins/devFactory/`

This is the **core DevFactory framework** that you install once and reuse across all projects.

```
~/.claude/plugins/devFactory/
├── core/               # Core orchestration logic
├── stacks/             # Stack-specific patterns
│   └── supabase-vercel/
├── skills/             # Reusable skills by category
│   ├── api/
│   ├── database/
│   ├── frontend/
│   ├── deployment/
│   ├── testing/
│   ├── security/
│   └── ...
├── agents/             # Specialized agents
├── roles/              # Role definitions
└── standards/          # Coding standards and conventions
```

**Key Concept:** These files provide the *knowledge base* and *patterns* that get loaded when working on any project.

### 2. Project-Specific Configuration (Lightweight)
**Location:** Your project root

Each project gets a lightweight configuration that tells DevFactory:
- What stack you're using
- Your product vision
- Project-specific agents
- Custom slash commands

```
your-project/
├── .devfactory/        # DevFactory project config
│   ├── config.yml      # Stack selection, settings
│   ├── product/        # Product documentation
│   │   ├── mission.md
│   │   ├── roadmap.md
│   │   ├── tech-stack.md
│   │   └── decisions.md
│   └── specs/          # Feature specifications
│       └── YYYY-MM-DD-feature-name/
│           ├── srd.md
│           ├── specs.md
│           └── tasks.md
│
└── .claude/            # Claude Code project config
    ├── commands/       # Custom slash commands
    │   ├── init-project.md
    │   ├── create-spec.md
    │   └── execute-task.md
    ├── agents/         # Project-specific agents
    │   └── agent-os/
    └── settings.local.json  # Permissions
```

---

## 🚀 Setting Up DevFactory in a New Project

### Prerequisites

1. **Install DevFactory Plugin** (one-time global install)
   - Location: `~/.claude/plugins/devFactory/`
   - Status: ✅ Already installed on your machine

2. **Have Claude Code installed and configured**
   - Status: ✅ You have this

### Step 1: Initialize DevFactory in Your Project

**Option A: Using the Slash Command (Recommended)**
```bash
cd /path/to/your/new/project
```

Then in Claude Code:
```
/init-project
```

This will:
1. Create `.devfactory/` directory structure
2. Guide you through product planning
3. Help you select a stack (e.g., `supabase-vercel`, `firebase-nextjs`, etc.)
4. Generate product documentation files
5. Set up project-specific agents and commands

**Option B: Manual Setup (If You Prefer DIY)**

1. Create the directory structure:
```bash
mkdir -p .devfactory/product .devfactory/specs
mkdir -p .claude/commands .claude/agents/agent-os
```

2. Copy the config template:
```bash
# Copy from this project as a template
cp /home/john/projects/integrationdirector/.devfactory/config.yml .devfactory/
cp -r /home/john/projects/integrationdirector/.claude/commands/* .claude/commands/
cp -r /home/john/projects/integrationdirector/.claude/agents/* .claude/agents/
cp /home/john/projects/integrationdirector/.claude/settings.local.json .claude/
```

3. Edit `.devfactory/config.yml`:
```yaml
# Stack selection - determines which patterns to use
stack: supabase-vercel  # or your preferred stack

# Project metadata
project:
  name: YourProjectName
  version: 0.1.0

# Settings
settings:
  auto_load_skills: true
  mcp_auto_connect: true
  verbose_logging: false
```

4. Create product documentation:
```bash
# Create these files based on your project:
# .devfactory/product/mission.md
# .devfactory/product/roadmap.md
# .devfactory/product/tech-stack.md
# .devfactory/product/decisions.md
```

---

## 📦 What Gets Copied vs What Stays Global

### ✅ Copy to Each New Project (Project-Specific)

**From `.devfactory/`:**
- `config.yml` - Edit stack and project name
- `product/` - Create new docs for your project
- `specs/` - Starts empty, grows as you build

**From `.claude/`:**
- `commands/` - Copy slash commands (standard across projects)
- `agents/agent-os/` - Copy if using agent-based workflow
- `settings.local.json` - Customize permissions per project

### ❌ Never Copy (Stays Global)

**In `~/.claude/plugins/devFactory/`:**
- Everything! This is your global knowledge base
- When you run commands, they *reference* these files
- Updates here improve all your projects

---

## 🎯 How DevFactory Commands Work

### Command Execution Flow

1. You run: `/create-spec Add user authentication`
2. Command reads: `.devfactory/config.yml` → sees `stack: supabase-vercel`
3. Loads global knowledge:
   - `~/.claude/plugins/devFactory/stacks/supabase-vercel/`
   - `~/.claude/plugins/devFactory/skills/api/`
   - `~/.claude/plugins/devFactory/skills/security/`
4. Combines with project context:
   - `.devfactory/product/mission.md`
   - `.devfactory/product/tech-stack.md`
   - Current codebase (via MCP)
5. Generates spec in: `.devfactory/specs/2025-11-04-user-auth/`

**Key Insight:** The global plugin provides the *how* (patterns, best practices), while your project provides the *what* (vision, requirements, context).

---

## 🚀 Agent OS 2.0 Enhanced Workflow

DevFactory now includes three powerful features from Agent OS 2.0 for improved alignment and flexible implementation:

### Three Core Commands

#### 1. `/shape-spec [feature description]` - Interactive Requirements Clarification
**Best for:** When you have a vague idea that needs clarification

Before writing formal specs, clarify requirements with the AI:

```bash
/shape-spec Add user authentication system
```

**What it does:**
1. Takes your feature description
2. Reads project context (mission, roadmap, tech-stack)
3. Asks 5-10 clarifying questions:
   - Who are the target users?
   - What's the main user workflow?
   - Are there mockups or visual requirements?
   - What's explicitly out of scope?
   - Any performance/security requirements?
4. Requests visual assets (mockups, screenshots)
5. Creates folder structure:
   ```
   .devfactory/specs/YYYY-MM-DD-user-authentication/
   ├── planning/
   │   ├── initialization.md      # Your raw idea
   │   ├── requirements.md         # Q&A + full requirements
   │   └── visuals/               # Mockups, screenshots
   ```

**Output:**
- `planning/initialization.md` - Your exact initial description
- `planning/requirements.md` - Complete Q&A transcript with:
  - Functional requirements (derived from clarifications)
  - Non-functional requirements (performance, security, accessibility)
  - Visual assets list with descriptions
  - Explicit out-of-scope items

**Why This Matters:**
> The most important thing is that you (the AI) and the user are on the exact same page before design begins.

This phase ensures 95%+ alignment before any formal spec is written, eliminating spec revisions and missed requirements.

---

#### 2. `/implement-tasks` - Direct Execution for Simple Features
**Best for:** Features with < 5 task groups, single-domain work

For straightforward features, execute tasks directly with minimal overhead:

```bash
/implement-tasks
```

**When to use:**
- Feature has fewer than 5 task groups
- Single domain (e.g., only backend or only frontend)
- No complex orchestration needed
- You prefer direct AI oversight

**What it does:**
1. Loads your current spec
2. Creates `implementation/` folder if it doesn't exist
3. For each task group:
   - Executes all sub-tasks sequentially
   - Creates implementation notes in `implementation/[group-name].md`
   - Updates `tasks.md` checkboxes as complete
4. Generates summary report

**Implementation notes include:**
- What was built
- Key decisions made
- Files changed
- Tests added
- Any challenges encountered

---

#### 3. `/orchestrate-tasks` - Coordinated Execution for Complex Features
**Best for:** Features with 5+ task groups, multi-domain complexity

For large, complex features with multiple specialized domains:

```bash
/orchestrate-tasks
```

**When to use:**
- Feature has 5 or more task groups
- Multiple domains (database + API + frontend)
- Parallel execution would be beneficial
- Complex coordination needed

**What it does:**
1. Loads your spec and analyzes task groups
2. Creates `orchestration.yml` with:
   - Task group assignments to specialist agents
   - Relevant standards to inject per group
   - Dependencies and execution order
   - Parallelization opportunities
3. For each task group (respecting dependencies):
   - Loads specialized agent (database-engineer, api-engineer, ui-designer, etc.)
   - Injects relevant standards
   - Executes the group
   - Creates detailed implementation notes
4. Runs integration verification
5. Generates comprehensive summary report

**Example orchestration.yml:**
```yaml
feature: "User Authentication"
spec_path: ".devfactory/specs/2025-11-04-user-authentication"

task_groups:
  - id: "database-layer"
    name: "Database Layer"
    assigned_agent: "database-engineer"
    standards:
      - "global/tech-stack.md"
      - "global/coding-style.md"
      - "backend/models.md"
      - "backend/migrations.md"
    tasks: ["1.1", "1.2", "1.3", "1.4", "1.5"]
    dependencies: []
    status: "pending"

  - id: "api-layer"
    name: "API Layer"
    assigned_agent: "api-engineer"
    standards:
      - "global/tech-stack.md"
      - "global/coding-style.md"
      - "backend/api.md"
      - "global/error-handling.md"
    tasks: ["2.1", "2.2", "2.3", "2.4"]
    dependencies: ["database-layer"]
    status: "pending"

  - id: "frontend-auth"
    name: "Frontend Authentication UI"
    assigned_agent: "ui-designer"
    standards:
      - "global/tech-stack.md"
      - "frontend/components.md"
      - "frontend/responsive.md"
      - "frontend/accessibility.md"
    tasks: ["3.1", "3.2", "3.3"]
    dependencies: ["api-layer"]
    status: "pending"

execution_order: ["database-layer", "api-layer", "frontend-auth"]
```

---

### New Folder Structure

Agent OS 2.0 enhances the spec organization with dedicated folders for each phase:

```
.devfactory/specs/YYYY-MM-DD-feature-name/
├── planning/                    # Requirements clarification
│   ├── initialization.md        # Your raw idea (unchanged)
│   ├── requirements.md          # Shape-spec Q&A output
│   ├── visuals/                # Mockups, screenshots, wireframes
│   └── spec.md                 # (optional, for backward compatibility)
│
├── implementation/              # Build progress tracking
│   ├── 01-database-layer.md    # What was built, decisions, files changed
│   ├── 02-api-layer.md
│   ├── 03-frontend-ui.md
│   └── 04-testing.md
│
├── verification/                # Testing and validation
│   ├── backend-verification.md
│   ├── frontend-verification.md
│   └── final-verification.md
│
├── srd.md                      # Software Requirements Document
├── specs.md                    # Technical Specifications
├── tasks.md                    # Task Breakdown
└── orchestration.yml           # (if using orchestrate-tasks)
```

**Benefits of Enhanced Structure:**
- ✅ Separates user's raw idea from refined requirements
- ✅ Dedicated space for mockups and visual assets
- ✅ Implementation progress tracked per layer
- ✅ Verification tracked separately
- ✅ Clear historical record of all decisions
- ✅ Better for reviewing features months later

---

### Decision Tree: Which Command to Use

```
START: New feature idea
  │
  ├─→ Idea is vague or needs discussion
  │   └─→ Use: /shape-spec
  │       └─→ Then: /create-spec
  │
  └─→ Have clear requirements already?
      │
      ├─→ Simple feature (< 5 task groups)?
      │   └─→ Use: /implement-tasks
      │
      └─→ Complex feature (5+ task groups)?
          └─→ Use: /orchestrate-tasks
```

**Decision Criteria:**

| Question | Answer | Use This |
|----------|--------|----------|
| Is the requirement vague? | Yes | `/shape-spec` first |
| Do you need to clarify with AI? | Yes | `/shape-spec` first |
| Task groups < 5? | Yes | `/implement-tasks` |
| Multiple domains (DB+API+UI)? | Yes | `/orchestrate-tasks` |
| Want direct oversight? | Yes | `/implement-tasks` |
| Need parallel execution? | Yes | `/orchestrate-tasks` |

---

### Typical Agent OS 2.0 Workflow

```
1. Shape Spec (10 minutes)
   /shape-spec Add payment system
   ↓ Creates: planning/requirements.md with Q&A

2. Create Spec (15 minutes)
   /create-spec
   ↓ Uses planning/requirements.md as input
   ↓ Creates: srd.md, specs.md, tasks.md

3. Choose Implementation Path (automatic)
   Count task groups:
   - < 5 groups → /implement-tasks
   - 5+ groups → /orchestrate-tasks

4. Execute Implementation (varies)
   /implement-tasks or /orchestrate-tasks
   ↓ Creates: implementation/ folder with notes
   ↓ Creates: orchestration.yml (if complex)

5. Verification (varies)
   Manual or automated verification
   ↓ Creates: verification/ folder
```

---

## 🔧 Customizing DevFactory for Your Workflow

### Available Stacks

Check what stacks are available:
```bash
ls ~/.claude/plugins/devFactory/stacks/
```

Common stacks:
- `supabase-vercel` - Supabase + Next.js + Vercel
- `firebase-nextjs` - Firebase + Next.js
- `django-postgresql` - Django + PostgreSQL
- `express-mongodb` - Express + MongoDB

### Adding Custom Skills

If you want project-specific patterns:

1. Create: `.devfactory/skills/custom-skill.md`
2. Reference it in your specs
3. DevFactory will load it alongside global skills

### Modifying Agents

Agent files in `.claude/agents/agent-os/` define specialized behaviors:
- `database-engineer.md` - Database design patterns
- `api-engineer.md` - API implementation patterns
- `frontend-verifier.md` - Frontend review checklist
- etc.

You can edit these per-project to customize behavior.

---

## 📋 Quick Start Checklist for New Projects

### For a Brand New Project:

- [ ] Clone DevFactory config from this project (or use `/init-project`)
- [ ] Edit `.devfactory/config.yml` with new project name and stack
- [ ] Create `.devfactory/product/mission.md` describing your vision
- [ ] Create `.devfactory/product/tech-stack.md` listing your technologies
- [ ] Create `.devfactory/product/roadmap.md` with planned features
- [ ] Run `/create-spec` to generate your first feature spec
- [ ] Run `/execute-task` to start building

### For an Existing Project:

- [ ] Clone DevFactory config from this project
- [ ] Edit `.devfactory/config.yml` with project details
- [ ] Document current state in `.devfactory/product/` files
- [ ] Create specs for new features going forward
- [ ] Use DevFactory for new development while keeping existing code

---

## 🎨 Example: Setting Up a Simple Blog Project

```bash
# 1. Create new project
mkdir my-blog && cd my-blog
git init

# 2. Copy DevFactory config
cp -r ~/projects/integrationdirector/.devfactory .
cp -r ~/projects/integrationdirector/.claude .

# 3. Edit config
nano .devfactory/config.yml
```

```yaml
stack: supabase-vercel
project:
  name: MyBlog
  version: 0.1.0
settings:
  auto_load_skills: true
  mcp_auto_connect: true
```

```bash
# 4. Create mission (or use Claude to help)
nano .devfactory/product/mission.md
```

```markdown
# Mission
A simple, fast blog platform built with Next.js and Supabase.

## Target Users
Personal bloggers who want a modern, fast website.

## Key Features
- Markdown-based posts
- Fast page loads
- Simple admin interface
```

```bash
# 5. Initialize Next.js
npx create-next-app@latest . --typescript --tailwind --app

# 6. Start building
# In Claude Code:
/create-spec Add blog post management
/execute-task
```

---

## 🔄 Keeping DevFactory Updated

### Updating the Global Plugin

When the DevFactory plugin gets updates:

```bash
cd ~/.claude/plugins/devFactory
git pull  # If it's a git repo
# Or download/replace files
```

All your projects automatically benefit from improvements!

### Updating Project-Specific Files

Agent files and commands may evolve. To update:

```bash
# From this reference project
cp -r ~/projects/integrationdirector/.claude/commands/* .claude/commands/
cp -r ~/projects/integrationdirector/.claude/agents/* .claude/agents/
```

---

## 🧩 DevFactory + MCP Integration

DevFactory integrates with Model Context Protocol (MCP) servers for:

**Supabase MCP Server:**
- Query database schema
- Check environment variables
- Verify deployment status

**IDE MCP Server:**
- Read project files
- Check diagnostics
- Run commands

**Configuration:**
Set `mcp_auto_connect: true` in `.devfactory/config.yml` to enable automatic MCP integration.

---

## 📚 Key Files Reference

### Must Have (Required)
| File | Purpose | Source |
|------|---------|--------|
| `.devfactory/config.yml` | Stack selection, settings | Template from this project |
| `.devfactory/product/mission.md` | Product vision | Write for each project |
| `.claude/commands/*.md` | Slash commands | Copy from this project |

### Nice to Have (Recommended)
| File | Purpose | Source |
|------|---------|--------|
| `.devfactory/product/tech-stack.md` | Technology choices | Write or generate |
| `.devfactory/product/roadmap.md` | Feature roadmap | Write or generate |
| `.devfactory/product/decisions.md` | Architecture decisions | Evolves over time |
| `.claude/agents/agent-os/*.md` | Specialized agents | Copy from this project |
| `.claude/settings.local.json` | Permissions | Copy and customize |

### Generated (Created by DevFactory)
| Location | Purpose |
|----------|---------|
| `.devfactory/specs/YYYY-MM-DD-feature-name/` | Feature specifications |

---

## 💡 Tips and Best Practices

### 1. Start Simple
Don't overthink the initial setup. Copy this project's config, change the project name, and start building.

### 2. Let DevFactory Guide You
The `/init-project` command will ask you questions and generate everything you need.

### 3. Product Docs Are Your Friend
The better your `.devfactory/product/` files, the better specs DevFactory generates.

### 4. Evolve as You Go
You don't need perfect documentation on day 1. Add to `decisions.md` and `tech-stack.md` as you make choices.

### 5. Stack Selection Matters
Choose your stack carefully in `config.yml` - it determines which patterns DevFactory uses.

### 6. Git-Friendly Structure
All DevFactory files are text-based and work great with version control:
```bash
# .gitignore should exclude:
.claude/settings.local.json  # Has API keys sometimes
.devfactory/.temp/           # Temp files

# Everything else can be committed:
.devfactory/config.yml       ✅
.devfactory/product/         ✅
.devfactory/specs/           ✅
.claude/commands/            ✅
.claude/agents/              ✅
```

---

## 🆘 Troubleshooting

### "Command not found" when running `/init-project`

**Cause:** `.claude/commands/` not in project
**Fix:**
```bash
cp -r ~/projects/integrationdirector/.claude/commands .claude/
```

### "Stack not found" error

**Cause:** Invalid stack in `.devfactory/config.yml`
**Fix:** Check available stacks:
```bash
ls ~/.claude/plugins/devFactory/stacks/
```

### "MCP not connecting"

**Cause:** MCP servers not configured
**Fix:** Set `mcp_auto_connect: true` in `.devfactory/config.yml`

### "Agent behavior not what I expected"

**Cause:** Agent files may need updating
**Fix:** Review and edit `.claude/agents/agent-os/*.md` for your needs

---

## 🎓 Learning More

### Explore This Project
This IntegrationDirector project is a **reference implementation**. Study:
- `.devfactory/product/` - Well-documented product vision
- `.devfactory/specs/` - Real feature specifications
- `.claude/agents/agent-os/` - Specialized agents in action

### Key Concepts

1. **Stacks** = Technology patterns (Supabase+Vercel, Django+Postgres, etc.)
2. **Skills** = Reusable knowledge (API design, database patterns, testing)
3. **Agents** = Specialized behaviors (database engineer, API engineer, etc.)
4. **Specs** = Feature documentation (requirements, design, tasks)
5. **Commands** = Slash commands that orchestrate the workflow

---

## 📦 Template: Minimal DevFactory Setup

For the absolute minimum setup to get started:

```bash
# Directory structure
.devfactory/
  config.yml          # Required
  product/
    mission.md        # Required
.claude/
  commands/           # Required (copy from reference project)
    init-project.md
    create-spec.md
    execute-task.md
```

Everything else can be generated or added later!

---

## ✅ Summary: Making DevFactory Portable

### One-Time Setup (Global)
1. Install DevFactory plugin to `~/.claude/plugins/devFactory/` ✅ Done!

### Per-Project Setup (Quick)
1. Copy `.devfactory/` and `.claude/` from reference project
2. Edit `.devfactory/config.yml` (change name, stack)
3. Write `.devfactory/product/mission.md` (describe your project)
4. Run `/create-spec` and start building!

### The Secret Sauce
DevFactory's power comes from separating:
- **Global knowledge** (patterns, best practices) → `~/.claude/plugins/devFactory/`
- **Project context** (vision, requirements) → `.devfactory/` in your project
- **Generated outputs** (specs, code) → Your project files

This architecture lets you:
- ✅ Set up new projects in minutes
- ✅ Share improvements across all projects
- ✅ Customize per-project when needed
- ✅ Keep everything in version control

---

**Last Updated:** 2025-11-04
**Reference Project:** IntegrationDirector v0.5.0
**Your DevFactory Plugin:** ~/.claude/plugins/devFactory/
