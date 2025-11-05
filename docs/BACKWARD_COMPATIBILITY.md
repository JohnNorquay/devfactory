# Backward Compatibility Guide: Agent OS 2.0 Enhancements

## Overview

The Agent OS 2.0 enhancements introduce a new folder structure for specifications while maintaining full backward compatibility with existing specs that use the old structure.

## New Folder Structure

```
.devfactory/specs/YYYY-MM-DD-feature-name/
├── planning/                    # NEW - Feature planning phase
│   ├── initialization.md        # Raw user idea (from /shape-spec)
│   ├── requirements.md          # Q&A output (from /shape-spec)
│   └── visuals/                 # Mockups, wireframes, screenshots
├── implementation/              # NEW - Implementation notes
│   ├── 01-database-layer.md
│   ├── 02-api-layer.md
│   └── ...
├── verification/                # NEW - Verification reports
│   ├── backend-verification.md
│   ├── frontend-verification.md
│   └── final-verification.md
├── srd.md                       # EXISTING - Software Requirements Document
├── specs.md                     # EXISTING - Technical Specifications
└── tasks.md                     # EXISTING - Task Breakdown
```

## Old Folder Structure (Still Supported)

```
.devfactory/specs/YYYY-MM-DD-feature-name/
├── srd.md       # Software Requirements Document
├── specs.md     # Technical Specifications
└── tasks.md     # Task Breakdown
```

## Backward Compatibility Strategy

All commands must gracefully handle BOTH structures:

### For Commands (Implementation Guidelines)

All commands should follow this pattern when checking for folders:

```bash
# Check if new folder structure exists
if [ -d ".devfactory/specs/[spec-name]/planning" ]; then
  echo "Using new Agent OS 2.0 structure..."
  # Use new folder locations
  REQ_FILE=".devfactory/specs/[spec-name]/planning/requirements.md"
  IMPL_DIR=".devfactory/specs/[spec-name]/implementation"
  VERIFY_DIR=".devfactory/specs/[spec-name]/verification"
else
  echo "Using legacy structure..."
  # Use old locations (files at spec root)
  REQ_FILE=".devfactory/specs/[spec-name]/srd.md"
  IMPL_DIR=".devfactory/specs/[spec-name]"
  VERIFY_DIR=".devfactory/specs/[spec-name]"
fi
```

### For Each Command

#### `/shape-spec` Command
- **Creates**: New planning/ folder structure
- **Behavior**: Always creates planning/ and planning/visuals/
- **Backward Compatible**: Doesn't affect existing specs

#### `/create-spec` Command
- **Step 0 (NEW)**: Checks for planning/requirements.md
  - If found: Uses it as primary input
  - If not found: Uses standard workflow
- **Backward Compatible**: Works with both old and new specs
- **Output**: Creates/updates srd.md, specs.md, tasks.md (both structures)

#### `/implement-tasks` Command
- **Requirement (3.2)**: Check if implementation/ exists
  - If not exists: Create it automatically
- **Backward Compatible**: Works with old specs lacking implementation/ folder
- **Output**: Creates implementation/[group-name].md files

#### `/orchestrate-tasks` Command
- **Requirement (3.2)**: Check if implementation/ exists
  - If not exists: Create it automatically
- **Backward Compatible**: Works with old specs lacking implementation/ folder
- **Output**: Creates orchestration.yml and implementation/ files

#### Verification/Testing Commands
- **Requirement**: Check if verification/ exists
  - If not exists: Create it automatically
- **Backward Compatible**: Works with old specs lacking verification/ folder
- **Output**: Creates verification/[test-name].md files

## Migration Path

### Option 1: Automatic Creation (Recommended)
When you use new commands on old specs, they automatically create missing folders:
```bash
/orchestrate-tasks old-feature-name
# Commands automatically create implementation/ folder if missing
```

### Option 2: Manual Migration (Task Group 3.4 - Optional)
Use the `/migrate-spec` command to restructure an old spec:
```bash
/migrate-spec old-feature-name
# Creates new folder structure
# Preserves all existing files
# Documents migration
```

## File Location Rules

### Core Documentation Files
| File | Location | Old | New |
|------|----------|-----|-----|
| `srd.md` | Spec root | Yes | Yes |
| `specs.md` | Spec root | Yes | Yes |
| `tasks.md` | Spec root | Yes | Yes |

### Planning Phase Files
| File | Location | Old | New |
|------|----------|-----|-----|
| `requirements.md` | N/A | No | `planning/` |
| `initialization.md` | N/A | No | `planning/` |
| Visual assets | N/A | No | `planning/visuals/` |

### Implementation Phase Files
| File | Location | Old | New |
|------|----------|-----|-----|
| Task group notes | Spec root | No | `implementation/` |
| `orchestration.yml` | Spec root | No | Spec root |

### Verification Phase Files
| File | Location | Old | New |
|------|----------|-----|-----|
| Test reports | Spec root | No | `verification/` |
| Verification checks | Spec root | No | `verification/` |

## Key Principles

1. **Non-Breaking**: Old specs continue to work without modification
2. **Automatic Creation**: New commands create missing folders on demand
3. **Graceful Fallback**: Commands check for new structure first, fall back to old
4. **Preserve History**: Old specs can be migrated without losing data
5. **Clear Documentation**: Each command documents what structure it expects

## Implementation Checklist

- [x] 3.1 Update init-devfactory-project.sh with new folder structure documentation
- [x] 3.2 Add backward compatibility checks to shape-spec.md (creates planning/ if not exists)
- [x] 3.2 Add backward compatibility checks to implement-tasks.md (creates implementation/ if not exists)
- [x] 3.2 Add backward compatibility checks to orchestrate-tasks.md (creates implementation/ if not exists)
- [x] 3.3 Update create-spec.md with Step 0: Check for planning/requirements.md
- [ ] 3.4 (Optional) Create /migrate-spec command for manual restructuring

## Testing Backward Compatibility

To verify backward compatibility:

1. **Create old-style spec** (without planning/, implementation/, verification/)
2. **Run /create-spec** on old spec → Should still work
3. **Run /implement-tasks** on old spec → Should create implementation/ automatically
4. **Run /orchestrate-tasks** on old spec → Should create implementation/ automatically
5. **Create new-style spec** with /shape-spec
6. **Run /create-spec** → Should detect requirements.md and use it
7. **Run /implement-tasks** → Should use existing implementation/ folder
8. **Verify**: All old specs still work, new specs use new structure

## Documentation References

- See `.devfactory/specs/2025-11-04-agent-os-2-enhancements/specs.md` (Feature 3) for technical design
- See `.devfactory/specs/2025-11-04-agent-os-2-enhancements/tasks.md` (Task Group 3) for implementation tasks
- See `scripts/init-devfactory-project.sh` for project initialization

## Questions?

Refer to:
- This file for backward compatibility strategy
- `specs.md` in the feature spec for technical details
- Individual command files (.claude/commands/*.md) for specific behavior
