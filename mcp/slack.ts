import { WebClient } from '@slack/web-api';
import { MCPToolResult } from './types';

/**
 * Send a message to a Slack channel
 *
 * @param token - Slack bot token (xoxb-...)
 * @param channel - Channel ID or name (e.g., 'C1234567890' or '#general')
 * @param text - Message text (plain text or markdown)
 * @param blocks - Optional Block Kit blocks for rich formatting
 * @returns MCPToolResult with message timestamp and channel info
 */
export async function sendSlackMessage(
  token: string,
  channel: string,
  text: string,
  blocks?: any[]
): Promise<MCPToolResult> {
  try {
    const client = new WebClient(token);

    const result = await client.chat.postMessage({
      channel,
      text,
      blocks
    });

    return {
      success: true,
      data: {
        channel: result.channel,
        ts: result.ts,
        message: result.message
      }
    };
  } catch (error: any) {
    return {
      success: false,
      error: `Failed to send Slack message: ${error.message}`
    };
  }
}

/**
 * Send a direct message to a Slack user
 *
 * @param token - Slack bot token (xoxb-...)
 * @param userId - User ID (e.g., 'U1234567890')
 * @param text - Message text (plain text or markdown)
 * @param blocks - Optional Block Kit blocks for rich formatting
 * @returns MCPToolResult with message timestamp and channel info
 */
export async function sendSlackDM(
  token: string,
  userId: string,
  text: string,
  blocks?: any[]
): Promise<MCPToolResult> {
  try {
    const client = new WebClient(token);

    // Open a DM conversation with the user
    const conversation = await client.conversations.open({
      users: userId
    });

    if (!conversation.channel?.id) {
      return {
        success: false,
        error: 'Failed to open DM conversation with user'
      };
    }

    // Send the message to the DM channel
    const result = await client.chat.postMessage({
      channel: conversation.channel.id,
      text,
      blocks
    });

    return {
      success: true,
      data: {
        channel: result.channel,
        ts: result.ts,
        message: result.message
      }
    };
  } catch (error: any) {
    return {
      success: false,
      error: `Failed to send Slack DM: ${error.message}`
    };
  }
}

/**
 * Upload a file to a Slack channel
 *
 * @param token - Slack bot token (xoxb-...)
 * @param channels - Comma-separated channel IDs or names
 * @param content - File content (text or buffer)
 * @param filename - Name of the file
 * @param title - Optional title for the file
 * @param initialComment - Optional comment to add with the file
 * @returns MCPToolResult with file info
 */
export async function uploadSlackFile(
  token: string,
  channels: string,
  content: string,
  filename: string,
  title?: string,
  initialComment?: string
): Promise<MCPToolResult> {
  try {
    const client = new WebClient(token);

    const result = await client.files.uploadV2({
      channels,
      content,
      filename,
      title,
      initial_comment: initialComment
    });

    return {
      success: true,
      data: {
        file: result.file
      }
    };
  } catch (error: any) {
    return {
      success: false,
      error: `Failed to upload Slack file: ${error.message}`
    };
  }
}

/**
 * List all Slack channels that the bot has access to
 *
 * @param token - Slack bot token (xoxb-...)
 * @param types - Channel types to list (e.g., 'public_channel,private_channel')
 * @param limit - Maximum number of channels to return (default: 100)
 * @returns MCPToolResult with list of channels
 */
export async function listSlackChannels(
  token: string,
  types: string = 'public_channel,private_channel',
  limit: number = 100
): Promise<MCPToolResult> {
  try {
    const client = new WebClient(token);

    const result = await client.conversations.list({
      types,
      limit,
      exclude_archived: true
    });

    const channels = result.channels?.map(channel => ({
      id: channel.id,
      name: channel.name,
      is_private: channel.is_private,
      is_member: channel.is_member,
      num_members: channel.num_members
    }));

    return {
      success: true,
      data: {
        channels,
        count: channels?.length || 0
      }
    };
  } catch (error: any) {
    return {
      success: false,
      error: `Failed to list Slack channels: ${error.message}`
    };
  }
}

/**
 * Post a reply to a message thread in Slack
 *
 * @param token - Slack bot token (xoxb-...)
 * @param channel - Channel ID where the thread exists
 * @param threadTs - Timestamp of the parent message
 * @param text - Reply text (plain text or markdown)
 * @param blocks - Optional Block Kit blocks for rich formatting
 * @returns MCPToolResult with message timestamp
 */
export async function postThreadReply(
  token: string,
  channel: string,
  threadTs: string,
  text: string,
  blocks?: any[]
): Promise<MCPToolResult> {
  try {
    const client = new WebClient(token);

    const result = await client.chat.postMessage({
      channel,
      thread_ts: threadTs,
      text,
      blocks
    });

    return {
      success: true,
      data: {
        channel: result.channel,
        ts: result.ts,
        thread_ts: threadTs,
        message: result.message
      }
    };
  } catch (error: any) {
    return {
      success: false,
      error: `Failed to post thread reply: ${error.message}`
    };
  }
}
