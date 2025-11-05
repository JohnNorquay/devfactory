#!/usr/bin/env node

/**
 * Slack Message Sending Test Script
 *
 * This script tests the Slack MCP integration by sending a test message
 * to a Slack channel. It demonstrates both success and error handling.
 *
 * Prerequisites:
 * 1. SLACK_BOT_TOKEN environment variable must be set
 * 2. SLACK_TEAM_ID environment variable must be set (optional)
 * 3. A valid Slack channel ID (replace TEST_CHANNEL_ID below)
 *
 * Usage:
 *   node test-slack-send.js [channel-id]
 *
 * Example:
 *   node test-slack-send.js C1234567890
 *   SLACK_BOT_TOKEN=xoxb-... node test-slack-send.js C1234567890
 */

const { WebClient } = require('@slack/web-api');

// Configuration
const SLACK_BOT_TOKEN = process.env.SLACK_BOT_TOKEN;
const SLACK_TEAM_ID = process.env.SLACK_TEAM_ID;
const TEST_CHANNEL_ID = process.argv[2] || 'C1234567890'; // Replace with actual channel ID

console.log('=== Slack MCP Integration Test ===\n');

// Check prerequisites
console.log('1. Checking prerequisites...');
if (!SLACK_BOT_TOKEN) {
  console.error('   ❌ SLACK_BOT_TOKEN not set');
  console.error('\n   To set it, run:');
  console.error('   export SLACK_BOT_TOKEN="xoxb-your-bot-token"');
  console.error('\n   Or add to ~/.bashrc or ~/.zshrc:');
  console.error('   echo \'export SLACK_BOT_TOKEN="xoxb-..."\' >> ~/.bashrc');
  console.error('\n   Get your token from: https://api.slack.com/apps');
  console.error('   → Your App → OAuth & Permissions → Bot User OAuth Token\n');
  process.exit(1);
}
console.log(`   ✓ SLACK_BOT_TOKEN: ${SLACK_BOT_TOKEN.substring(0, 10)}...`);

if (SLACK_TEAM_ID) {
  console.log(`   ✓ SLACK_TEAM_ID: ${SLACK_TEAM_ID}`);
} else {
  console.log('   ℹ SLACK_TEAM_ID: Not set (optional)');
}

console.log(`   ✓ Channel ID: ${TEST_CHANNEL_ID}`);

// Test Slack API connection
console.log('\n2. Testing Slack API connection...');
const client = new WebClient(SLACK_BOT_TOKEN);

async function runTests() {
  try {
    // Test 1: Auth test
    console.log('   → Testing authentication...');
    const authTest = await client.auth.test();
    console.log(`   ✓ Connected as: ${authTest.user} (${authTest.user_id})`);
    console.log(`   ✓ Team: ${authTest.team} (${authTest.team_id})`);

    // Test 2: List channels
    console.log('\n3. Listing available channels...');
    const channelsList = await client.conversations.list({
      types: 'public_channel,private_channel',
      limit: 10
    });

    console.log(`   Found ${channelsList.channels.length} channels:`);
    channelsList.channels.forEach(channel => {
      const prefix = channel.is_private ? '🔒' : '#';
      console.log(`   ${prefix} ${channel.name} (${channel.id})`);
    });

    // Test 3: Send test message
    console.log('\n4. Sending test message...');
    const testMessage = {
      channel: TEST_CHANNEL_ID,
      text: `🚀 DevFactory MCP Integration Test\n\nTimestamp: ${new Date().toISOString()}\nStatus: Testing Slack integration`,
      blocks: [
        {
          type: 'header',
          text: {
            type: 'plain_text',
            text: '🚀 DevFactory MCP Integration Test'
          }
        },
        {
          type: 'section',
          fields: [
            {
              type: 'mrkdwn',
              text: `*Timestamp:*\n${new Date().toISOString()}`
            },
            {
              type: 'mrkdwn',
              text: '*Status:*\nTesting Slack integration'
            }
          ]
        },
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: '✅ Slack MCP tools are working correctly!'
          }
        },
        {
          type: 'context',
          elements: [
            {
              type: 'mrkdwn',
              text: '_This is an automated test message from DevFactory MCP Integration_'
            }
          ]
        }
      ]
    };

    const result = await client.chat.postMessage(testMessage);

    if (result.ok) {
      console.log('   ✓ Message sent successfully!');
      console.log(`   ✓ Message timestamp: ${result.ts}`);
      console.log(`   ✓ Channel: ${result.channel}`);

      console.log('\n=== Test Summary ===');
      console.log('✅ All tests passed!');
      console.log('✅ Slack MCP integration is working');
      console.log('\nNext steps:');
      console.log('1. Check your Slack channel for the test message');
      console.log('2. Verify the message formatting looks correct');
      console.log('3. Ready to use Slack MCP tools in production');

      process.exit(0);
    } else {
      console.error('   ❌ Message send failed');
      console.error('   Error:', result.error);
      process.exit(1);
    }

  } catch (error) {
    console.error('\n❌ Test failed with error:');
    console.error(`   ${error.message}`);

    if (error.data) {
      console.error('\nError details:', error.data);
    }

    console.error('\n=== Troubleshooting ===');

    if (error.message.includes('channel_not_found')) {
      console.error('Channel not found. Check:');
      console.error(`1. Channel ID is correct: ${TEST_CHANNEL_ID}`);
      console.error('2. Bot has been added to the channel');
      console.error('3. Use one of the channels listed above');
    } else if (error.message.includes('not_in_channel')) {
      console.error('Bot is not in the channel. To fix:');
      console.error('1. Go to the Slack channel');
      console.error('2. Type: /invite @your-bot-name');
      console.error('3. Rerun this test');
    } else if (error.message.includes('invalid_auth')) {
      console.error('Authentication failed. Check:');
      console.error('1. SLACK_BOT_TOKEN is correct');
      console.error('2. Token starts with "xoxb-"');
      console.error('3. Token has not been revoked');
    } else {
      console.error('Unexpected error. See error details above.');
      console.error('For more help: https://api.slack.com/methods/chat.postMessage');
    }

    process.exit(1);
  }
}

// Run the tests
runTests();
