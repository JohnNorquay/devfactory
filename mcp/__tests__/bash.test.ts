/**
 * Unit tests for Bash/Terminal MCP Server
 * 
 * Tests all bash MCP functions to ensure proper functionality,
 * error handling, and security considerations.
 */

import {
  executeBashCommand,
  fileExists,
  readFile,
  writeFile,
  listFiles,
  getCurrentDirectory,
  executeBatchCommands
} from '../bash';
import { MCPToolResult } from '../types';
import { writeFile as fsWriteFile, unlink, mkdir, rm } from 'fs/promises';
import { join } from 'path';

describe('Bash MCP Server', () => {
  const testDir = join(process.cwd(), 'test-temp');
  const testFile = join(testDir, 'test.txt');

  beforeAll(async () => {
    // Create test directory
    try {
      await mkdir(testDir, { recursive: true });
    } catch (error) {
      // Directory might already exist
    }
  });

  afterAll(async () => {
    // Clean up test directory
    try {
      await rm(testDir, { recursive: true, force: true });
    } catch (error) {
      // Ignore cleanup errors
    }
  });

  describe('executeBashCommand', () => {
    it('should execute a simple command successfully', async () => {
      const result = await executeBashCommand('echo "Hello World"');
      
      expect(result.success).toBe(true);
      expect(result.data.stdout).toContain('Hello World');
      expect(result.data.exitCode).toBe(0);
    });

    it('should execute a command with specific working directory', async () => {
      const result = await executeBashCommand('pwd', testDir);
      
      expect(result.success).toBe(true);
      expect(result.data.stdout.trim()).toContain(testDir);
    });

    it('should handle command errors gracefully', async () => {
      const result = await executeBashCommand('nonexistentcommand');
      
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should reject empty commands', async () => {
      const result = await executeBashCommand('');
      
      expect(result.success).toBe(false);
      expect(result.error).toBe('Command cannot be empty');
    });

    it('should handle timeout for long-running commands', async () => {
      const result = await executeBashCommand('sleep 10', undefined, 100);
      
      expect(result.success).toBe(false);
      expect(result.error).toContain('timeout');
    }, 10000);

    it('should capture stderr output', async () => {
      const result = await executeBashCommand('node -e "console.error(\'error message\')"');
      
      // Node might exit with success even with stderr
      expect(result.data.stderr).toContain('error message');
    });

    it('should include command and cwd in result', async () => {
      const command = 'ls';
      const result = await executeBashCommand(command, testDir);
      
      expect(result.data.command).toBe(command);
      expect(result.data.cwd).toBe(testDir);
    });
  });

  describe('fileExists', () => {
    beforeEach(async () => {
      await fsWriteFile(testFile, 'test content');
    });

    afterEach(async () => {
      try {
        await unlink(testFile);
      } catch {
        // File might not exist
      }
    });

    it('should return true for existing file', async () => {
      const result = await fileExists(testFile);
      
      expect(result.success).toBe(true);
      expect(result.data.exists).toBe(true);
      expect(result.data.path).toBe(testFile);
    });

    it('should return false for non-existing file', async () => {
      const nonExistentFile = join(testDir, 'nonexistent.txt');
      const result = await fileExists(nonExistentFile);
      
      expect(result.success).toBe(true);
      expect(result.data.exists).toBe(false);
    });

    it('should work with directories', async () => {
      const result = await fileExists(testDir);
      
      expect(result.success).toBe(true);
      expect(result.data.exists).toBe(true);
    });
  });

  describe('readFile', () => {
    const content = 'Test file content\nLine 2\nLine 3';

    beforeEach(async () => {
      await fsWriteFile(testFile, content);
    });

    afterEach(async () => {
      try {
        await unlink(testFile);
      } catch {
        // File might not exist
      }
    });

    it('should read file content successfully', async () => {
      const result = await readFile(testFile);
      
      expect(result.success).toBe(true);
      expect(result.data.content).toBe(content);
      expect(result.data.path).toBe(testFile);
    });

    it('should handle non-existent file', async () => {
      const nonExistentFile = join(testDir, 'nonexistent.txt');
      const result = await readFile(nonExistentFile);
      
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should read empty files', async () => {
      const emptyFile = join(testDir, 'empty.txt');
      await fsWriteFile(emptyFile, '');
      
      const result = await readFile(emptyFile);
      
      expect(result.success).toBe(true);
      expect(result.data.content).toBe('');
      
      await unlink(emptyFile);
    });
  });

  describe('writeFile', () => {
    afterEach(async () => {
      try {
        await unlink(testFile);
      } catch {
        // File might not exist
      }
    });

    it('should write content to file successfully', async () => {
      const content = 'New file content';
      const result = await writeFile(testFile, content);
      
      expect(result.success).toBe(true);
      expect(result.data.path).toBe(testFile);
      expect(result.data.bytesWritten).toBe(content.length);
      
      // Verify file was written
      const readResult = await readFile(testFile);
      expect(readResult.data.content).toBe(content);
    });

    it('should overwrite existing file', async () => {
      await fsWriteFile(testFile, 'Original content');
      
      const newContent = 'Updated content';
      const result = await writeFile(testFile, newContent);
      
      expect(result.success).toBe(true);
      
      const readResult = await readFile(testFile);
      expect(readResult.data.content).toBe(newContent);
    });

    it('should handle write errors gracefully', async () => {
      const invalidPath = '/invalid/path/file.txt';
      const result = await writeFile(invalidPath, 'content');
      
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe('listFiles', () => {
    beforeAll(async () => {
      // Create test files
      await fsWriteFile(join(testDir, 'file1.txt'), 'content1');
      await fsWriteFile(join(testDir, 'file2.js'), 'content2');
      await fsWriteFile(join(testDir, 'file3.ts'), 'content3');
      await mkdir(join(testDir, 'subdir'), { recursive: true });
    });

    afterAll(async () => {
      // Cleanup handled in main afterAll
    });

    it('should list all files in directory', async () => {
      const result = await listFiles(testDir);
      
      expect(result.success).toBe(true);
      expect(result.data.files.length).toBeGreaterThanOrEqual(3);
      expect(result.data.directory).toBe(testDir);
      expect(result.data.count).toBeGreaterThanOrEqual(3);
      
      // Check file details
      const file1 = result.data.files.find((f: any) => f.name === 'file1.txt');
      expect(file1).toBeDefined();
      expect(file1.isFile).toBe(true);
      expect(file1.isDirectory).toBe(false);
    });

    it('should filter files by pattern', async () => {
      const result = await listFiles(testDir, '*.txt');
      
      expect(result.success).toBe(true);
      expect(result.data.files.some((f: any) => f.name === 'file1.txt')).toBe(true);
      expect(result.data.files.some((f: any) => f.name === 'file2.js')).toBe(false);
    });

    it('should identify directories', async () => {
      const result = await listFiles(testDir);
      
      const subdir = result.data.files.find((f: any) => f.name === 'subdir');
      expect(subdir).toBeDefined();
      expect(subdir.isDirectory).toBe(true);
      expect(subdir.isFile).toBe(false);
    });

    it('should handle non-existent directory', async () => {
      const result = await listFiles('/nonexistent/directory');
      
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe('getCurrentDirectory', () => {
    it('should return current working directory', async () => {
      const result = await getCurrentDirectory();
      
      expect(result.success).toBe(true);
      expect(result.data.cwd).toBe(process.cwd());
    });
  });

  describe('executeBatchCommands', () => {
    it('should execute multiple commands successfully', async () => {
      const commands = [
        'echo "Command 1"',
        'echo "Command 2"',
        'echo "Command 3"'
      ];
      
      const result = await executeBatchCommands(commands, testDir);
      
      expect(result.success).toBe(true);
      expect(result.data.totalCommands).toBe(3);
      expect(result.data.successfulCommands).toBe(3);
      expect(result.data.failedCommands).toBe(0);
      expect(result.data.results).toHaveLength(3);
    });

    it('should stop on error by default', async () => {
      const commands = [
        'echo "Command 1"',
        'nonexistentcommand',
        'echo "Command 3"'
      ];
      
      const result = await executeBatchCommands(commands, testDir, true);
      
      expect(result.success).toBe(false);
      expect(result.data.results).toHaveLength(2); // Should stop after error
      expect(result.data.successfulCommands).toBe(1);
      expect(result.data.failedCommands).toBe(1);
    });

    it('should continue on error when stopOnError is false', async () => {
      const commands = [
        'echo "Command 1"',
        'nonexistentcommand',
        'echo "Command 3"'
      ];
      
      const result = await executeBatchCommands(commands, testDir, false);
      
      expect(result.data.results).toHaveLength(3); // Should execute all
      expect(result.data.successfulCommands).toBe(2);
      expect(result.data.failedCommands).toBe(1);
    });

    it('should use specified working directory', async () => {
      const commands = ['pwd'];
      
      const result = await executeBatchCommands(commands, testDir);
      
      expect(result.success).toBe(true);
      expect(result.data.results[0].data.stdout.trim()).toContain(testDir);
    });

    it('should handle empty command array', async () => {
      const result = await executeBatchCommands([]);
      
      expect(result.success).toBe(true);
      expect(result.data.totalCommands).toBe(0);
      expect(result.data.results).toHaveLength(0);
    });
  });

  describe('Security and Edge Cases', () => {
    it('should handle commands with special characters', async () => {
      const result = await executeBashCommand('echo "Test with $PATH and `whoami`"');
      
      expect(result.success).toBe(true);
    });

    it('should handle multi-line output', async () => {
      const result = await executeBashCommand('echo "Line 1\nLine 2\nLine 3"');
      
      expect(result.success).toBe(true);
      expect(result.data.stdout).toContain('Line 1');
      expect(result.data.stdout).toContain('Line 3');
    });

    it('should handle large output buffers', async () => {
      // Generate large output
      const result = await executeBashCommand('for i in {1..100}; do echo "Line $i"; done');
      
      expect(result.success).toBe(true);
      expect(result.data.stdout.split('\n').length).toBeGreaterThan(90);
    });
  });
});
