import { Credentials } from '../types/credentials';
import { MCPTool, MCPToolResult } from './types';
import { getSupabaseClient } from '../db/supabase';
import { Octokit } from '@octokit/rest';
import {
  executeSupabaseSQL,
  readSupabaseSchema
} from './supabase';
import {
  readGitHubFile,
  createOrUpdateGitHubFile,
  createGitHubBranch,
  createGitHubPR,
  mergeGitHubPR,
  enableAutoMerge
} from './github';
import {
  readFile,
  writeFile,
  listFiles,
  fileExists
} from './filesystem';
import { executeBashCommand } from './bash';
import {
  sendSlackMessage,
  sendSlackDM,
  uploadSlackFile,
  listSlackChannels,
  postThreadReply
} from './slack';

export function getMCPTools(): MCPTool[] {
  return [
    // Supabase tools
    {
      name: 'supabase_execute_sql',
      description: 'Execute SQL query on Supabase database',
      input_schema: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description: 'SQL query to execute'
          }
        },
        required: ['query']
      }
    },
    {
      name: 'supabase_read_schema',
      description: 'Read current database schema from Supabase',
      input_schema: {
        type: 'object',
        properties: {}
      }
    },

    // GitHub tools
    {
      name: 'github_read_file',
      description: 'Read file from GitHub repository',
      input_schema: {
        type: 'object',
        properties: {
          path: { type: 'string', description: 'File path in repository' },
          branch: { type: 'string', description: 'Branch name (default: main)' }
        },
        required: ['path']
      }
    },
    {
      name: 'github_create_file',
      description: 'Create or update file in GitHub repository',
      input_schema: {
        type: 'object',
        properties: {
          path: { type: 'string', description: 'File path in repository' },
          content: { type: 'string', description: 'File content' },
          message: { type: 'string', description: 'Commit message' },
          branch: { type: 'string', description: 'Branch name' },
          sha: { type: 'string', description: 'File SHA if updating' }
        },
        required: ['path', 'content', 'message', 'branch']
      }
    },
    {
      name: 'github_create_branch',
      description: 'Create a new branch in GitHub repository',
      input_schema: {
        type: 'object',
        properties: {
          branch_name: { type: 'string', description: 'New branch name' },
          from_branch: { type: 'string', description: 'Base branch (default: main)' }
        },
        required: ['branch_name']
      }
    },
    {
      name: 'github_create_pr',
      description: 'Create pull request in GitHub',
      input_schema: {
        type: 'object',
        properties: {
          title: { type: 'string', description: 'PR title' },
          body: { type: 'string', description: 'PR description' },
          head: { type: 'string', description: 'Source branch' },
          base: { type: 'string', description: 'Target branch (default: main)' }
        },
        required: ['title', 'head']
      }
    },
    {
      name: 'github_enable_auto_merge',
      description: 'Enable auto-merge on a pull request. PR will automatically merge when all checks pass. IMPORTANT: Call this after creating a PR to enable automatic merging when CI passes.',
      input_schema: {
        type: 'object',
        properties: {
          pull_number: { type: 'number', description: 'PR number to enable auto-merge on' },
          merge_method: {
            type: 'string',
            description: 'Merge method: MERGE, SQUASH, or REBASE (default: SQUASH)',
            enum: ['MERGE', 'SQUASH', 'REBASE']
          }
        },
        required: ['pull_number']
      }
    },
    {
      name: 'github_merge_pr',
      description: 'Merge a pull request in GitHub. Checks if PR is open and mergeable before merging.',
      input_schema: {
        type: 'object',
        properties: {
          pull_number: { type: 'number', description: 'PR number to merge' },
          merge_method: {
            type: 'string',
            description: 'Merge method: merge, squash, or rebase (default: squash)',
            enum: ['merge', 'squash', 'rebase']
          }
        },
        required: ['pull_number']
      }
    },

    // Filesystem tools
    {
      name: 'filesystem_read_file',
      description: 'Read a file from the local filesystem',
      input_schema: {
        type: 'object',
        properties: {
          path: { type: 'string', description: 'File path (absolute or relative)' }
        },
        required: ['path']
      }
    },
    {
      name: 'filesystem_write_file',
      description: 'Write content to a file on the local filesystem',
      input_schema: {
        type: 'object',
        properties: {
          path: { type: 'string', description: 'File path (absolute or relative)' },
          content: { type: 'string', description: 'Content to write' }
        },
        required: ['path', 'content']
      }
    },
    {
      name: 'filesystem_list_files',
      description: 'List files in a directory',
      input_schema: {
        type: 'object',
        properties: {
          directory: { type: 'string', description: 'Directory path' },
          pattern: { type: 'string', description: 'Optional wildcard pattern (e.g., *.ts)' }
        },
        required: ['directory']
      }
    },
    {
      name: 'filesystem_file_exists',
      description: 'Check if a file or directory exists',
      input_schema: {
        type: 'object',
        properties: {
          path: { type: 'string', description: 'File or directory path' }
        },
        required: ['path']
      }
    },

    // Bash tools
    {
      name: 'bash_execute',
      description: 'Execute a bash command. Use for running tests, building, installing packages, etc.',
      input_schema: {
        type: 'object',
        properties: {
          command: { type: 'string', description: 'Bash command to execute' },
          cwd: { type: 'string', description: 'Working directory (optional)' }
        },
        required: ['command']
      }
    },

    // Slack tools
    {
      name: 'slack_send_message',
      description: 'Send message to Slack channel with optional formatting blocks',
      input_schema: {
        type: 'object',
        properties: {
          channel: { type: 'string', description: 'Channel ID or name (e.g., C1234567890 or #general)' },
          text: { type: 'string', description: 'Message text (plain text or markdown)' },
          blocks: { type: 'array', description: 'Optional Block Kit blocks for rich formatting' }
        },
        required: ['channel', 'text']
      }
    },
    {
      name: 'slack_send_dm',
      description: 'Send direct message to a Slack user',
      input_schema: {
        type: 'object',
        properties: {
          user_id: { type: 'string', description: 'User ID (e.g., U1234567890)' },
          text: { type: 'string', description: 'Message text (plain text or markdown)' },
          blocks: { type: 'array', description: 'Optional Block Kit blocks for rich formatting' }
        },
        required: ['user_id', 'text']
      }
    },
    {
      name: 'slack_upload_file',
      description: 'Upload a file to Slack channel(s)',
      input_schema: {
        type: 'object',
        properties: {
          channels: { type: 'string', description: 'Comma-separated channel IDs or names' },
          content: { type: 'string', description: 'File content (text or buffer)' },
          filename: { type: 'string', description: 'Name of the file' },
          title: { type: 'string', description: 'Optional title for the file' },
          initial_comment: { type: 'string', description: 'Optional comment to add with the file' }
        },
        required: ['channels', 'content', 'filename']
      }
    },
    {
      name: 'slack_list_channels',
      description: 'List all Slack channels that the bot has access to',
      input_schema: {
        type: 'object',
        properties: {
          types: { type: 'string', description: 'Channel types to list (default: public_channel,private_channel)' },
          limit: { type: 'number', description: 'Maximum number of channels to return (default: 100)' }
        }
      }
    },
    {
      name: 'slack_post_thread_reply',
      description: 'Post a reply to a message thread in Slack',
      input_schema: {
        type: 'object',
        properties: {
          channel: { type: 'string', description: 'Channel ID where the thread exists' },
          thread_ts: { type: 'string', description: 'Timestamp of the parent message' },
          text: { type: 'string', description: 'Reply text (plain text or markdown)' },
          blocks: { type: 'array', description: 'Optional Block Kit blocks for rich formatting' }
        },
        required: ['channel', 'thread_ts', 'text']
      }
    }
  ];
}

export async function executeMCPTool(
  toolName: string,
  input: any,
  credentials: Credentials
): Promise<MCPToolResult> {
  // TODO: Implement system Supabase client for frontend
  // Currently credentials no longer store Supabase URLs - use environment variables instead
  const supabaseUrl = process.env.NEXT_PUBLIC_SYSTEM_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SYSTEM_SUPABASE_KEY;

  let supabase;
  if (supabaseUrl && supabaseKey) {
    supabase = getSupabaseClient(supabaseUrl, supabaseKey);
  }

  const [owner, repo] = credentials.github_repo.split('/');
  const octokit = new Octokit({ auth: credentials.github_token });

  // Execute Supabase tools
  if (toolName === 'supabase_execute_sql') {
    if (!supabase) {
      return {
        success: false,
        error: 'Supabase tools are not available - system Supabase not configured. ' +
               'Set NEXT_PUBLIC_SYSTEM_SUPABASE_URL and NEXT_PUBLIC_SYSTEM_SUPABASE_KEY environment variables.'
      };
    }
    return executeSupabaseSQL(supabase, input.query);
  }

  if (toolName === 'supabase_read_schema') {
    if (!supabase) {
      return {
        success: false,
        error: 'Supabase tools are not available - system Supabase not configured. ' +
               'Set NEXT_PUBLIC_SYSTEM_SUPABASE_URL and NEXT_PUBLIC_SYSTEM_SUPABASE_KEY environment variables.'
      };
    }
    return readSupabaseSchema(supabase);
  }

  // Execute GitHub tools
  if (toolName === 'github_read_file') {
    return readGitHubFile(octokit, owner, repo, input.path, input.branch || 'main');
  }

  if (toolName === 'github_create_file') {
    return createOrUpdateGitHubFile(
      octokit,
      owner,
      repo,
      input.path,
      input.content,
      input.message,
      input.branch,
      input.sha
    );
  }

  if (toolName === 'github_create_branch') {
    return createGitHubBranch(
      octokit,
      owner,
      repo,
      input.branch_name,
      input.from_branch || 'main'
    );
  }

  if (toolName === 'github_create_pr') {
    return createGitHubPR(
      octokit,
      owner,
      repo,
      input.title,
      input.head,
      input.base || 'main',
      input.body
    );
  }

  if (toolName === 'github_enable_auto_merge') {
    return enableAutoMerge(
      octokit,
      owner,
      repo,
      input.pull_number,
      input.merge_method || 'SQUASH'
    );
  }

  if (toolName === 'github_merge_pr') {
    return mergeGitHubPR(
      octokit,
      owner,
      repo,
      input.pull_number,
      input.merge_method || 'squash'
    );
  }

  // Execute Filesystem tools
  if (toolName === 'filesystem_read_file') {
    return readFile(input.path);
  }

  if (toolName === 'filesystem_write_file') {
    return writeFile(input.path, input.content);
  }

  if (toolName === 'filesystem_list_files') {
    return listFiles(input.directory, input.pattern);
  }

  if (toolName === 'filesystem_file_exists') {
    return fileExists(input.path);
  }

  // Execute Bash tools
  if (toolName === 'bash_execute') {
    return executeBashCommand(input.command, input.cwd);
  }

  // Execute Slack tools
  if (toolName === 'slack_send_message') {
    if (!credentials.slack_bot_token) {
      return {
        success: false,
        error: 'Slack bot token is required. Set slack_bot_token in credentials.'
      };
    }
    return sendSlackMessage(
      credentials.slack_bot_token,
      input.channel,
      input.text,
      input.blocks
    );
  }

  if (toolName === 'slack_send_dm') {
    if (!credentials.slack_bot_token) {
      return {
        success: false,
        error: 'Slack bot token is required. Set slack_bot_token in credentials.'
      };
    }
    return sendSlackDM(
      credentials.slack_bot_token,
      input.user_id,
      input.text,
      input.blocks
    );
  }

  if (toolName === 'slack_upload_file') {
    if (!credentials.slack_bot_token) {
      return {
        success: false,
        error: 'Slack bot token is required. Set slack_bot_token in credentials.'
      };
    }
    return uploadSlackFile(
      credentials.slack_bot_token,
      input.channels,
      input.content,
      input.filename,
      input.title,
      input.initial_comment
    );
  }

  if (toolName === 'slack_list_channels') {
    if (!credentials.slack_bot_token) {
      return {
        success: false,
        error: 'Slack bot token is required. Set slack_bot_token in credentials.'
      };
    }
    return listSlackChannels(
      credentials.slack_bot_token,
      input.types,
      input.limit
    );
  }

  if (toolName === 'slack_post_thread_reply') {
    if (!credentials.slack_bot_token) {
      return {
        success: false,
        error: 'Slack bot token is required. Set slack_bot_token in credentials.'
      };
    }
    return postThreadReply(
      credentials.slack_bot_token,
      input.channel,
      input.thread_ts,
      input.text,
      input.blocks
    );
  }

  return { success: false, error: `Unknown tool: ${toolName}` };
}
