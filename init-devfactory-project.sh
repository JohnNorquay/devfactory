#!/bin/bash
#
# DevFactory Project Initializer
# Quickly set up DevFactory in a new or existing project
#
# Usage: ./init-devfactory-project.sh [project-name] [stack]
#

set -e  # Exit on error

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
REFERENCE_PROJECT="$HOME/projects/integrationdirector"
DEVFACTORY_PLUGIN="$HOME/.claude/plugins/devFactory"

echo -e "${BLUE}╔════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   DevFactory Project Initializer      ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════╝${NC}"
echo

# Check if DevFactory plugin exists
if [ ! -d "$DEVFACTORY_PLUGIN" ]; then
    echo -e "${YELLOW}⚠️  DevFactory plugin not found at:${NC}"
    echo -e "   $DEVFACTORY_PLUGIN"
    echo
    echo -e "${YELLOW}Please install the DevFactory plugin first.${NC}"
    exit 1
fi

# Get project name
if [ -z "$1" ]; then
    read -p "📝 Project name (e.g., my-awesome-app): " PROJECT_NAME
else
    PROJECT_NAME="$1"
fi

if [ -z "$PROJECT_NAME" ]; then
    echo -e "${YELLOW}❌ Project name is required${NC}"
    exit 1
fi

# Get stack selection
if [ -z "$2" ]; then
    echo
    echo -e "${BLUE}📦 Available stacks:${NC}"
    ls -1 "$DEVFACTORY_PLUGIN/stacks/" 2>/dev/null || echo "  (Could not list stacks)"
    echo
    read -p "🎯 Select stack (default: supabase-vercel): " STACK
    STACK=${STACK:-supabase-vercel}
else
    STACK="$2"
fi

# Verify stack exists
if [ ! -d "$DEVFACTORY_PLUGIN/stacks/$STACK" ] && [ "$STACK" != "supabase-vercel" ]; then
    echo -e "${YELLOW}⚠️  Stack '$STACK' not found. Using default: supabase-vercel${NC}"
    STACK="supabase-vercel"
fi

echo
echo -e "${GREEN}✓${NC} Project name: ${BLUE}$PROJECT_NAME${NC}"
echo -e "${GREEN}✓${NC} Stack: ${BLUE}$STACK${NC}"
echo

# Create directory structure
echo -e "${BLUE}📁 Creating directory structure...${NC}"

# Core DevFactory directories
mkdir -p .devfactory/product
mkdir -p .devfactory/specs
mkdir -p .claude/commands
mkdir -p .claude/agents/agent-os

# New Agent OS 2.0 folder structure (created in spec templates)
# These are created automatically when specs are generated, but we include them here
# for reference on the new structure:
# - planning/           - Feature planning and requirements gathering
# - planning/visuals/   - Mockups, wireframes, and visual assets
# - implementation/     - Implementation notes for each task group
# - verification/       - Verification and testing reports

echo -e "${GREEN}✓${NC} Directories created"

# Copy configuration files
echo
echo -e "${BLUE}📋 Copying DevFactory configuration...${NC}"

# Copy config.yml and update it
if [ -f "$REFERENCE_PROJECT/.devfactory/config.yml" ]; then
    sed "s/name: IntegrationDirector/name: $PROJECT_NAME/g; s/version: 0.5.0/version: 0.1.0/g; s/stack: supabase-vercel/stack: $STACK/g" \
        "$REFERENCE_PROJECT/.devfactory/config.yml" > .devfactory/config.yml
    echo -e "${GREEN}✓${NC} Created .devfactory/config.yml"
else
    # Create a basic config if reference not found
    cat > .devfactory/config.yml << EOF
# devFactory Project Configuration

# Stack selection - determines which patterns and conventions to use
stack: $STACK

# Project metadata
project:
  name: $PROJECT_NAME
  version: 0.1.0

# Settings
settings:
  auto_load_skills: true
  mcp_auto_connect: true
  verbose_logging: false
EOF
    echo -e "${GREEN}✓${NC} Created .devfactory/config.yml (basic template)"
fi

# Copy Claude commands from global foundation
if [ -d "$DEVFACTORY_PLUGIN/commands" ]; then
    cp -r "$DEVFACTORY_PLUGIN/commands/"* .claude/commands/
    echo -e "${GREEN}✓${NC} Copied slash commands from DevFactory foundation"
else
    echo -e "${YELLOW}⚠️${NC}  Could not find DevFactory commands, skipping"
fi

# Copy agents from global foundation
if [ -d "$DEVFACTORY_PLUGIN/agents/agent-os" ]; then
    cp -r "$DEVFACTORY_PLUGIN/agents/agent-os/"* .claude/agents/agent-os/
    echo -e "${GREEN}✓${NC} Copied agents from DevFactory foundation"
else
    echo -e "${YELLOW}⚠️${NC}  Could not find DevFactory agents, skipping"
fi

# Copy settings (but don't overwrite if exists)
if [ -f "$REFERENCE_PROJECT/.claude/settings.local.json" ] && [ ! -f ".claude/settings.local.json" ]; then
    cp "$REFERENCE_PROJECT/.claude/settings.local.json" .claude/settings.local.json
    echo -e "${GREEN}✓${NC} Copied settings template"
fi

# Create product documentation templates
echo
echo -e "${BLUE}📝 Creating product documentation templates...${NC}"

# Mission template
cat > .devfactory/product/mission.md << 'EOF'
# Mission

## Elevator Pitch
[One sentence: What is this project and who is it for?]

## Vision
[Long-term vision: Where is this project going? What problem does it solve?]

## Target Users

### Primary Users
- **Who**: [Describe your primary users]
- **Pain Point**: [What problem are they experiencing?]
- **Current Solution**: [How are they solving this today?]

## Value Proposition
[What unique value does this project provide?]

### Key Benefits
1. [Benefit 1]
2. [Benefit 2]
3. [Benefit 3]

## Success Metrics
- [Metric 1]: [Current state] → [Target state]
- [Metric 2]: [Current state] → [Target state]
EOF

echo -e "${GREEN}✓${NC} Created mission.md template"

# Tech stack template
cat > .devfactory/product/tech-stack.md << EOF
# Tech Stack

## Overview
$PROJECT_NAME uses the $STACK stack.

## Stack Selection
**Selected Stack**: \`$STACK\`
**Why**: [Explain why you chose this stack]

## Architecture

### Frontend
- **Framework**: [e.g., Next.js 14]
- **Language**: [e.g., TypeScript]
- **Styling**: [e.g., Tailwind CSS]

### Backend
- **API**: [e.g., FastAPI, Express]
- **Database**: [e.g., PostgreSQL, MongoDB]
- **Authentication**: [e.g., Supabase Auth]

### Hosting & Deployment
- **Frontend Hosting**: [e.g., Vercel]
- **Backend Hosting**: [e.g., Vercel Functions]
- **Database**: [e.g., Supabase]

### Development Tools
- **Version Control**: Git
- **Testing**: [e.g., Jest, pytest]
- **CI/CD**: [e.g., GitHub Actions]
EOF

echo -e "${GREEN}✓${NC} Created tech-stack.md template"

# Roadmap template
cat > .devfactory/product/roadmap.md << 'EOF'
# Roadmap

## Phase 1: MVP (Weeks 1-4)
- [ ] Feature 1
- [ ] Feature 2
- [ ] Feature 3

## Phase 2: Enhancement (Weeks 5-8)
- [ ] Feature 4
- [ ] Feature 5

## Phase 3: Growth (Weeks 9-12)
- [ ] Feature 6
- [ ] Feature 7

## Future Considerations
- Feature ideas for later phases
EOF

echo -e "${GREEN}✓${NC} Created roadmap.md template"

# Decisions template
cat > .devfactory/product/decisions.md << EOF
# Architecture & Technical Decisions

## ADR-001: Stack Selection ($STACK)

**Date**: $(date +%Y-%m-%d)

**Status**: Accepted

**Context**:
[Why did you need to make this decision?]

**Decision**:
We will use $STACK as our technology stack.

**Consequences**:
- **Pros**: [List advantages]
- **Cons**: [List disadvantages]

---

## Template for Future Decisions

**Date**: YYYY-MM-DD
**Status**: Proposed | Accepted | Deprecated | Superseded

**Context**: [What is the issue motivating this decision?]
**Decision**: [What is the change we're proposing?]
**Consequences**: [What becomes easier or harder after this change?]
EOF

echo -e "${GREEN}✓${NC} Created decisions.md template"

# Create .gitignore entries
echo
echo -e "${BLUE}📦 Updating .gitignore...${NC}"

if [ ! -f ".gitignore" ]; then
    touch .gitignore
fi

# Check if DevFactory entries already exist
if ! grep -q ".devfactory/.temp" .gitignore 2>/dev/null; then
    cat >> .gitignore << 'EOF'

# DevFactory
.devfactory/.temp/
EOF
    echo -e "${GREEN}✓${NC} Added DevFactory to .gitignore"
else
    echo -e "${GREEN}✓${NC} .gitignore already configured"
fi

# Create README if it doesn't exist
if [ ! -f "README.md" ]; then
    echo
    echo -e "${BLUE}📖 Creating README.md...${NC}"
    cat > README.md << EOF
# $PROJECT_NAME

[Brief description of your project]

## Tech Stack

Built with $STACK

## Getting Started

### Prerequisites
- [List prerequisites]

### Installation
\`\`\`bash
# Installation steps
\`\`\`

### Development
\`\`\`bash
# Development commands
\`\`\`

## DevFactory Workflow

This project uses DevFactory for structured development:

\`\`\`bash
# Create a new feature spec
/create-spec Add user authentication

# Execute tasks from the spec
/execute-task

# View project roadmap
cat .devfactory/product/roadmap.md
\`\`\`

## Documentation

- [Mission & Vision](.devfactory/product/mission.md)
- [Tech Stack](.devfactory/product/tech-stack.md)
- [Roadmap](.devfactory/product/roadmap.md)
- [Architecture Decisions](.devfactory/product/decisions.md)
EOF
    echo -e "${GREEN}✓${NC} Created README.md"
fi

# Summary
echo
echo -e "${GREEN}╔════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║  ✅ DevFactory Setup Complete!         ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════╝${NC}"
echo
echo -e "${BLUE}📂 Created structure:${NC}"
echo "   .devfactory/"
echo "   ├── config.yml"
echo "   ├── product/"
echo "   │   ├── mission.md"
echo "   │   ├── tech-stack.md"
echo "   │   ├── roadmap.md"
echo "   │   └── decisions.md"
echo "   └── specs/"
echo "       └── [YYYY-MM-DD-feature-name]/"
echo "           ├── planning/            (requirements and design)"
echo "           ├── planning/visuals/    (mockups and assets)"
echo "           ├── implementation/      (implementation notes)"
echo "           ├── verification/        (test reports)"
echo "           ├── srd.md"
echo "           ├── specs.md"
echo "           └── tasks.md"
echo "   .claude/"
echo "   ├── commands/                (new: shape-spec, implement-tasks, orchestrate-tasks)"
echo "   └── agents/agent-os/"
echo
echo -e "${BLUE}📝 Next steps:${NC}"
echo "   1. Edit .devfactory/product/mission.md with your project vision"
echo "   2. Update .devfactory/product/tech-stack.md with your technology choices"
echo "   3. Plan features in .devfactory/product/roadmap.md"
echo "   4. In Claude Code, run one of:"
echo "      • /shape-spec [your feature idea]  (guided feature discovery)"
echo "      • /create-spec [your feature]      (create spec directly)"
echo "      • /implement-tasks                 (execute simple features)"
echo "      • /orchestrate-tasks               (execute complex features)"
echo
echo -e "${GREEN}🚀 Ready to build with DevFactory!${NC}"
echo
