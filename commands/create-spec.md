# Create Feature Specification

Create a detailed specification for a new feature, including requirements, technical design, and task breakdown.

## Instructions

### Step 0: Check for Existing Requirements (NEW - Backward Compatibility)

Before creating a new spec, check if requirements already exist from a prior planning phase:

```bash
# Determine current spec folder (most recent in .devfactory/specs/)
# Then check for planning/requirements.md

if [ -f ".devfactory/specs/[current-spec]/planning/requirements.md" ]; then
  echo "Found existing requirements.md from shape-spec phase..."
  # Use planning/requirements.md as primary input for specification
  # Build srd.md and specs.md based on the structured requirements
else
  echo "No planning/requirements.md found..."
  # Proceed with standard workflow (steps 1-8 below)
fi
```

**Why this matters**: The `/shape-spec` command creates comprehensive requirements through guided discovery. This step ensures those requirements are used as input, maintaining continuity from discovery → planning → specification.

**Backward Compatibility**: If planning/ folder doesn't exist (old spec structure), the command proceeds with standard workflow.

---

### Steps 1-8: Standard Specification Workflow

1. Read the orchestrator skill at `~/.claude/plugins/devfactory/core/orchestrator.md`
2. Follow the **Phase 2: Feature Specification** workflow
3. Read `.devfactory/config.yml` to determine which stack to use
4. Load the stack-specific skill (e.g., `~/.claude/plugins/devfactory/stacks/supabase-vercel/SKILL.md`)
5. Load relevant sub-skills as needed (e.g., `~/.claude/plugins/devfactory/skills/supabase-auth.md`)
6. If available, use MCP servers to query current project state
7. Create a dated spec folder with srd.md, specs.md, and tasks.md
8. Present the complete spec to the user for review

## What This Command Does

- Analyzes your feature request
- Loads appropriate patterns from your stack
- Creates comprehensive requirements documentation (SRD)
- Designs technical specifications
- Breaks down implementation into actionable tasks
- Integrates with MCP servers for live context

## Usage

```
/create-spec [feature description]
```

Examples:
```
/create-spec Add user authentication with OAuth
/create-spec Build a dashboard to display analytics
/create-spec Implement real-time chat feature
```

Or simply:
```
/create-spec
```

And you'll be prompted to describe the feature.
