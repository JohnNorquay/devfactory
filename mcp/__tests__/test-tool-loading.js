/**
 * Test script to verify MCP tool loading
 *
 * This script tests that getMCPTools() returns all expected tool definitions
 * and that each tool has the required fields.
 *
 * Run with: node test-tool-loading.js
 */

// Note: This is a simple validation test that doesn't require TypeScript compilation
// It validates the structure without actually importing the TypeScript files

const fs = require('fs');
const path = require('path');

console.log('=== MCP Tool Loading Test ===\n');

// Read the tools.ts file
const toolsPath = path.join(__dirname, '..', 'tools.ts');
const toolsContent = fs.readFileSync(toolsPath, 'utf-8');

// Extract tool definitions by parsing the file
// This is a simple regex-based parser for validation purposes
const toolNameRegex = /name:\s*['"]([^'"]+)['"]/g;
const toolDescRegex = /description:\s*['"]([^'"]+)['"]/g;
const toolSchemaRegex = /input_schema:\s*\{/g;

const toolNames = [];
let match;

console.log('1. Extracting tool names...');
while ((match = toolNameRegex.exec(toolsContent)) !== null) {
  toolNames.push(match[1]);
}

console.log(`   Found ${toolNames.length} tool definitions\n`);

// Expected tool count
const EXPECTED_TOOL_COUNT = 18;
const expectedTools = [
  'supabase_execute_sql',
  'supabase_read_schema',
  'github_read_file',
  'github_create_file',
  'github_create_branch',
  'github_create_pr',
  'github_enable_auto_merge',
  'github_merge_pr',
  'filesystem_read_file',
  'filesystem_write_file',
  'filesystem_list_files',
  'filesystem_file_exists',
  'bash_execute',
  'slack_send_message',
  'slack_send_dm',
  'slack_upload_file',
  'slack_list_channels',
  'slack_post_thread_reply'
];

console.log('2. Validating tool count...');
if (toolNames.length === EXPECTED_TOOL_COUNT) {
  console.log(`   ✓ Tool count correct: ${toolNames.length} tools`);
} else {
  console.log(`   ✗ Tool count mismatch: expected ${EXPECTED_TOOL_COUNT}, got ${toolNames.length}`);
  process.exit(1);
}

console.log('\n3. Validating tool names...');
let allToolsPresent = true;
for (const expectedTool of expectedTools) {
  if (toolNames.includes(expectedTool)) {
    console.log(`   ✓ ${expectedTool}`);
  } else {
    console.log(`   ✗ Missing: ${expectedTool}`);
    allToolsPresent = false;
  }
}

if (!allToolsPresent) {
  console.log('\n   Some expected tools are missing!');
  process.exit(1);
}

console.log('\n4. Validating tool structure...');
// Check that each tool definition has required fields
const toolSections = toolsContent.split(/\{[\s\n]*name:/);
let structureValid = true;

for (let i = 1; i < toolSections.length; i++) {
  const section = toolSections[i];
  const nameMatch = section.match(/['"]([^'"]+)['"]/);
  const toolName = nameMatch ? nameMatch[1] : 'unknown';

  const hasDescription = section.includes('description:');
  const hasInputSchema = section.includes('input_schema:');
  const hasType = section.includes("type: 'object'");
  const hasProperties = section.includes('properties:');

  if (hasDescription && hasInputSchema && hasType && hasProperties) {
    console.log(`   ✓ ${toolName}: has all required fields`);
  } else {
    console.log(`   ✗ ${toolName}: missing required fields`);
    if (!hasDescription) console.log(`      - Missing description`);
    if (!hasInputSchema) console.log(`      - Missing input_schema`);
    if (!hasType) console.log(`      - Missing type: 'object'`);
    if (!hasProperties) console.log(`      - Missing properties`);
    structureValid = false;
  }
}

console.log('\n5. Checking implementation files...');
const requiredFiles = [
  'types.ts',
  'tools.ts',
  'supabase.ts',
  'github.ts',
  'filesystem.ts',
  'bash.ts',
  'slack.ts'
];

let allFilesPresent = true;
for (const file of requiredFiles) {
  const filePath = path.join(__dirname, '..', file);
  if (fs.existsSync(filePath)) {
    const stats = fs.statSync(filePath);
    console.log(`   ✓ ${file} (${stats.size} bytes)`);
  } else {
    console.log(`   ✗ ${file} - NOT FOUND`);
    allFilesPresent = false;
  }
}

console.log('\n6. Checking support directories...');
const requiredDirs = ['examples', '__tests__'];
let allDirsPresent = true;

for (const dir of requiredDirs) {
  const dirPath = path.join(__dirname, '..', dir);
  if (fs.existsSync(dirPath)) {
    const files = fs.readdirSync(dirPath);
    console.log(`   ✓ ${dir}/ (${files.length} files)`);
  } else {
    console.log(`   ✗ ${dir}/ - NOT FOUND`);
    allDirsPresent = false;
  }
}

// Check dependencies
console.log('\n7. Checking dependencies...');
const dependencies = [
  '../types/credentials',
  './types',
  '../db/supabase',
  '@octokit/rest',
  '@supabase/supabase-js',
  '@slack/web-api'
];

for (const dep of dependencies) {
  if (dep.startsWith('@') || dep.startsWith('.')) {
    if (toolsContent.includes(`from '${dep}'`) || toolsContent.includes(`from "${dep}"`)) {
      console.log(`   ✓ Import found: ${dep}`);
    } else {
      console.log(`   ? Import not found in tools.ts: ${dep}`);
    }
  }
}

// Final summary
console.log('\n=== Test Summary ===');
console.log(`Tool Count: ${toolNames.length}/${EXPECTED_TOOL_COUNT}`);
console.log(`All Tools Present: ${allToolsPresent ? 'YES' : 'NO'}`);
console.log(`Structure Valid: ${structureValid ? 'YES' : 'NO'}`);
console.log(`Files Present: ${allFilesPresent ? 'YES' : 'NO'}`);
console.log(`Directories Present: ${allDirsPresent ? 'YES' : 'NO'}`);

if (allToolsPresent && structureValid && allFilesPresent && allDirsPresent) {
  console.log('\n✓ All tests passed! MCP tools are properly configured.');
  process.exit(0);
} else {
  console.log('\n✗ Some tests failed. Please review the output above.');
  process.exit(1);
}
