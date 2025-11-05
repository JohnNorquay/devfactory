# Shape Feature Specification

Interactively clarify feature requirements through targeted Q&A before creating formal specifications.

## Purpose

This command bridges the gap between a rough feature idea and a formal specification by:
- Asking clarifying questions to understand requirements deeply
- Capturing visual assets (mockups, wireframes, screenshots)
- Creating comprehensive requirements documentation
- Establishing alignment between developer and AI before design begins

## Instructions

### Step 0: Check for Existing Planning Folder

Check if this feature already has a planning folder:

```bash
# If user provided a spec name, check that
# Otherwise, prompt for feature name
```

If planning already exists, ask user if they want to:
- Continue/update existing requirements
- Start fresh (archive old planning)

### Step 1: Capture Initial Feature Description

Accept the feature description from the user. This can be:
- Passed as argument: `/shape-spec Add user authentication`
- Provided interactively if no argument given

Save this raw input - we'll use it for initialization.md later.

### Step 2: Read Product Context

Load relevant context to inform questioning:

1. Read `.devfactory/product/mission.md`
   - Extract product mission and goals
   - Understand target users

2. Read `.devfactory/product/roadmap.md`
   - Identify current development phase
   - Check for related features
   - Understand priorities

3. Read `.devfactory/product/tech-stack.md`
   - Understand technical constraints
   - Know what tools/frameworks are available

4. Read `.devfactory/config.yml` (if exists)
   - Get stack configuration
   - Understand project structure

Summarize relevant context for the user:
```
Based on your product context:
- Mission: [Brief summary]
- Current Phase: [Phase from roadmap]
- Tech Stack: [Key technologies]
```

### Step 3: Determine Feature Type

Analyze the feature description to determine its primary type(s):
- **CRUD**: Managing data entities (users, posts, settings, etc.)
- **Integration**: Connecting to external systems/APIs
- **UI/UX**: User interface components or flows
- **Infrastructure**: DevOps, security, performance
- **Business Logic**: Algorithms, calculations, workflows

A feature can be multiple types (e.g., "Add OAuth login" is both Integration and UI).

### Step 4: Generate and Ask Clarifying Questions

Ask questions one at a time, allowing for natural dialogue. Use the templates below as a starting point, but adapt based on:
- Feature type(s) identified
- Product context
- User's previous answers

**DO NOT** interrogate - have a conversation. Example:
```
Let's make sure I understand this feature completely. First, help me understand the user perspective...

Q: Who are the primary users of this feature?
[Wait for answer, then follow up naturally]

That makes sense. Now let's talk about what they'll actually do...

Q: What's the core workflow they'll follow?
[Continue dialogue]
```

#### Question Templates by Feature Type

**For CRUD Features:**
1. What entities/resources are we managing? (e.g., users, projects, tasks)
2. What operations do users need? (Create, Read, Update, Delete, List, Search)
3. Who can perform these operations? (Role-based permissions, ownership rules)
4. What validation rules apply? (Required fields, formats, constraints)
5. What relationships exist between entities?
6. How should data be displayed? (Lists, tables, cards, forms)
7. What happens when items are deleted? (Hard delete, soft delete, cascade rules)

**For Integration Features:**
1. What external system are we integrating with? (Name, version, documentation)
2. What authentication method does it use? (API keys, OAuth, JWT)
3. What data flows from external system to ours? (Data types, frequency, format)
4. What data flows from ours to external system?
5. How should we handle API failures? (Retries, fallbacks, user notifications)
6. Are there rate limits to consider? (Requests per minute, daily quotas)
7. How do we handle data sync conflicts?
8. Is this real-time or batch processing?

**For UI/UX Features:**
1. Do you have mockups, wireframes, or reference designs? (We'll collect these next)
2. What devices/screen sizes must this support? (Desktop, tablet, mobile, specific breakpoints)
3. What's the core user journey? (Step-by-step flow)
4. Are there specific accessibility requirements? (WCAG level, screen readers, keyboard navigation)
5. Should this work offline or with poor connectivity?
6. What loading/error states need to be designed?
7. Are there animations or transitions? (Describe desired feel)
8. How does this fit into the existing navigation/layout?

**For Infrastructure Features:**
1. What problem are we solving? (Performance, security, reliability, cost)
2. What are the performance requirements? (Response time, throughput, concurrent users)
3. What are the security requirements? (Data encryption, authentication, compliance)
4. What's the deployment strategy? (Blue-green, canary, rolling)
5. How will we monitor this? (Metrics, logging, alerting)
6. What's the rollback plan if something goes wrong?

**Universal Questions (Ask for ALL features):**
1. What does success look like? (How do we know it's working?)
2. What's explicitly OUT of scope for this iteration?
3. Are there any technical constraints or dependencies we should know about?
4. What's the priority/urgency? (Critical, high, medium, low)
5. Are there any compliance or regulatory requirements? (GDPR, HIPAA, SOC2)

### Step 5: Request Visual Assets

If this is a UI feature or has UI components, prompt for visual assets:

```
Do you have any visual assets to share? This could include:
- Mockups or wireframes
- Screenshots from reference applications
- Sketch/design files
- User flow diagrams

If yes, please add them to the planning/visuals/ folder (I'll create it in a moment).
You can drag and drop files there, or let me know the filenames.

[Wait for user response]
```

If user provides assets:
- Note the filenames
- Ask them to describe what each shows
- These will be referenced in requirements.md

### Step 6: Create Folder Structure

Create the spec folder structure:

```bash
# Generate folder name from feature description
# Format: YYYY-MM-DD-feature-name
# Example: 2025-11-04-user-authentication

SPEC_FOLDER=".devfactory/specs/[YYYY-MM-DD-feature-name]"
mkdir -p "$SPEC_FOLDER/planning/visuals"
```

Confirm with user:
```
I've created the spec folder at:
.devfactory/specs/[YYYY-MM-DD-feature-name]/

This will hold all planning, specification, and implementation notes for this feature.
```

### Step 7: Save Initialization Document

Create `planning/initialization.md` with the raw user input:

```markdown
# Initial Feature Idea

## User's Description

[User's exact words from Step 1, completely unchanged]

## Metadata

- Date: YYYY-MM-DD
- Spec Name: feature-name
- Initiated By: shape-spec command
- Initiated With: /shape-spec [original command]

## Context at Initiation

- Current Roadmap Phase: [From roadmap.md]
- Related Features: [Any related features mentioned in roadmap]

## Next Steps

This initial idea will be expanded into detailed requirements through Q&A.
See planning/requirements.md for the complete requirements document.
```

### Step 8: Create Requirements Document

Create `planning/requirements.md` with comprehensive output:

```markdown
# Requirements: [Feature Name]

## Initial Request

[User's exact feature description from Step 1]

## Product Context

### Mission Alignment
[How this feature aligns with product mission from mission.md]

### Roadmap Context
- Current Phase: [Phase from roadmap.md]
- Feature Priority: [From Q&A or roadmap]
- Related Features: [List any related features]

### Technical Context
- Stack: [From tech-stack.md and config.yml]
- Key Technologies: [Relevant technologies]
- Technical Constraints: [Any constraints from Q&A or context]

## Clarification Q&A

### Understanding Users and Use Cases

**Q: [Question 1]**
**A:** [User's answer]

[Include follow-up if any:]
**Follow-up: [Follow-up question]**
**A:** [User's answer]

### Understanding Core Workflow

**Q: [Question 2]**
**A:** [User's answer]

[Continue for all Q&A, organized by theme]

### Understanding Technical Requirements

**Q: [Question N]**
**A:** [User's answer]

## Visual Assets

[If any visual assets were provided:]

- `mockup-login.png`: Login page mockup showing email/password form with social login buttons
- `wireframe-dashboard.sketch`: Dashboard layout wireframe with navigation and content areas
- `user-flow.png`: User journey diagram from landing page through signup to first use

[If no visual assets:]

No visual assets provided for this feature.

## Functional Requirements

[Derived from Q&A, numbered list of what the system must do:]

1. **User Authentication**: System must allow users to sign up with email and password
2. **Password Security**: Passwords must be hashed using bcrypt with minimum 8 characters
3. **Email Validation**: System must verify email addresses before account activation
4. **Social Login**: Support OAuth login via Google and GitHub
5. **Session Management**: Maintain user sessions for 30 days with "remember me" option
6. **Password Reset**: Provide secure password reset via email token
7. **Profile Management**: Allow users to view and edit their profile information

[Continue with all functional requirements]

## Non-Functional Requirements

### Performance
- Login request must complete within 500ms
- Support concurrent login of up to 1000 users
- Session token validation must be under 50ms

### Security
- Passwords hashed with bcrypt (cost factor 12)
- HTTPS required for all authentication endpoints
- Rate limiting: 5 failed login attempts per IP per hour
- Session tokens must be cryptographically random
- Implement CSRF protection on all forms

### Accessibility
- WCAG 2.1 Level AA compliance
- Full keyboard navigation support
- Screen reader compatible
- Error messages must be clear and actionable

### Mobile/Responsive
- Works on viewport widths from 320px to 2560px
- Touch-friendly tap targets (minimum 44x44px)
- Native-like experience on mobile devices

### Reliability
- 99.9% uptime for authentication service
- Graceful degradation if social login providers are down
- Failed login attempts logged for security monitoring

### Scalability
- Design supports horizontal scaling
- Database queries optimized with proper indexes
- Caching strategy for session validation

## Integration Points

[List how this feature connects to existing or external systems:]

1. **Database**: Requires `users` table with email, password_hash, created_at, updated_at
2. **Email Service**: Integrates with SendGrid for verification and password reset emails
3. **OAuth Providers**: Connects to Google OAuth 2.0 and GitHub OAuth APIs
4. **Frontend**: Authentication state managed via React Context + JWT tokens
5. **API**: New `/auth/*` endpoints on backend API

## Out of Scope

[Explicitly list what is NOT included in this feature:]

1. Multi-factor authentication (MFA) - planned for Phase 2
2. Magic link login - future enhancement
3. Login analytics dashboard - separate feature
4. Admin user management - will be separate feature
5. API key authentication for programmatic access - not needed yet
6. Biometric authentication - not in current roadmap

## Dependencies

[List any prerequisites or blockers:]

1. SendGrid account configured and tested
2. OAuth apps registered with Google and GitHub
3. SSL certificate installed for HTTPS
4. Database migration system in place
5. Frontend routing set up for auth pages

## Success Criteria

[How do we know this feature is complete and working?]

- [ ] User can sign up with email/password
- [ ] User receives and can verify email
- [ ] User can log in with verified credentials
- [ ] User can log in with Google OAuth
- [ ] User can log in with GitHub OAuth
- [ ] Failed login attempts are rate limited
- [ ] User can reset forgotten password
- [ ] Sessions persist correctly with "remember me"
- [ ] All authentication endpoints respond within 500ms
- [ ] All forms are keyboard accessible
- [ ] All authentication flows work on mobile devices
- [ ] Security audit passes with no critical issues

## Open Questions

[Any questions that remain unanswered - these need resolution before spec creation:]

1. [Question that needs product owner decision]
2. [Technical question that needs research]

[If none:]
No open questions. Requirements are complete and ready for formal specification.

## Next Steps

Requirements gathering is complete. Ready to proceed to formal specification via `/create-spec`.

---

*This requirements document was created through interactive clarification using the `/shape-spec` command. It captures the complete shared understanding between developer and AI before formal design begins.*
```

### Step 9: Summarize and Confirm

Present a summary to the user:

```
Requirements Captured Successfully!

I've created:
- .devfactory/specs/[YYYY-MM-DD-feature-name]/planning/initialization.md
- .devfactory/specs/[YYYY-MM-DD-feature-name]/planning/requirements.md
- .devfactory/specs/[YYYY-MM-DD-feature-name]/planning/visuals/ (for your assets)

Summary of what we captured:
- [X] functional requirements
- [X] non-functional requirements (performance, security, accessibility)
- [X] [N] visual assets
- [X] explicit out-of-scope items
- [X] integration points
- [X] success criteria

Does this accurately capture your vision for this feature? (yes/no)

[Wait for confirmation]
```

If user says yes, proceed. If no, ask what needs adjustment and update requirements.md.

### Step 10: Handoff to Create-Spec

Once confirmed, guide the user to next steps:

```
Perfect! We're aligned on the requirements.

Next Steps:

1. Review the requirements document:
   .devfactory/specs/[YYYY-MM-DD-feature-name]/planning/requirements.md

2. Add any visual assets to:
   .devfactory/specs/[YYYY-MM-DD-feature-name]/planning/visuals/

3. When ready, create the formal specification:
   /create-spec

The /create-spec command will automatically detect and use these requirements
as input, ensuring our shared understanding flows into the technical design.

Would you like me to run /create-spec now, or do you want to review/add visuals first?
```

If user says to proceed, invoke `/create-spec`. Otherwise, exit gracefully.

## Usage

Start requirement gathering:
```
/shape-spec
```

With feature description:
```
/shape-spec Add user authentication with OAuth
```

Continue existing requirements:
```
/shape-spec 2025-11-04-user-authentication
```

## Tips for Effective Use

**For Users:**
- Have mockups/wireframes ready if it's a UI feature
- Think about edge cases and error scenarios
- Be specific about performance and security needs
- Don't skip the "out of scope" discussion - it's critical!

**For AI:**
- Listen for ambiguity and probe deeper
- Ask follow-up questions based on answers
- Connect requirements to product context
- Keep the conversation natural, not robotic
- Ensure every requirement is testable/verifiable
- If user says "I don't know", suggest options based on context

## What This Command Does

**Value Proposition:**
- **Reduces rework**: Get alignment before spending time on detailed specs
- **Captures completeness**: Ensures no requirements are forgotten
- **Documents rationale**: Q&A transcript shows why decisions were made
- **Improves AI accuracy**: AI has full context for creating better specs
- **Saves time**: 15 minutes here saves hours of revision later

**Output Files:**
- `planning/initialization.md`: Raw user idea (historical record)
- `planning/requirements.md`: Complete requirements with Q&A
- `planning/visuals/`: Visual assets (mockups, wireframes, etc.)

## Integration with Other Commands

This command is Step 1 of the workflow:

```
/shape-spec → /create-spec → /execute-task
(Requirements)  (Specs)      (Implementation)
```

The `/create-spec` command has been updated to check for `planning/requirements.md` and use it as primary input when present.

## Success Metrics

You'll know this command succeeded when:
- You (the developer) say: "Yes, exactly! That's what I want."
- The requirements.md is comprehensive and clear
- No open questions remain
- You're confident the AI understands your vision
- The /create-spec output matches your mental model (validated later)
