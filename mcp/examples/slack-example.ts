/**
 * Slack MCP Tools - Usage Examples
 *
 * This file demonstrates how to use the Slack MCP tools for
 * sending messages, uploading files, and managing Slack communications.
 *
 * Prerequisites:
 * - Slack bot token (xoxb-...) in credentials.slack_bot_token
 * - Bot must be invited to channels you want to post to
 * - Required Slack bot scopes:
 *   - chat:write
 *   - channels:read
 *   - groups:read
 *   - im:read
 *   - im:write
 *   - files:write
 */

import { executeMCPTool } from '../tools';
import { Credentials } from '../../types/credentials';

// Example credentials (replace with actual values)
const credentials: Credentials = {
  anthropic_api_key: process.env.ANTHROPIC_API_KEY || '',
  github_token: process.env.GITHUB_TOKEN || '',
  github_repo: 'owner/repo',
  slack_bot_token: process.env.SLACK_BOT_TOKEN || 'xoxb-your-token-here',
  slack_team_id: process.env.SLACK_TEAM_ID || 'T1234567890'
};

/**
 * Example 1: Send a Simple Message to a Channel
 *
 * This is the most basic use case - sending a plain text message
 * to a Slack channel.
 */
async function example1_simpleMessage() {
  console.log('\n=== Example 1: Simple Message ===\n');

  const result = await executeMCPTool(
    'slack_send_message',
    {
      channel: '#general', // Can also use channel ID like 'C1234567890'
      text: 'Hello from DevFactory MCP! This is a test message.'
    },
    credentials
  );

  if (result.success) {
    console.log('Message sent successfully!');
    console.log('Channel:', result.data.channel);
    console.log('Timestamp:', result.data.ts);
  } else {
    console.error('Failed to send message:', result.error);
  }
}

/**
 * Example 2: Send a Formatted Message with Block Kit
 *
 * Slack Block Kit allows you to create rich, interactive messages
 * with headers, sections, images, buttons, and more.
 */
async function example2_formattedMessage() {
  console.log('\n=== Example 2: Formatted Message with Blocks ===\n');

  const blocks = [
    {
      type: 'header',
      text: {
        type: 'plain_text',
        text: 'DevFactory MCP Integration'
      }
    },
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: '*Status:* Deployment successful\n*Environment:* Production\n*Time:* ' + new Date().toISOString()
      }
    },
    {
      type: 'divider'
    },
    {
      type: 'section',
      fields: [
        {
          type: 'mrkdwn',
          text: '*Tasks Completed:*\n42'
        },
        {
          type: 'mrkdwn',
          text: '*Success Rate:*\n98.5%'
        }
      ]
    }
  ];

  const result = await executeMCPTool(
    'slack_send_message',
    {
      channel: '#devfactory-notifications',
      text: 'DevFactory MCP Integration Update', // Fallback text for notifications
      blocks: blocks
    },
    credentials
  );

  if (result.success) {
    console.log('Formatted message sent successfully!');
    console.log('Message data:', JSON.stringify(result.data, null, 2));
  } else {
    console.error('Failed to send formatted message:', result.error);
  }
}

/**
 * Example 3: Upload a File to Slack
 *
 * Upload files like logs, reports, or data exports to Slack channels.
 */
async function example3_uploadFile() {
  console.log('\n=== Example 3: Upload File ===\n');

  // Example: Upload a daily report as a text file
  const reportContent = `
DevFactory Daily Report
=======================
Date: ${new Date().toLocaleDateString()}

Summary:
- Tasks completed: 42
- PRs merged: 15
- Tests passing: 98.5%
- Code coverage: 87%

Top Contributors:
1. Claude AI - 25 commits
2. DevFactory Agent - 18 commits
3. Integration Bot - 12 commits

Next Steps:
- Deploy to production
- Update documentation
- Schedule team sync
  `.trim();

  const result = await executeMCPTool(
    'slack_upload_file',
    {
      channels: '#devfactory-reports', // Can be comma-separated: '#chan1,#chan2'
      content: reportContent,
      filename: `daily-report-${new Date().toISOString().split('T')[0]}.txt`,
      title: 'DevFactory Daily Report',
      initial_comment: 'Here is today\'s automated daily report from IntegrationDirector'
    },
    credentials
  );

  if (result.success) {
    console.log('File uploaded successfully!');
    console.log('File ID:', result.data.file?.id);
  } else {
    console.error('Failed to upload file:', result.error);
  }
}

/**
 * Example 4: IntegrationDirector Daily Report
 *
 * This is the main use case for IntegrationDirector - sending automated
 * daily reports to Slack with task summaries, statistics, and alerts.
 */
async function example4_integrationDirectorDailyReport() {
  console.log('\n=== Example 4: IntegrationDirector Daily Report ===\n');

  // Simulate fetching data from IntegrationDirector database
  // In production, this would query Supabase for actual task data
  const taskStats = {
    total: 127,
    completed: 89,
    inProgress: 23,
    pending: 15,
    completionRate: 70.1
  };

  const recentTasks = [
    { name: 'Deploy feature X', status: 'completed', assignee: 'Team A' },
    { name: 'Fix bug in API', status: 'completed', assignee: 'Team B' },
    { name: 'Update documentation', status: 'in_progress', assignee: 'Team C' }
  ];

  const alerts = [
    '2 tasks are overdue',
    '1 critical bug needs attention'
  ];

  // Build the Slack message with Block Kit
  const blocks = [
    {
      type: 'header',
      text: {
        type: 'plain_text',
        text: `IntegrationDirector Daily Report - ${new Date().toLocaleDateString()}`,
        emoji: true
      }
    },
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `:chart_with_upwards_trend: *Task Statistics*`
      }
    },
    {
      type: 'section',
      fields: [
        {
          type: 'mrkdwn',
          text: `*Total Tasks:*\n${taskStats.total}`
        },
        {
          type: 'mrkdwn',
          text: `*Completed:*\n${taskStats.completed} (${taskStats.completionRate}%)`
        },
        {
          type: 'mrkdwn',
          text: `*In Progress:*\n${taskStats.inProgress}`
        },
        {
          type: 'mrkdwn',
          text: `*Pending:*\n${taskStats.pending}`
        }
      ]
    },
    {
      type: 'divider'
    },
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: ':white_check_mark: *Recently Completed Tasks*\n' +
              recentTasks
                .filter(t => t.status === 'completed')
                .map(t => `• ${t.name} - _${t.assignee}_`)
                .join('\n')
      }
    },
    {
      type: 'divider'
    },
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: ':construction: *In Progress*\n' +
              recentTasks
                .filter(t => t.status === 'in_progress')
                .map(t => `• ${t.name} - _${t.assignee}_`)
                .join('\n')
      }
    }
  ];

  // Add alerts section if there are any alerts
  if (alerts.length > 0) {
    blocks.push(
      {
        type: 'divider'
      },
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: ':warning: *Alerts*\n' +
                alerts.map(a => `• ${a}`).join('\n')
        }
      }
    );
  }

  // Add footer with timestamp
  blocks.push(
    {
      type: 'context',
      elements: [
        {
          type: 'mrkdwn',
          text: `Generated by IntegrationDirector at ${new Date().toLocaleTimeString()}`
        }
      ]
    }
  );

  const result = await executeMCPTool(
    'slack_send_message',
    {
      channel: '#integrationdirector-reports',
      text: `IntegrationDirector Daily Report - ${new Date().toLocaleDateString()}`,
      blocks: blocks
    },
    credentials
  );

  if (result.success) {
    console.log('IntegrationDirector daily report sent successfully!');
    console.log('Channel:', result.data.channel);
    console.log('Message timestamp:', result.data.ts);
  } else {
    console.error('Failed to send daily report:', result.error);
  }
}

/**
 * Example 5: Send Direct Message to a User
 *
 * Send a DM to a specific Slack user (requires user ID).
 */
async function example5_directMessage() {
  console.log('\n=== Example 5: Direct Message ===\n');

  const result = await executeMCPTool(
    'slack_send_dm',
    {
      user_id: 'U1234567890', // Replace with actual user ID
      text: 'Hi! This is an automated message from DevFactory MCP.'
    },
    credentials
  );

  if (result.success) {
    console.log('DM sent successfully!');
  } else {
    console.error('Failed to send DM:', result.error);
  }
}

/**
 * Example 6: List All Accessible Channels
 *
 * Get a list of all channels the bot has access to.
 */
async function example6_listChannels() {
  console.log('\n=== Example 6: List Channels ===\n');

  const result = await executeMCPTool(
    'slack_list_channels',
    {
      types: 'public_channel,private_channel',
      limit: 50
    },
    credentials
  );

  if (result.success) {
    console.log(`Found ${result.data.count} channels:`);
    result.data.channels.forEach((channel: any) => {
      console.log(`- #${channel.name} (${channel.id}) - Members: ${channel.num_members}`);
    });
  } else {
    console.error('Failed to list channels:', result.error);
  }
}

/**
 * Example 7: Post a Thread Reply
 *
 * Reply to an existing message thread.
 */
async function example7_threadReply() {
  console.log('\n=== Example 7: Thread Reply ===\n');

  const result = await executeMCPTool(
    'slack_post_thread_reply',
    {
      channel: 'C1234567890', // Channel ID
      thread_ts: '1234567890.123456', // Timestamp of parent message
      text: 'This is a reply in the thread!'
    },
    credentials
  );

  if (result.success) {
    console.log('Thread reply posted successfully!');
    console.log('Reply timestamp:', result.data.ts);
  } else {
    console.error('Failed to post thread reply:', result.error);
  }
}

/**
 * Example 8: Error Handling and Retries
 *
 * Demonstrates proper error handling and retry logic.
 */
async function example8_errorHandling() {
  console.log('\n=== Example 8: Error Handling ===\n');

  const maxRetries = 3;
  let attempt = 0;

  while (attempt < maxRetries) {
    attempt++;
    console.log(`Attempt ${attempt} of ${maxRetries}...`);

    const result = await executeMCPTool(
      'slack_send_message',
      {
        channel: '#general',
        text: 'Testing error handling and retries'
      },
      credentials
    );

    if (result.success) {
      console.log('Message sent successfully on attempt', attempt);
      break;
    } else {
      console.error(`Attempt ${attempt} failed:`, result.error);

      if (attempt < maxRetries) {
        console.log('Retrying in 2 seconds...');
        await new Promise(resolve => setTimeout(resolve, 2000));
      } else {
        console.error('All retry attempts failed');
      }
    }
  }
}

// Run all examples
async function runAllExamples() {
  console.log('=================================================');
  console.log('Slack MCP Tools - Usage Examples');
  console.log('=================================================');

  try {
    await example1_simpleMessage();
    await example2_formattedMessage();
    await example3_uploadFile();
    await example4_integrationDirectorDailyReport();
    await example5_directMessage();
    await example6_listChannels();
    await example7_threadReply();
    await example8_errorHandling();
  } catch (error) {
    console.error('Error running examples:', error);
  }

  console.log('\n=================================================');
  console.log('All examples completed!');
  console.log('=================================================');
}

// Export functions for individual testing
export {
  example1_simpleMessage,
  example2_formattedMessage,
  example3_uploadFile,
  example4_integrationDirectorDailyReport,
  example5_directMessage,
  example6_listChannels,
  example7_threadReply,
  example8_errorHandling,
  runAllExamples
};

// Run if executed directly
if (require.main === module) {
  runAllExamples();
}
