# Implement Tasks (Simple Features)

Execute tasks directly for straightforward features with direct oversight and sequential execution.

## When to Use This Command

Use `/implement-tasks` for **simple features** that meet these criteria:
- **< 5 task groups** in tasks.md
- **Single domain** focus (e.g., only backend OR only frontend)
- **No complex orchestration** needed
- **Direct AI oversight** preferred over delegation

For complex features with 5+ task groups or multi-domain coordination, use `/orchestrate-tasks` instead.

## Instructions

### Step 1: Load Specification

Determine which spec to work on:

1. **Auto-detect**: Find the most recent spec folder in `.devfactory/specs/` with incomplete tasks
2. **User specified**: If user provides spec name, use that: `/implement-tasks 2025-11-04-feature-name`
3. **Verify spec exists**: Check that srd.md, specs.md, and tasks.md are present

### Step 2: Read and Parse Tasks

1. Read `tasks.md` from the spec folder
2. Parse task groups (look for `### Task Group N:` patterns)
3. Count total task groups to verify this is a simple feature (< 5 groups)
4. If >= 5 groups, suggest using `/orchestrate-tasks` instead
5. Identify which tasks are incomplete (unchecked checkboxes)
6. Build execution plan in order of task groups

### Step 3: Create Implementation Folder

1. Create `implementation/` folder in spec directory if it doesn't exist:
   ```bash
   mkdir -p .devfactory/specs/[spec-name]/implementation
   ```
2. Check for backward compatibility (handle specs without planning/ folder)

### Step 4: Load Relevant Standards

Before executing each task group, load relevant standards from DevFactory:

1. **Always load**:
   - `~/.claude/plugins/devfactory/core/orchestrator.md`
   - `.devfactory/config.yml` (to determine stack)
   - `~/.claude/plugins/devfactory/stacks/[stack-name]/SKILL.md`

2. **Load based on task type**:
   - Database tasks: `~/.claude/plugins/devfactory/skills/database-*.md`
   - API tasks: `~/.claude/plugins/devfactory/skills/api-*.md`
   - Frontend tasks: `~/.claude/plugins/devfactory/skills/frontend-*.md`
   - Testing tasks: `~/.claude/plugins/devfactory/skills/testing-*.md`

### Step 5: Execute Task Groups Sequentially

For each task group in order:

1. **Announce start**:
   ```
   Starting Task Group X: [Group Name]
   ----------------------------------------
   ```

2. **Execute all sub-tasks** in the group following TDD workflow:
   - Write tests first
   - Implement feature to pass tests
   - Refactor if needed
   - Run full test suite
   - Ensure all tests pass

3. **Create implementation notes**: Generate `implementation/[NN-group-name].md` with this format:

   ```markdown
   # Implementation: [Group Name]

   ## Task Group
   [Group Name] (Task Group X from tasks.md)

   ## Implementation Date
   YYYY-MM-DD

   ## What Was Built
   - [Bullet list of features/components implemented]
   - [Include specific models, endpoints, components, etc.]
   - [Be concrete and specific]

   ## Key Decisions
   - [Important technical decisions made]
   - [Why certain approaches were chosen]
   - [Trade-offs considered]

   ## Files Changed
   - [path/to/file1.ext] (created/modified)
   - [path/to/file2.ext] (created/modified)
   - [path/to/file3.ext] (created/modified)

   ## Tests Added
   - [test_name_1]: [What it tests]
   - [test_name_2]: [What it tests]
   - [test_name_3]: [What it tests]

   ## Challenges
   - [Any issues encountered and how they were resolved]
   - [Or "None significant" if implementation was straightforward]

   ## Status
   ✅ Complete - All tests passing
   ```

4. **Update tasks.md**: Mark all tasks in this group as completed:
   - Change `- [ ]` to `- [x]` for each completed task
   - Preserve all other formatting and content

5. **Announce completion**:
   ```
   ✅ Completed Task Group X: [Group Name]
   ----------------------------------------
   ```

6. **Commit changes**:
   ```bash
   git add .
   git commit -m "Implement [Group Name]

   - [Brief list of what was built]
   - All tests passing

   Task Group X from [spec-name]"
   ```

### Step 6: Generate Final Summary

After all task groups are complete, output a comprehensive summary:

```markdown
# Implementation Summary: [Feature Name]

## Overview
- **Spec**: [spec-name]
- **Implementation Date**: YYYY-MM-DD
- **Task Groups Completed**: X of X
- **Approach**: Direct implementation (simple feature)

## Task Groups Executed
1. ✅ [Group 1 Name] - [Brief description]
2. ✅ [Group 2 Name] - [Brief description]
3. ✅ [Group 3 Name] - [Brief description]
...

## Files Changed
### Created
- [path/to/new/file1]
- [path/to/new/file2]

### Modified
- [path/to/modified/file1]
- [path/to/modified/file2]

## Tests Added
- Total: XX tests
- All passing: ✅

## Implementation Notes
Detailed notes for each task group available in:
- implementation/01-[group-name].md
- implementation/02-[group-name].md
- implementation/03-[group-name].md

## Next Steps
- [ ] Run full test suite: `[test command]`
- [ ] Manual QA testing
- [ ] Update documentation if needed
- [ ] Create pull request
- [ ] Deploy to staging environment

## Status
🎉 Feature implementation complete and ready for verification!
```

## Error Handling

- **Spec not found**: Provide clear error message with available specs
- **tasks.md missing**: Error out with instructions to run `/create-spec` first
- **Too complex (>= 5 groups)**: Recommend using `/orchestrate-tasks` instead
- **Tests failing**: Stop execution, report issue, ask for guidance
- **Git conflicts**: Report and ask for manual resolution

## Examples

### Example 1: Auto-detect and Execute
```
User: /implement-tasks
AI: Found most recent spec: 2025-11-04-user-preferences
    Analyzing tasks.md... 3 task groups detected (simple feature ✓)

    Starting Task Group 1: Database Schema
    ----------------------------------------
    [Implementation happens...]
    ✅ Completed Task Group 1: Database Schema

    [Continues through all groups...]

    🎉 Feature implementation complete!
```

### Example 2: Specify Spec Name
```
User: /implement-tasks 2025-11-01-email-notifications
AI: Loading spec: 2025-11-01-email-notifications
    Analyzing tasks.md... 4 task groups detected (simple feature ✓)
    [Implementation happens...]
```

### Example 3: Redirect to Orchestrate
```
User: /implement-tasks
AI: Found most recent spec: 2025-11-04-complex-integration
    Analyzing tasks.md... 8 task groups detected

    ⚠️  This is a complex feature with 8 task groups.

    Recommendation: Use /orchestrate-tasks for better coordination
    This will create an orchestration plan with specialized agents
    for more efficient parallel execution.

    Continue with /implement-tasks anyway? (yes/no)
```

## Usage

Execute next incomplete spec:
```
/implement-tasks
```

Execute specific spec:
```
/implement-tasks 2025-11-04-feature-name
```

## Backward Compatibility

This command handles both old and new folder structures:
- **New structure**: Uses `planning/`, `implementation/`, `verification/` folders
- **Old structure**: Creates `implementation/` folder, works with flat spec structure
- Automatically detects which structure is present and adapts accordingly

## Integration with Other Commands

- **After** `/create-spec`: Use this to implement the generated tasks
- **Before** verification: Implementation notes help verification agents
- **Alternative to** `/orchestrate-tasks`: For simpler features
- **Used by** `/execute-task`: May be called automatically for simple features
