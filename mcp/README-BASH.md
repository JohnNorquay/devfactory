# Bash/Terminal MCP Server

The Bash/Terminal MCP Server provides agents with the ability to execute shell commands and perform filesystem operations. This is a critical tool for development tasks that require building, testing, installing packages, or manipulating files.

## Available Tools

### 1. `bash_execute`

Execute a single bash command with optional working directory.

**Input Schema:**
```typescript
{
  command: string;  // The bash command to execute
  cwd?: string;     // Optional working directory
}
```

**Example:**
```typescript
const result = await executeMCPTool('bash_execute', {
  command: 'npm install',
  cwd: '/path/to/project'
}, credentials);
```

**Response:**
```typescript
{
  success: true,
  data: {
    stdout: "added 42 packages...",
    stderr: "",
    exitCode: 0,
    command: "npm install",
    cwd: "/path/to/project"
  }
}
```

**Use Cases:**
- Run build commands (`npm run build`, `tsc`, `webpack`)
- Install dependencies (`npm install`, `yarn add`)
- Run tests (`npm test`, `jest`, `vitest`)
- Execute linters (`eslint`, `prettier`)
- Run git commands (`git status`, `git diff`)

---

### 2. `filesystem_read_file`

Read the contents of a file from the local filesystem.

**Input Schema:**
```typescript
{
  path: string;  // File path (absolute or relative)
}
```

**Example:**
```typescript
const result = await executeMCPTool('filesystem_read_file', {
  path: './package.json'
}, credentials);
```

**Response:**
```typescript
{
  success: true,
  data: {
    content: "{\n  \"name\": \"my-app\",\n  ...",
    path: "./package.json"
  }
}
```

**Use Cases:**
- Read configuration files
- Analyze code files
- Check file contents before modification
- Read test fixtures

---

### 3. `filesystem_write_file`

Write content to a file on the local filesystem.

**Input Schema:**
```typescript
{
  path: string;      // File path (absolute or relative)
  content: string;   // Content to write
}
```

**Example:**
```typescript
const result = await executeMCPTool('filesystem_write_file', {
  path: './config.json',
  content: JSON.stringify(config, null, 2)
}, credentials);
```

**Response:**
```typescript
{
  success: true,
  data: {
    path: "./config.json",
    bytesWritten: 245
  }
}
```

**Use Cases:**
- Create new files
- Update configuration files
- Generate code files
- Write test data
- Create documentation

---

### 4. `filesystem_list_files`

List files and directories within a specified directory.

**Input Schema:**
```typescript
{
  directory: string;  // Directory path
  pattern?: string;   // Optional glob pattern (e.g., "*.ts")
}
```

**Example:**
```typescript
const result = await executeMCPTool('filesystem_list_files', {
  directory: './src',
  pattern: '*.ts'
}, credentials);
```

**Response:**
```typescript
{
  success: true,
  data: {
    files: [
      {
        name: "index.ts",
        path: "./src/index.ts",
        isDirectory: false,
        isFile: true,
        size: 1024,
        modified: "2025-01-24T10:30:00Z"
      },
      ...
    ],
    directory: "./src",
    count: 5
  }
}
```

**Use Cases:**
- Explore project structure
- Find specific files
- Verify file organization
- Generate file listings for documentation

---

### 5. `filesystem_file_exists`

Check if a file or directory exists at the specified path.

**Input Schema:**
```typescript
{
  path: string;  // File or directory path
}
```

**Example:**
```typescript
const result = await executeMCPTool('filesystem_file_exists', {
  path: './package.json'
}, credentials);
```

**Response:**
```typescript
{
  success: true,
  data: {
    exists: true,
    path: "./package.json"
  }
}
```

**Use Cases:**
- Verify file existence before reading/writing
- Check for required configuration files
- Validate directory structure
- Conditional file operations

---

### 6. `bash_execute_batch`

Execute multiple bash commands sequentially with optional error handling.

**Input Schema:**
```typescript
{
  commands: string[];     // Array of commands to execute
  cwd?: string;           // Optional working directory
  stop_on_error?: boolean; // Stop if command fails (default: true)
}
```

**Example:**
```typescript
const result = await executeMCPTool('bash_execute_batch', {
  commands: [
    'npm install',
    'npm run build',
    'npm test'
  ],
  cwd: './project',
  stop_on_error: true
}, credentials);
```

**Response:**
```typescript
{
  success: true,
  data: {
    results: [
      {
        command: "npm install",
        success: true,
        data: { stdout: "...", stderr: "", exitCode: 0 }
      },
      ...
    ],
    totalCommands: 3,
    successfulCommands: 3,
    failedCommands: 0
  }
}
```

**Use Cases:**
- Run CI/CD pipeline steps
- Execute setup scripts
- Multi-step build processes
- Deployment sequences

---

## Security Considerations

### Command Injection Prevention

The bash MCP server includes basic security checks:

1. **Empty Command Validation**: Rejects empty or whitespace-only commands
2. **Timeout Protection**: Default 30-second timeout prevents infinite loops
3. **Buffer Limits**: 10MB output buffer prevents memory exhaustion

### Best Practices

⚠️ **Important Security Guidelines:**

1. **Validate Input**: Always validate command strings before execution
2. **Avoid User Input**: Don't directly execute user-provided commands
3. **Use Sandbox**: Consider running in a containerized/sandboxed environment
4. **Limit Permissions**: Run with minimal required permissions
5. **Monitor Execution**: Log all command executions for audit trails
6. **Review Commands**: Code review all command executions

### Production Recommendations

For production deployments:

```typescript
// ❌ DON'T: Execute user input directly
await executeBashCommand(userInput);

// ✅ DO: Validate and sanitize
const allowedCommands = ['npm install', 'npm test', 'npm build'];
if (allowedCommands.includes(command)) {
  await executeBashCommand(command);
}

// ✅ DO: Use parameterized commands
await executeBashCommand(`npm install ${sanitizedPackage}`);
```

---

## Common Workflows

### Workflow 1: Install and Test

```typescript
// Check if package.json exists
const exists = await executeMCPTool('filesystem_file_exists', {
  path: './package.json'
}, credentials);

if (exists.data.exists) {
  // Install dependencies and run tests
  await executeMCPTool('bash_execute_batch', {
    commands: [
      'npm install',
      'npm run build',
      'npm test'
    ],
    stop_on_error: true
  }, credentials);
}
```

### Workflow 2: Code Generation

```typescript
// Read template file
const template = await executeMCPTool('filesystem_read_file', {
  path: './templates/component.tsx'
}, credentials);

// Generate new component
const componentCode = generateComponent(template.data.content);

// Write new file
await executeMCPTool('filesystem_write_file', {
  path: './src/components/NewComponent.tsx',
  content: componentCode
}, credentials);

// Format the file
await executeMCPTool('bash_execute', {
  command: 'prettier --write ./src/components/NewComponent.tsx'
}, credentials);
```

### Workflow 3: Project Analysis

```typescript
// List all TypeScript files
const files = await executeMCPTool('filesystem_list_files', {
  directory: './src',
  pattern: '*.ts'
}, credentials);

// Analyze each file
for (const file of files.data.files) {
  const content = await executeMCPTool('filesystem_read_file', {
    path: file.path
  }, credentials);
  
  // Perform analysis...
}

// Generate report
await executeMCPTool('filesystem_write_file', {
  path: './analysis-report.md',
  content: generateReport()
}, credentials);
```

---

## Error Handling

All bash MCP tools return consistent error responses:

```typescript
{
  success: false,
  error: "Command 'nonexistentcmd' not found",
  data?: {
    stdout: "",
    stderr: "bash: nonexistentcmd: command not found",
    exitCode: 127,
    command: "nonexistentcmd",
    cwd: "/app"
  }
}
```

### Common Error Codes

- `ENOENT`: File or directory not found
- `EACCES`: Permission denied
- `ETIMEDOUT`: Command execution timeout
- `127`: Command not found

### Error Handling Best Practices

```typescript
const result = await executeBashCommand('npm test');

if (!result.success) {
  console.error('Command failed:', result.error);
  
  // Check stderr for more details
  if (result.data?.stderr) {
    console.error('stderr:', result.data.stderr);
  }
  
  // Handle specific exit codes
  if (result.data?.exitCode === 1) {
    console.log('Tests failed');
  }
}
```

---

## Performance Considerations

### Timeout Management

```typescript
// Short timeout for quick commands
await executeBashCommand('echo "test"', undefined, 1000); // 1 second

// Longer timeout for complex operations
await executeBashCommand('npm install', undefined, 300000); // 5 minutes
```

### Batch vs Sequential

```typescript
// ❌ Inefficient: Multiple API calls
await executeBashCommand('npm install');
await executeBashCommand('npm run build');
await executeBashCommand('npm test');

// ✅ Efficient: Single batch execution
await executeBatchCommands([
  'npm install',
  'npm run build', 
  'npm test'
]);
```

---

## Integration with Agent-OS

The bash MCP server integrates seamlessly with the Agent-OS orchestration system:

```typescript
// In agent spawner
const tools = getMCPTools(); // Includes bash tools

const response = await anthropic.messages.create({
  model: 'claude-sonnet-4-5-20250929',
  max_tokens: 8000,
  system: systemPrompt,
  messages: [{
    role: 'user',
    content: 'Install dependencies and run tests'
  }],
  tools // Agents can now use bash tools
});
```

Agents can then use these tools naturally:

```typescript
// Agent internally calls:
executeMCPTool('bash_execute_batch', {
  commands: ['npm install', 'npm test']
}, credentials);
```

---

## Troubleshooting

### Command Not Found

```typescript
// ❌ Issue
await executeBashCommand('npm install'); // Error: npm not found

// ✅ Solution: Use full path or ensure PATH is set
await executeBashCommand('/usr/local/bin/npm install');
```

### Working Directory Issues

```typescript
// ❌ Issue
await executeBashCommand('npm install'); // Wrong directory

// ✅ Solution: Specify cwd
await executeBashCommand('npm install', '/path/to/project');
```

### Permission Errors

```typescript
// ❌ Issue
await executeBashCommand('rm -rf /system'); // Permission denied (and dangerous!)

// ✅ Solution: Use appropriate permissions and safe paths
await executeBashCommand('rm -rf ./temp', './safe-directory');
```

---

## Testing

The bash MCP server includes comprehensive tests:

```bash
npm test lib/mcp/__tests__/bash.test.ts
```

Test coverage includes:
- ✅ Command execution
- ✅ File operations (read, write, exists)
- ✅ Directory operations (list)
- ✅ Batch execution
- ✅ Error handling
- ✅ Timeout behavior
- ✅ Security validations

---

## API Reference

See the [TypeScript definitions](./bash.ts) for complete API documentation with JSDoc comments.

---

## Contributing

When adding new bash tools:

1. **Add function to `bash.ts`**
2. **Add tool definition to `tools.ts`**
3. **Add execution handler to `executeMCPTool()`**
4. **Write comprehensive tests**
5. **Update this documentation**

---

## License

Part of the Agent-OS Cloud project - Private/Internal use.
