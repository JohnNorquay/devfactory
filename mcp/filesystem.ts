import fs from 'fs/promises';
import path from 'path';
import { MCPToolResult } from './types';

/**
 * Read a file from the filesystem
 * @param filePath - Absolute or relative path to file
 * @returns File content
 */
export async function readFile(filePath: string): Promise<MCPToolResult> {
  try {
    const content = await fs.readFile(filePath, 'utf-8');
    return {
      success: true,
      data: { content, path: filePath }
    };
  } catch (error: any) {
    return {
      success: false,
      error: `Failed to read file: ${error.message}`
    };
  }
}

/**
 * Write content to a file
 * @param filePath - Path to file
 * @param content - Content to write
 * @returns Success/failure
 */
export async function writeFile(
  filePath: string,
  content: string
): Promise<MCPToolResult> {
  try {
    // Ensure directory exists
    const dir = path.dirname(filePath);
    await fs.mkdir(dir, { recursive: true });

    await fs.writeFile(filePath, content, 'utf-8');
    return {
      success: true,
      data: { path: filePath, bytesWritten: Buffer.byteLength(content, 'utf-8') }
    };
  } catch (error: any) {
    return {
      success: false,
      error: `Failed to write file: ${error.message}`
    };
  }
}

/**
 * List files in a directory
 * @param directory - Directory path
 * @param pattern - Optional glob pattern (basic wildcard support)
 * @returns List of files
 */
export async function listFiles(
  directory: string,
  pattern?: string
): Promise<MCPToolResult> {
  try {
    const files = await fs.readdir(directory, { withFileTypes: true });

    let fileList = files.map(f => ({
      name: f.name,
      isDirectory: f.isDirectory(),
      isFile: f.isFile(),
      path: path.join(directory, f.name)
    }));

    // Basic pattern matching (simple wildcard support)
    if (pattern) {
      const regex = new RegExp(
        '^' + pattern.replace(/\*/g, '.*').replace(/\?/g, '.') + '$'
      );
      fileList = fileList.filter(f => regex.test(f.name));
    }

    return {
      success: true,
      data: { files: fileList, directory, count: fileList.length }
    };
  } catch (error: any) {
    return {
      success: false,
      error: `Failed to list files: ${error.message}`
    };
  }
}

/**
 * Check if a file exists
 * @param filePath - Path to file
 * @returns Whether file exists
 */
export async function fileExists(filePath: string): Promise<MCPToolResult> {
  try {
    await fs.access(filePath);
    const stats = await fs.stat(filePath);
    return {
      success: true,
      data: {
        exists: true,
        isFile: stats.isFile(),
        isDirectory: stats.isDirectory(),
        size: stats.size,
        path: filePath
      }
    };
  } catch (error: any) {
    if (error.code === 'ENOENT') {
      return {
        success: true,
        data: { exists: false, path: filePath }
      };
    }
    return {
      success: false,
      error: `Failed to check file existence: ${error.message}`
    };
  }
}
