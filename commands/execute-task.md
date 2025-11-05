# Execute Task

Smart router for task execution that automatically selects the appropriate implementation strategy based on feature complexity.

## Instructions

### Step 0: Parse Command Arguments

Check for flags and arguments:
- `--implement`: Force use of `/implement-tasks` (direct execution)
- `--orchestrate`: Force use of `/orchestrate-tasks` (agent orchestration)
- `--spec [name]`: Specify which spec to work on
- No flags: Auto-detect complexity and route appropriately

### Step 1: Load Specification

1. **Determine which spec to work on**:
   - If `--spec` provided: Use specified spec
   - Otherwise: Auto-detect most recent spec with incomplete tasks
   - Look in `.devfactory/specs/` for folders matching `YYYY-MM-DD-*` pattern

2. **Validate spec exists**:
   - Check for srd.md, specs.md, and tasks.md
   - If missing, error with helpful message

### Step 2: Analyze Feature Complexity

1. **Read tasks.md** from the spec folder

2. **Count task groups**:
   - Parse file looking for `### Task Group N:` or `## Task Group N:` patterns
   - Count total number of task groups

3. **Determine complexity**:
   - **< 5 task groups** = Simple feature → Use `/implement-tasks`
   - **>= 5 task groups** = Complex feature → Use `/orchestrate-tasks`

4. **Respect override flags**:
   - If `--implement` flag: Use `/implement-tasks` regardless of count
   - If `--orchestrate` flag: Use `/orchestrate-tasks` regardless of count

### Step 3: Route to Appropriate Command

#### If Simple Feature (< 5 groups) and no override:

```
🎯 Feature Complexity Analysis
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Spec: [spec-name]
Task Groups: X (< 5)
Complexity: SIMPLE

Strategy: Direct implementation with /implement-tasks
Rationale: Straightforward feature, no orchestration overhead needed

Executing /implement-tasks...
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

Then execute `/implement-tasks [spec-name]`

#### If Complex Feature (>= 5 groups) and no override:

```
🎯 Feature Complexity Analysis
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Spec: [spec-name]
Task Groups: X (>= 5)
Complexity: COMPLEX

Strategy: Orchestrated execution with /orchestrate-tasks
Rationale: Multi-domain feature benefits from specialized agents
          and parallel execution capabilities

Executing /orchestrate-tasks...
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

Then execute `/orchestrate-tasks [spec-name]`

#### If Override Flag Present:

Show brief message:
```
Strategy: [implement/orchestrate] (user override)
Executing /[implement/orchestrate]-tasks...
```

### Step 4: Legacy Fallback

If the routed command doesn't exist or fails, fall back to original behavior:

1. Read the orchestrator skill at `~/.claude/plugins/devfactory/core/orchestrator.md`
2. Follow the **Phase 3: Task Execution** workflow
3. Read `.devfactory/config.yml` to determine which stack to use
4. Load the stack skill for coding patterns
5. Execute tasks following original execute-task logic
6. Update tasks.md to mark completed tasks
7. Provide summary with next steps

## What This Command Does

This command is a **smart router** that:

1. **Analyzes feature complexity** by counting task groups
2. **Automatically selects** the best implementation strategy:
   - Simple features (< 5 groups) → Direct implementation
   - Complex features (>= 5 groups) → Orchestrated execution
3. **Routes to appropriate command**: `/implement-tasks` or `/orchestrate-tasks`
4. **Allows manual override** with flags for user control

The routed commands then:
- Load appropriate stack patterns and skills
- Use MCP servers for live project context (DB schema, env vars, etc.)
- Write production-quality code following your stack's conventions
- Create tests and ensure they pass
- Make git commits with proper commit messages
- Update task tracking
- Check if entire spec is complete

## Usage

### Auto-route based on complexity (recommended):
```
/execute-task
```

### Work on specific spec:
```
/execute-task --spec 2025-11-04-feature-name
```

### Force direct implementation (override):
```
/execute-task --implement
/execute-task --implement --spec 2025-11-04-feature-name
```

### Force orchestrated execution (override):
```
/execute-task --orchestrate
/execute-task --orchestrate --spec 2025-11-04-feature-name
```

## Decision Logic

```
┌─────────────────────────────────────────┐
│     /execute-task [--flags] [spec]     │
└──────────────────┬──────────────────────┘
                   │
                   ▼
         ┌─────────────────┐
         │  Load spec      │
         │  Count groups   │
         └────────┬────────┘
                  │
      ┌───────────┴───────────┐
      │                       │
      ▼                       ▼
  < 5 groups              >= 5 groups
  (Simple)                (Complex)
      │                       │
      ▼                       ▼
┌──────────────┐      ┌──────────────────┐
│ /implement-  │      │ /orchestrate-    │
│   tasks      │      │   tasks          │
└──────────────┘      └──────────────────┘
      │                       │
      └───────────┬───────────┘
                  │
                  ▼
          ┌──────────────┐
          │  Feature     │
          │  Complete!   │
          └──────────────┘
```

**Override Flags** bypass the complexity check and go directly to the specified command.

## Examples

### Example 1: Auto-routing to implement-tasks
```bash
$ /execute-task

🎯 Feature Complexity Analysis
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Spec: 2025-11-04-user-preferences
Task Groups: 3 (< 5)
Complexity: SIMPLE

Strategy: Direct implementation with /implement-tasks
Rationale: Straightforward feature, no orchestration overhead needed

Executing /implement-tasks...
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

[Implementation proceeds...]
```

### Example 2: Auto-routing to orchestrate-tasks
```bash
$ /execute-task

🎯 Feature Complexity Analysis
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Spec: 2025-11-04-ecommerce-checkout
Task Groups: 7 (>= 5)
Complexity: COMPLEX

Strategy: Orchestrated execution with /orchestrate-tasks
Rationale: Multi-domain feature benefits from specialized agents
          and parallel execution capabilities

Executing /orchestrate-tasks...
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

[Orchestration proceeds...]
```

### Example 3: Manual override
```bash
$ /execute-task --orchestrate --spec 2025-11-03-small-feature

Strategy: orchestrate (user override)
Executing /orchestrate-tasks...

[Orchestrated execution even though feature is simple]
```

## When to Use Manual Overrides

### Use `--implement` when:
- You want direct control even for complex features
- Testing implementation without orchestration overhead
- Debugging issues with orchestration
- Learning how the implementation process works

### Use `--orchestrate` when:
- You want specialized agents even for simple features
- Testing orchestration capabilities
- Feature might grow and you want orchestration from start
- You prefer the structured approach of orchestration

## Development Workflow

The routed commands follow Test-Driven Development (TDD):
1. Write tests first
2. Implement feature to pass tests
3. Refactor if needed
4. Run full test suite
5. Create git commit
6. Update task tracking

## MCP Integration

When MCP servers are available, they're used by the routed commands for:
- Querying current database schema (Supabase)
- Checking environment variables
- Verifying deployment status
- Running deployments when ready

## Backward Compatibility

If `/implement-tasks` or `/orchestrate-tasks` don't exist, this command falls back to the original execute-task behavior, ensuring no disruption to existing workflows.
