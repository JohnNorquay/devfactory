/**
 * Example: Using Bash MCP Server in Agent Workflows
 * 
 * This file demonstrates practical examples of how AI agents
 * can use the bash MCP server to perform development tasks.
 */

import { executeMCPTool } from '../tools';
import { Credentials } from '../../types/credentials';

/**
 * Example 1: Setup a new Node.js project
 */
export async function setupNodeProject(
  projectPath: string,
  credentials: Credentials
) {
  console.log('Setting up Node.js project...');

  // Check if directory exists
  const dirExists = await executeMCPTool('filesystem_file_exists', {
    path: projectPath
  }, credentials);

  if (!dirExists.data.exists) {
    console.log('Creating project directory...');
    await executeMCPTool('bash_execute', {
      command: `mkdir -p ${projectPath}`
    }, credentials);
  }

  // Initialize npm project
  console.log('Initializing npm project...');
  await executeMCPTool('bash_execute', {
    command: 'npm init -y',
    cwd: projectPath
  }, credentials);

  // Install dependencies
  console.log('Installing dependencies...');
  await executeMCPTool('bash_execute_batch', {
    commands: [
      'npm install express',
      'npm install --save-dev typescript @types/node @types/express',
      'npx tsc --init'
    ],
    cwd: projectPath,
    stop_on_error: true
  }, credentials);

  // Create basic project structure
  console.log('Creating project structure...');
  const structure = [
    'src',
    'src/routes',
    'src/controllers',
    'src/models',
    'tests'
  ];

  for (const dir of structure) {
    await executeMCPTool('bash_execute', {
      command: `mkdir -p ${dir}`,
      cwd: projectPath
    }, credentials);
  }

  // Create index.ts
  const indexCode = `import express from 'express';

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Hello World!' });
});

app.listen(port, () => {
  console.log(\`Server running on port \${port}\`);
});
`;

  await executeMCPTool('filesystem_write_file', {
    path: `${projectPath}/src/index.ts`,
    content: indexCode
  }, credentials);

  console.log('✅ Project setup complete!');
}

/**
 * Example 2: Run tests and generate coverage report
 */
export async function runTestsWithCoverage(
  projectPath: string,
  credentials: Credentials
) {
  console.log('Running tests with coverage...');

  // Check if test script exists in package.json
  const packageJson = await executeMCPTool('filesystem_read_file', {
    path: `${projectPath}/package.json`
  }, credentials);

  const pkg = JSON.parse(packageJson.data.content);

  if (!pkg.scripts?.test) {
    console.log('⚠️  No test script found, adding one...');
    pkg.scripts = pkg.scripts || {};
    pkg.scripts.test = 'jest --coverage';

    await executeMCPTool('filesystem_write_file', {
      path: `${projectPath}/package.json`,
      content: JSON.stringify(pkg, null, 2)
    }, credentials);

    // Install jest
    await executeMCPTool('bash_execute', {
      command: 'npm install --save-dev jest @types/jest',
      cwd: projectPath
    }, credentials);
  }

  // Run tests
  const testResult = await executeMCPTool('bash_execute', {
    command: 'npm test',
    cwd: projectPath
  }, credentials);

  if (testResult.success) {
    console.log('✅ Tests passed!');
    console.log(testResult.data.stdout);
  } else {
    console.log('❌ Tests failed!');
    console.error(testResult.data.stderr);
  }

  return testResult;
}

/**
 * Example 3: Code analysis and linting
 */
export async function analyzeAndFixCode(
  projectPath: string,
  credentials: Credentials
) {
  console.log('Analyzing code...');

  // List all TypeScript files
  const files = await executeMCPTool('filesystem_list_files', {
    directory: `${projectPath}/src`,
    pattern: '*.ts'
  }, credentials);

  console.log(`Found ${files.data.count} TypeScript files`);

  // Install and run ESLint
  console.log('Setting up ESLint...');
  await executeMCPTool('bash_execute_batch', {
    commands: [
      'npm install --save-dev eslint @typescript-eslint/parser @typescript-eslint/eslint-plugin',
      'npx eslint --init'
    ],
    cwd: projectPath,
    stop_on_error: false
  }, credentials);

  // Run lint
  console.log('Running ESLint...');
  const lintResult = await executeMCPTool('bash_execute', {
    command: 'npx eslint src --ext .ts',
    cwd: projectPath
  }, credentials);

  // Try to auto-fix issues
  if (!lintResult.success) {
    console.log('Attempting auto-fix...');
    await executeMCPTool('bash_execute', {
      command: 'npx eslint src --ext .ts --fix',
      cwd: projectPath
    }, credentials);
  }

  // Run Prettier
  console.log('Formatting code with Prettier...');
  await executeMCPTool('bash_execute_batch', {
    commands: [
      'npm install --save-dev prettier',
      'npx prettier --write "src/**/*.ts"'
    ],
    cwd: projectPath
  }, credentials);

  console.log('✅ Code analysis and formatting complete!');
}

/**
 * Example 4: Build and deploy workflow
 */
export async function buildAndDeploy(
  projectPath: string,
  credentials: Credentials
) {
  console.log('Starting build and deploy workflow...');

  // Step 1: Clean previous builds
  console.log('Cleaning previous builds...');
  await executeMCPTool('bash_execute', {
    command: 'rm -rf dist',
    cwd: projectPath
  }, credentials);

  // Step 2: Run full build pipeline
  console.log('Running build pipeline...');
  const buildResult = await executeMCPTool('bash_execute_batch', {
    commands: [
      'npm install',           // Install dependencies
      'npm run lint',          // Lint code
      'npm test',              // Run tests
      'npm run build',         // Build TypeScript
      'npm run build:assets'   // Build assets (if exists)
    ],
    cwd: projectPath,
    stop_on_error: true
  }, credentials);

  if (!buildResult.success) {
    console.error('❌ Build failed!');
    return buildResult;
  }

  // Step 3: Verify build output
  console.log('Verifying build output...');
  const distExists = await executeMCPTool('filesystem_file_exists', {
    path: `${projectPath}/dist`
  }, credentials);

  if (!distExists.data.exists) {
    console.error('❌ Build directory not found!');
    return { success: false, error: 'Build output missing' };
  }

  // Step 4: List built files
  const builtFiles = await executeMCPTool('filesystem_list_files', {
    directory: `${projectPath}/dist`
  }, credentials);

  console.log(`✅ Build successful! ${builtFiles.data.count} files generated`);

  // Step 5: Deploy (example with git push)
  console.log('Deploying...');
  await executeMCPTool('bash_execute_batch', {
    commands: [
      'git add dist',
      'git commit -m "Build: Update production build"',
      'git push origin main'
    ],
    cwd: projectPath,
    stop_on_error: false
  }, credentials);

  console.log('✅ Deployment complete!');
  return { success: true };
}

/**
 * Example 5: Database migration workflow
 */
export async function runDatabaseMigrations(
  projectPath: string,
  credentials: Credentials
) {
  console.log('Running database migrations...');

  // Check for migration files
  const migrationsDir = `${projectPath}/migrations`;
  const migrationsDirExists = await executeMCPTool('filesystem_file_exists', {
    path: migrationsDir
  }, credentials);

  if (!migrationsDirExists.data.exists) {
    console.log('No migrations directory found');
    return { success: true };
  }

  // List migration files
  const migrations = await executeMCPTool('filesystem_list_files', {
    directory: migrationsDir,
    pattern: '*.sql'
  }, credentials);

  console.log(`Found ${migrations.data.count} migration files`);

  // Run migrations using a migration tool
  const migrationResult = await executeMCPTool('bash_execute', {
    command: 'npm run migrate:up',
    cwd: projectPath
  }, credentials);

  if (migrationResult.success) {
    console.log('✅ Migrations applied successfully!');
  } else {
    console.error('❌ Migration failed!');
    console.error(migrationResult.data.stderr);
  }

  return migrationResult;
}

/**
 * Example 6: Git workflow automation
 */
export async function createFeatureBranch(
  projectPath: string,
  featureName: string,
  credentials: Credentials
) {
  console.log(`Creating feature branch: ${featureName}`);

  // Ensure clean working directory
  const statusResult = await executeMCPTool('bash_execute', {
    command: 'git status --porcelain',
    cwd: projectPath
  }, credentials);

  if (statusResult.data.stdout.trim()) {
    console.log('⚠️  Working directory has uncommitted changes');
    console.log('Stashing changes...');
    await executeMCPTool('bash_execute', {
      command: 'git stash',
      cwd: projectPath
    }, credentials);
  }

  // Create and checkout feature branch
  const branchName = `feature/${featureName}`;
  await executeMCPTool('bash_execute_batch', {
    commands: [
      'git fetch origin',
      'git checkout main',
      'git pull origin main',
      `git checkout -b ${branchName}`
    ],
    cwd: projectPath,
    stop_on_error: true
  }, credentials);

  console.log(`✅ Feature branch '${branchName}' created!`);

  // Apply stashed changes if any
  if (statusResult.data.stdout.trim()) {
    await executeMCPTool('bash_execute', {
      command: 'git stash pop',
      cwd: projectPath
    }, credentials);
  }

  return { success: true, branch: branchName };
}

/**
 * Example 7: Performance profiling
 */
export async function profileApplication(
  projectPath: string,
  credentials: Credentials
) {
  console.log('Profiling application performance...');

  // Install profiling tools
  await executeMCPTool('bash_execute', {
    command: 'npm install --save-dev clinic',
    cwd: projectPath
  }, credentials);

  // Run profiler
  console.log('Running performance profile...');
  const profileResult = await executeMCPTool('bash_execute', {
    command: 'npx clinic doctor -- node dist/index.js',
    cwd: projectPath
  }, credentials);

  // Check for profile output
  const profileFiles = await executeMCPTool('filesystem_list_files', {
    directory: projectPath,
    pattern: '.clinic/*'
  }, credentials);

  console.log(`✅ Profile complete! ${profileFiles.data.count} profile files generated`);

  return profileResult;
}

/**
 * Main example runner
 */
export async function runAllExamples() {
  const credentials: Credentials = {
    anthropic_api_key: process.env.ANTHROPIC_API_KEY!,
    github_token: process.env.GITHUB_TOKEN!,
    github_repo: process.env.GITHUB_REPO!
  };

  const projectPath = './example-project';

  try {
    // Run examples
    await setupNodeProject(projectPath, credentials);
    await runTestsWithCoverage(projectPath, credentials);
    await analyzeAndFixCode(projectPath, credentials);
    await buildAndDeploy(projectPath, credentials);
    await runDatabaseMigrations(projectPath, credentials);
    await createFeatureBranch(projectPath, 'awesome-feature', credentials);
    await profileApplication(projectPath, credentials);

    console.log('\n✅ All examples completed successfully!');
  } catch (error) {
    console.error('❌ Example failed:', error);
  }
}

// Export for use in agent workflows
export default {
  setupNodeProject,
  runTestsWithCoverage,
  analyzeAndFixCode,
  buildAndDeploy,
  runDatabaseMigrations,
  createFeatureBranch,
  profileApplication
};
