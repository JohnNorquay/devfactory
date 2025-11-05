import { MCPToolResult } from './types';

/**
 * Execute a bash command
 * 
 * Security considerations:
 * - Commands are executed in the server environment
 * - Be cautious with user input to prevent command injection
 * - Consider using a sandbox or restricted environment for production
 * 
 * @param command - The bash command to execute
 * @param cwd - Optional working directory (defaults to process.cwd())
 * @param timeout - Optional timeout in milliseconds (defaults to 30000ms)
 * @returns Promise<MCPToolResult> with stdout, stderr, and exit code
 */
export async function executeBashCommand(
  command: string,
  cwd?: string,
  timeout: number = 30000
): Promise<MCPToolResult> {
  try {
    // Import exec from child_process
    const { exec } = await import('child_process');
    const { promisify } = await import('util');
    const execAsync = promisify(exec);

    // Validate command - reject empty or suspicious commands
    if (!command || command.trim() === '') {
      return {
        success: false,
        error: 'Command cannot be empty'
      };
    }

    // Execute command with timeout
    const { stdout, stderr } = await execAsync(command, {
      cwd: cwd || process.cwd(),
      timeout,
      maxBuffer: 10 * 1024 * 1024 // 10MB buffer
    });

    return {
      success: true,
      data: {
        stdout: stdout.toString(),
        stderr: stderr.toString(),
        exitCode: 0,
        command,
        cwd: cwd || process.cwd()
      }
    };
  } catch (error: any) {
    // Handle timeout or execution errors
    return {
      success: false,
      error: error.message,
      data: {
        stdout: error.stdout?.toString() || '',
        stderr: error.stderr?.toString() || '',
        exitCode: error.code || 1,
        command,
        cwd: cwd || process.cwd()
      }
    };
  }
}

/**
 * Check if a file or directory exists
 * 
 * @param path - Path to check
 * @returns Promise<MCPToolResult> indicating if path exists
 */
export async function fileExists(path: string): Promise<MCPToolResult> {
  try {
    const { access } = await import('fs/promises');
    await access(path);
    return {
      success: true,
      data: { exists: true, path }
    };
  } catch (error: any) {
    if (error.code === 'ENOENT') {
      return {
        success: true,
        data: { exists: false, path }
      };
    }
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Read file contents
 * 
 * @param path - Path to the file
 * @returns Promise<MCPToolResult> with file content
 */
export async function readFile(path: string): Promise<MCPToolResult> {
  try {
    const { readFile } = await import('fs/promises');
    const content = await readFile(path, 'utf-8');
    return {
      success: true,
      data: { content, path }
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Write content to a file
 * 
 * @param path - Path to the file
 * @param content - Content to write
 * @returns Promise<MCPToolResult>
 */
export async function writeFile(
  path: string,
  content: string
): Promise<MCPToolResult> {
  try {
    const { writeFile } = await import('fs/promises');
    await writeFile(path, content, 'utf-8');
    return {
      success: true,
      data: { path, bytesWritten: content.length }
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * List files in a directory
 * 
 * @param directory - Directory path
 * @param pattern - Optional glob pattern (e.g., "*.ts")
 * @returns Promise<MCPToolResult> with file list
 */
export async function listFiles(
  directory: string,
  pattern?: string
): Promise<MCPToolResult> {
  try {
    const { readdir } = await import('fs/promises');
    const { stat } = await import('fs/promises');
    const path = await import('path');

    const files = await readdir(directory);
    
    // Get file details
    const fileDetails = await Promise.all(
      files.map(async (file) => {
        const filePath = path.join(directory, file);
        try {
          const stats = await stat(filePath);
          return {
            name: file,
            path: filePath,
            isDirectory: stats.isDirectory(),
            isFile: stats.isFile(),
            size: stats.size,
            modified: stats.mtime
          };
        } catch {
          return {
            name: file,
            path: filePath,
            isDirectory: false,
            isFile: false,
            size: 0,
            modified: null
          };
        }
      })
    );

    // Filter by pattern if provided
    let filteredFiles = fileDetails;
    if (pattern) {
      const minimatch = (await import('minimatch')).minimatch;
      filteredFiles = fileDetails.filter(f => minimatch(f.name, pattern));
    }

    return {
      success: true,
      data: {
        files: filteredFiles,
        directory,
        count: filteredFiles.length
      }
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Get current working directory
 * 
 * @returns Promise<MCPToolResult> with current directory
 */
export async function getCurrentDirectory(): Promise<MCPToolResult> {
  try {
    return {
      success: true,
      data: { cwd: process.cwd() }
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Execute multiple bash commands sequentially
 * 
 * @param commands - Array of commands to execute
 * @param cwd - Optional working directory
 * @param stopOnError - Stop execution if a command fails (default: true)
 * @returns Promise<MCPToolResult> with results from all commands
 */
export async function executeBatchCommands(
  commands: string[],
  cwd?: string,
  stopOnError: boolean = true
): Promise<MCPToolResult> {
  try {
    const results: any[] = [];
    
    for (const command of commands) {
      const result = await executeBashCommand(command, cwd);
      results.push({
        command,
        ...result
      });
      
      if (!result.success && stopOnError) {
        break;
      }
    }
    
    const allSuccessful = results.every(r => r.success);
    
    return {
      success: allSuccessful,
      data: {
        results,
        totalCommands: commands.length,
        successfulCommands: results.filter(r => r.success).length,
        failedCommands: results.filter(r => !r.success).length
      }
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message
    };
  }
}
