# Orchestrate Tasks (Complex Features)

Coordinate specialized agents for large, multi-domain features with proper orchestration and parallel execution capabilities.

## When to Use This Command

Use `/orchestrate-tasks` for **complex features** that meet these criteria:
- **5+ task groups** in tasks.md
- **Multiple domains** (e.g., database + API + frontend + testing)
- **Benefits from specialization** (different agents for different domains)
- **Parallel execution** opportunities (groups with no dependencies)

For simple features with < 5 task groups, use `/implement-tasks` instead for more direct execution.

## Instructions

### Step 1: Load Specification and Parse Tasks

1. **Determine spec to work on**:
   - Auto-detect: Most recent spec with incomplete tasks
   - User specified: `/orchestrate-tasks 2025-11-04-feature-name`

2. **Read and validate**:
   - Read `srd.md` for feature context
   - Read `specs.md` for technical details
   - Read `tasks.md` and parse task groups
   - Count task groups to verify complexity (>= 5 groups recommended)

3. **Check for existing orchestration**:
   - If `orchestration.yml` exists, load it and resume
   - If not, proceed to create new orchestration

### Step 2: Analyze and Create Orchestration Plan

Generate `orchestration.yml` in the spec folder with this structure:

```yaml
feature: "[Feature Name from srd.md]"
spec_path: ".devfactory/specs/[spec-folder-name]"
created_at: "YYYY-MM-DDTHH:MM:SSZ"

task_groups:
  - id: "[kebab-case-group-id]"
    name: "[Task Group Display Name]"
    assigned_agent: "[agent-name]"
    standards:
      - "[path/to/standard1.md]"
      - "[path/to/standard2.md]"
    tasks: ["X.1", "X.2", "X.3", ...]
    dependencies: ["[group-id]", ...]
    status: "pending"

execution_order: ["group-id-1", "group-id-2", ...]

parallel_groups:
  - ["group-id-1"]                    # Wave 1: runs alone (no deps)
  - ["group-id-2", "group-id-3"]      # Wave 2: can run in parallel
  - ["group-id-4"]                    # Wave 3: depends on wave 2

notes: |
  [Optional notes about orchestration strategy]
```

#### Agent Assignment Guidelines

Choose appropriate specialized agents based on task group type:

- **Database tasks**: `database-engineer`
  - Models, migrations, schema changes
  - Standards: `database-*.md`, `models.md`, `migrations.md`

- **API/Backend tasks**: `api-engineer`
  - REST endpoints, GraphQL resolvers, business logic
  - Standards: `api.md`, `error-handling.md`, `backend-*.md`

- **Frontend/UI tasks**: `ui-designer` or `frontend-engineer`
  - Components, pages, styling, UX
  - Standards: `frontend-*.md`, `components.md`, `responsive.md`, `accessibility.md`

- **Testing tasks**: `testing-engineer`
  - Unit tests, integration tests, E2E tests
  - Standards: `testing-*.md`, `test-writing.md`

- **DevOps/Infrastructure**: `devops-engineer`
  - Deployments, CI/CD, infrastructure
  - Standards: `deployment.md`, `infrastructure.md`

- **Integration tasks**: `integration-engineer`
  - Third-party APIs, webhooks, external services
  - Standards: `integrations.md`, `api-clients.md`

#### Dependency Analysis

Determine dependencies between task groups:

1. **Database layer** → Usually has no dependencies (foundation)
2. **API layer** → Depends on database layer
3. **Frontend layer** → Depends on API layer
4. **Testing layer** → Depends on all implementation layers
5. **Deployment** → Depends on all code being complete

#### Execution Order & Parallelization

1. **Topological sort** of dependencies to create execution order
2. **Group into waves** for parallel execution:
   - Wave 1: Groups with no dependencies
   - Wave 2: Groups that only depend on Wave 1
   - Wave 3: Groups that depend on Wave 1 or 2
   - Continue until all groups are scheduled

### Step 3: Create Implementation Folder

```bash
mkdir -p .devfactory/specs/[spec-name]/implementation
```

### Step 4: Execute Task Groups with Agent Coordination

For each task group in execution order (or parallel waves):

#### 4.1: Prepare Agent Context

1. **Load agent definition**:
   - Read `.claude/agents/agent-os/[agent-name].md`
   - Or use built-in agent persona if custom agent not found

2. **Gather context for agent**:
   - Task group details from tasks.md
   - Relevant sections from srd.md and specs.md
   - Standards listed in orchestration.yml for this group
   - Current codebase state (relevant files)
   - Dependencies that were completed (outputs from previous groups)

3. **Inject standards**:
   - Load each standard file specified in orchestration.yml
   - Include global standards: `tech-stack.md`, `coding-style.md`
   - Include domain-specific standards

#### 4.2: Invoke Agent

Create a specialized context for the agent:

```markdown
# Agent Assignment: [Group Name]

## Your Role
You are a [agent-name] working on [feature-name].

## Task Group
[Copy task group section from tasks.md]

## Context
[Relevant sections from srd.md and specs.md]

## Dependencies Completed
[List outputs from dependency groups]

## Standards to Follow
[Injected content from standards files]

## Your Deliverables
1. Implement all tasks in this group
2. Write comprehensive tests
3. Ensure all tests pass
4. Create implementation/[NN-group-name].md with:
   - What was built
   - Key decisions
   - Files changed
   - Tests added
   - Challenges faced
5. Update tasks.md checkboxes

## Constraints
- Follow TDD: tests first, then implementation
- Maintain backward compatibility
- Document complex logic
- No direct user interaction (autonomous execution)
```

Execute the agent with this context.

#### 4.3: Track Progress

1. **Update orchestration.yml**:
   - Set status to `in_progress` when starting
   - Set status to `completed` when done
   - Add completion timestamp

2. **Update tasks.md**:
   - Mark completed tasks with `[x]`

3. **Verify deliverables**:
   - Check that implementation notes were created
   - Verify tests were added and passing
   - Confirm files were changed as expected

#### 4.4: Create Implementation Notes

Each agent should create `implementation/[NN-group-name].md` following this template:

```markdown
# Implementation: [Group Name]

## Task Group
[Group Name] (Task Group X from tasks.md)

## Assigned Agent
[agent-name]

## Implementation Date
YYYY-MM-DD

## What Was Built
[Detailed description of implementation]

## Key Decisions
[Important technical decisions and rationale]

## Files Changed
[List of created/modified files with descriptions]

## Tests Added
[List of tests with descriptions]

## Dependencies Used
[Outputs from other groups that this group relied on]

## Challenges
[Issues encountered and solutions]

## Output Artifacts
[What this group produces for dependent groups]

## Status
✅ Complete - All tests passing
```

#### 4.5: Handle Agent Failures

If an agent fails:
1. Log the error in orchestration.yml
2. Set status to `failed` with error message
3. Determine if failure is blocking:
   - If blocking: Stop orchestration, report to user
   - If non-blocking: Continue with other groups, report at end
4. Offer to retry or switch to manual mode

### Step 5: Integration Verification

After all task groups are complete:

1. **Run full test suite**:
   ```bash
   [Run project's test command]
   ```

2. **Check for integration issues**:
   - Verify all components work together
   - Check for API contract consistency
   - Verify database migrations applied correctly
   - Test end-to-end user flows

3. **Create integration report**:
   Create `verification/integration-check.md`:
   ```markdown
   # Integration Verification

   ## Date
   YYYY-MM-DD

   ## Feature
   [feature-name]

   ## Test Results
   - Unit tests: [X/X passing]
   - Integration tests: [X/X passing]
   - E2E tests: [X/X passing]

   ## Integration Points Verified
   - [ ] Database ↔ API layer
   - [ ] API ↔ Frontend layer
   - [ ] External integrations
   - [ ] Authentication flow
   - [ ] Error handling

   ## Issues Found
   [List any integration issues]

   ## Status
   ✅ All integrations working correctly
   ```

### Step 6: Generate Comprehensive Summary

Output final summary:

```markdown
# Orchestration Summary: [Feature Name]

## Overview
- **Spec**: [spec-name]
- **Implementation Date**: YYYY-MM-DD
- **Task Groups**: X total
- **Agents Used**: X different specialist agents
- **Execution Strategy**: Orchestrated with [X] parallel waves

## Orchestration Plan
Generated orchestration.yml with:
- [X] task groups
- [X] agent assignments
- [X] dependency relationships
- [X] parallel execution waves

## Task Groups Executed
1. ✅ [Group 1] - Agent: [agent-name] - [Duration]
2. ✅ [Group 2] - Agent: [agent-name] - [Duration]
3. ✅ [Group 3] - Agent: [agent-name] - [Duration]
...

## Agents Deployed
- **database-engineer**: [Groups handled]
- **api-engineer**: [Groups handled]
- **ui-designer**: [Groups handled]
- **testing-engineer**: [Groups handled]

## Execution Timeline
- Wave 1: [group-ids] (parallel)
- Wave 2: [group-ids] (parallel)
- Wave 3: [group-ids] (sequential)

## Files Changed
### Created
- [List of new files]

### Modified
- [List of modified files]

## Tests Added
- Total: XX tests across all groups
- All passing: ✅

## Implementation Notes
Detailed notes available for each task group:
- implementation/01-[group-name].md
- implementation/02-[group-name].md
- implementation/03-[group-name].md
...

## Integration Verification
- Full test suite: ✅ Passing
- Integration points: ✅ Verified
- See: verification/integration-check.md

## Next Steps
- [ ] Manual QA testing
- [ ] Performance testing
- [ ] Security review
- [ ] Documentation updates
- [ ] Create pull request
- [ ] Deploy to staging

## Status
🎉 Feature implementation complete and verified!
```

## Error Handling

- **Spec not found**: List available specs
- **tasks.md missing**: Error with instructions
- **Too simple (< 5 groups)**: Suggest `/implement-tasks` instead (but allow override)
- **Agent not found**: Fall back to general agent or report error
- **Agent failure**: Log, report, offer retry or manual intervention
- **Integration test failures**: Report issues, suggest fixes
- **Dependency cycle detected**: Report error, suggest restructuring

## orchestration.yml Examples

### Example 1: User Authentication Feature

```yaml
feature: "User Authentication"
spec_path: ".devfactory/specs/2025-11-04-user-authentication"
created_at: "2025-11-04T10:30:00Z"

task_groups:
  - id: "database-layer"
    name: "Database Schema and Models"
    assigned_agent: "database-engineer"
    standards:
      - "~/.claude/plugins/devfactory/global/tech-stack.md"
      - "~/.claude/plugins/devfactory/backend/models.md"
      - "~/.claude/plugins/devfactory/backend/migrations.md"
    tasks: ["1.1", "1.2", "1.3", "1.4", "1.5"]
    dependencies: []
    status: "completed"
    completed_at: "2025-11-04T11:15:00Z"

  - id: "api-layer"
    name: "Authentication API Endpoints"
    assigned_agent: "api-engineer"
    standards:
      - "~/.claude/plugins/devfactory/global/tech-stack.md"
      - "~/.claude/plugins/devfactory/global/error-handling.md"
      - "~/.claude/plugins/devfactory/backend/api.md"
      - "~/.claude/plugins/devfactory/skills/auth-jwt.md"
    tasks: ["2.1", "2.2", "2.3", "2.4", "2.5"]
    dependencies: ["database-layer"]
    status: "completed"
    completed_at: "2025-11-04T12:30:00Z"

  - id: "frontend-auth"
    name: "Frontend Authentication UI"
    assigned_agent: "ui-designer"
    standards:
      - "~/.claude/plugins/devfactory/global/tech-stack.md"
      - "~/.claude/plugins/devfactory/frontend/components.md"
      - "~/.claude/plugins/devfactory/frontend/responsive.md"
      - "~/.claude/plugins/devfactory/frontend/accessibility.md"
    tasks: ["3.1", "3.2", "3.3", "3.4"]
    dependencies: ["api-layer"]
    status: "completed"
    completed_at: "2025-11-04T14:00:00Z"

  - id: "testing"
    name: "Integration Testing"
    assigned_agent: "testing-engineer"
    standards:
      - "~/.claude/plugins/devfactory/global/tech-stack.md"
      - "~/.claude/plugins/devfactory/testing/test-writing.md"
    tasks: ["4.1", "4.2", "4.3", "4.4"]
    dependencies: ["database-layer", "api-layer", "frontend-auth"]
    status: "completed"
    completed_at: "2025-11-04T15:30:00Z"

  - id: "security-audit"
    name: "Security Review and Hardening"
    assigned_agent: "security-engineer"
    standards:
      - "~/.claude/plugins/devfactory/global/security.md"
      - "~/.claude/plugins/devfactory/security/auth-best-practices.md"
    tasks: ["5.1", "5.2", "5.3"]
    dependencies: ["api-layer", "frontend-auth"]
    status: "completed"
    completed_at: "2025-11-04T16:00:00Z"

execution_order:
  - "database-layer"
  - "api-layer"
  - "frontend-auth"
  - "testing"
  - "security-audit"

parallel_groups:
  - ["database-layer"]                  # Wave 1
  - ["api-layer"]                       # Wave 2
  - ["frontend-auth"]                   # Wave 3
  - ["testing", "security-audit"]       # Wave 4 (parallel)

notes: |
  Medium-complexity feature requiring coordination between database,
  backend API, frontend, testing, and security domains.
  Security audit can run in parallel with testing since both depend
  on implementation layers but not on each other.
```

### Example 2: E-commerce Checkout Flow

```yaml
feature: "E-commerce Checkout Flow"
spec_path: ".devfactory/specs/2025-11-05-checkout-flow"
created_at: "2025-11-05T09:00:00Z"

task_groups:
  - id: "database-schema"
    name: "Order and Payment Database Schema"
    assigned_agent: "database-engineer"
    standards:
      - "~/.claude/plugins/devfactory/backend/models.md"
      - "~/.claude/plugins/devfactory/backend/migrations.md"
    tasks: ["1.1", "1.2", "1.3", "1.4"]
    dependencies: []
    status: "pending"

  - id: "payment-integration"
    name: "Stripe Payment Integration"
    assigned_agent: "integration-engineer"
    standards:
      - "~/.claude/plugins/devfactory/integrations.md"
      - "~/.claude/plugins/devfactory/skills/stripe-integration.md"
    tasks: ["2.1", "2.2", "2.3", "2.4", "2.5"]
    dependencies: ["database-schema"]
    status: "pending"

  - id: "inventory-api"
    name: "Inventory Management API"
    assigned_agent: "api-engineer"
    standards:
      - "~/.claude/plugins/devfactory/backend/api.md"
      - "~/.claude/plugins/devfactory/global/error-handling.md"
    tasks: ["3.1", "3.2", "3.3"]
    dependencies: ["database-schema"]
    status: "pending"

  - id: "order-api"
    name: "Order Processing API"
    assigned_agent: "api-engineer"
    standards:
      - "~/.claude/plugins/devfactory/backend/api.md"
      - "~/.claude/plugins/devfactory/backend/transactions.md"
    tasks: ["4.1", "4.2", "4.3", "4.4"]
    dependencies: ["database-schema", "payment-integration", "inventory-api"]
    status: "pending"

  - id: "checkout-ui"
    name: "Checkout UI Components"
    assigned_agent: "ui-designer"
    standards:
      - "~/.claude/plugins/devfactory/frontend/components.md"
      - "~/.claude/plugins/devfactory/frontend/forms.md"
      - "~/.claude/plugins/devfactory/frontend/accessibility.md"
    tasks: ["5.1", "5.2", "5.3", "5.4", "5.5"]
    dependencies: ["order-api"]
    status: "pending"

  - id: "email-notifications"
    name: "Order Confirmation Emails"
    assigned_agent: "integration-engineer"
    standards:
      - "~/.claude/plugins/devfactory/integrations.md"
      - "~/.claude/plugins/devfactory/skills/email-templates.md"
    tasks: ["6.1", "6.2", "6.3"]
    dependencies: ["order-api"]
    status: "pending"

  - id: "testing-suite"
    name: "E2E Checkout Testing"
    assigned_agent: "testing-engineer"
    standards:
      - "~/.claude/plugins/devfactory/testing/e2e-testing.md"
      - "~/.claude/plugins/devfactory/testing/test-writing.md"
    tasks: ["7.1", "7.2", "7.3", "7.4"]
    dependencies: ["checkout-ui", "order-api", "payment-integration"]
    status: "pending"

execution_order:
  - "database-schema"
  - "payment-integration"
  - "inventory-api"
  - "order-api"
  - "checkout-ui"
  - "email-notifications"
  - "testing-suite"

parallel_groups:
  - ["database-schema"]                         # Wave 1
  - ["payment-integration", "inventory-api"]    # Wave 2 (parallel)
  - ["order-api"]                               # Wave 3
  - ["checkout-ui", "email-notifications"]      # Wave 4 (parallel)
  - ["testing-suite"]                           # Wave 5

notes: |
  Complex e-commerce feature with multiple integrations.
  Payment and inventory can be built in parallel.
  UI and emails can be built in parallel after core API is ready.
  Testing runs last after all components are integrated.
```

## Usage

Execute most recent incomplete spec:
```
/orchestrate-tasks
```

Execute specific spec:
```
/orchestrate-tasks 2025-11-04-feature-name
```

Resume existing orchestration:
```
/orchestrate-tasks --resume
```

Override complexity check:
```
/orchestrate-tasks --force
```

## Backward Compatibility

Handles both old and new folder structures:
- Automatically creates `implementation/` folder if needed
- Works with flat spec structure (no planning/ folder required)
- Creates `verification/` folder for integration checks

## Integration with Other Commands

- **After** `/create-spec`: Use this for complex features
- **Alternative to** `/implement-tasks`: For complex features
- **Used by** `/execute-task`: May be called automatically based on complexity
- **Before** verification: Produces comprehensive implementation notes

## Benefits of Orchestration

1. **Specialization**: Each agent focuses on their domain expertise
2. **Parallelization**: Independent groups can run simultaneously
3. **Clarity**: Clear dependencies and execution order
4. **Auditability**: Detailed tracking of which agent did what
5. **Coordination**: Proper handoffs between groups with dependency management
6. **Quality**: Domain specialists produce higher quality code
7. **Efficiency**: Complex features complete faster with proper orchestration
