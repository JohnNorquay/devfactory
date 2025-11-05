/**
 * Integration Examples: Multi-Tool MCP Workflows
 *
 * This file demonstrates how to combine multiple MCP tools to create
 * powerful automated workflows. These examples show real-world use cases
 * for DevFactory projects.
 *
 * Available Tools:
 * - Supabase (2 tools): Database operations
 * - GitHub (6 tools): Version control and PRs
 * - Filesystem (4 tools): Local file operations
 * - Bash (1 tool): Command execution
 * - Slack (5 tools): Team communication
 */

import { executeMCPTool } from '../tools';
import { Credentials } from '../types';

/**
 * Setup credentials from environment variables
 */
const credentials: Credentials = {
  anthropic_api_key: process.env.ANTHROPIC_API_KEY!,
  github_token: process.env.GITHUB_TOKEN!,
  github_repo: process.env.GITHUB_REPO || 'username/repo',
  supabase_url: process.env.SUPABASE_URL,
  supabase_service_key: process.env.SUPABASE_SERVICE_KEY,
  slack_bot_token: process.env.SLACK_BOT_TOKEN,
  slack_team_id: process.env.SLACK_TEAM_ID
};

/**
 * WORKFLOW 1: GitHub + Slack
 * Create a pull request and notify the team on Slack
 *
 * Use case: Automated PR creation with team notification
 * Tools used: github_create_branch, github_create_file, github_create_pr, slack_send_message
 */
export async function createPRAndNotify() {
  console.log('🔄 Workflow 1: Create PR and Notify Team\n');

  try {
    // Step 1: Create new branch
    console.log('Creating branch...');
    const branch = await executeMCPTool(
      'github_create_branch',
      {
        branch: 'feature/add-user-profile',
        from_branch: 'main'
      },
      credentials
    );

    if (!branch.success) {
      throw new Error(`Failed to create branch: ${branch.error}`);
    }
    console.log('✓ Branch created: feature/add-user-profile');

    // Step 2: Create implementation file
    console.log('Creating file...');
    await executeMCPTool(
      'github_create_file',
      {
        path: 'src/components/UserProfile.tsx',
        content: `import React from 'react';

export function UserProfile({ user }) {
  return (
    <div className="user-profile">
      <h2>{user.name}</h2>
      <p>{user.email}</p>
    </div>
  );
}`,
        message: 'Add UserProfile component',
        branch: 'feature/add-user-profile'
      },
      credentials
    );
    console.log('✓ File created');

    // Step 3: Create pull request
    console.log('Creating PR...');
    const pr = await executeMCPTool(
      'github_create_pr',
      {
        title: 'Add User Profile Component',
        body: `## Summary
This PR adds a new UserProfile component to display user information.

## Changes
- Added UserProfile.tsx component
- Displays user name and email

## Testing
- [ ] Component renders correctly
- [ ] Props are properly typed
- [ ] Styling matches design system`,
        head: 'feature/add-user-profile',
        base: 'main'
      },
      credentials
    );

    if (!pr.success) {
      throw new Error(`Failed to create PR: ${pr.error}`);
    }
    console.log(`✓ PR created: #${pr.data.number}`);

    // Step 4: Notify team on Slack
    console.log('Sending Slack notification...');
    await executeMCPTool(
      'slack_send_message',
      {
        channel: '#engineering',
        text: `New PR ready for review: ${pr.data.url}`,
        blocks: [
          {
            type: 'header',
            text: {
              type: 'plain_text',
              text: '🔔 New Pull Request'
            }
          },
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `*<${pr.data.url}|#${pr.data.number}: Add User Profile Component>*\n\nThis PR adds a new UserProfile component to display user information.`
            }
          },
          {
            type: 'section',
            fields: [
              {
                type: 'mrkdwn',
                text: '*Branch:*\nfeature/add-user-profile'
              },
              {
                type: 'mrkdwn',
                text: '*Status:*\n✨ Ready for review'
              }
            ]
          },
          {
            type: 'actions',
            elements: [
              {
                type: 'button',
                text: {
                  type: 'plain_text',
                  text: 'View PR'
                },
                url: pr.data.url,
                style: 'primary'
              }
            ]
          }
        ]
      },
      credentials
    );
    console.log('✓ Team notified on Slack');

    console.log('\n✅ Workflow 1 complete!\n');
    return pr.data;
  } catch (error) {
    console.error('❌ Workflow 1 failed:', error.message);
    throw error;
  }
}

/**
 * WORKFLOW 2: Bash + Slack
 * Run tests and report results to Slack
 *
 * Use case: CI/CD notification system
 * Tools used: bash_execute, slack_send_message
 */
export async function runTestsAndReport() {
  console.log('🔄 Workflow 2: Run Tests and Report Results\n');

  try {
    // Step 1: Run tests with JSON output
    console.log('Running tests...');
    const testResult = await executeMCPTool(
      'bash_execute',
      {
        command: 'npm test -- --reporter json --silent',
        timeout: 120000  // 2 minute timeout
      },
      credentials
    );

    // Step 2: Parse test results
    let results;
    try {
      results = JSON.parse(testResult.data.stdout);
    } catch (e) {
      // Fallback if JSON parsing fails
      results = {
        numPassedTests: 0,
        numFailedTests: testResult.data.exitCode === 0 ? 0 : 1,
        numTotalTests: 1,
        testResults: [{ perfStats: { runtime: 0 } }]
      };
    }

    const passed = results.numPassedTests;
    const failed = results.numFailedTests;
    const total = results.numTotalTests;
    const duration = results.testResults[0]?.perfStats?.runtime || 0;

    console.log(`Tests: ${passed} passed, ${failed} failed, ${total} total`);

    // Step 3: Determine status
    const allPassed = failed === 0;
    const emoji = allPassed ? '✅' : '❌';
    const status = allPassed ? 'All tests passed!' : `${failed} test(s) failed`;
    const color = allPassed ? '#36a64f' : '#ff0000';

    // Step 4: Send report to Slack
    console.log('Sending report to Slack...');
    await executeMCPTool(
      'slack_send_message',
      {
        channel: '#ci-notifications',
        text: `${emoji} Test Results: ${status}`,
        blocks: [
          {
            type: 'header',
            text: {
              type: 'plain_text',
              text: `${emoji} Test Suite Results`
            }
          },
          {
            type: 'section',
            fields: [
              {
                type: 'mrkdwn',
                text: `*Total Tests:*\n${total}`
              },
              {
                type: 'mrkdwn',
                text: `*Passed:*\n✅ ${passed}`
              },
              {
                type: 'mrkdwn',
                text: `*Failed:*\n❌ ${failed}`
              },
              {
                type: 'mrkdwn',
                text: `*Duration:*\n${(duration / 1000).toFixed(2)}s`
              }
            ]
          },
          {
            type: 'context',
            elements: [
              {
                type: 'mrkdwn',
                text: `Run at ${new Date().toLocaleString()}`
              }
            ]
          }
        ]
      },
      credentials
    );
    console.log('✓ Report sent to Slack');

    console.log('\n✅ Workflow 2 complete!\n');
    return { passed, failed, total };
  } catch (error) {
    console.error('❌ Workflow 2 failed:', error.message);

    // Send failure notification
    await executeMCPTool(
      'slack_send_message',
      {
        channel: '#ci-notifications',
        text: '❌ Test execution failed',
        blocks: [
          {
            type: 'header',
            text: {
              type: 'plain_text',
              text: '❌ Test Execution Failed'
            }
          },
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `Error: ${error.message}`
            }
          }
        ]
      },
      credentials
    );

    throw error;
  }
}

/**
 * WORKFLOW 3: Supabase + Slack
 * Query database and send report to Slack
 *
 * Use case: Daily metrics reporting
 * Tools used: supabase_execute_sql, slack_send_message
 */
export async function databaseMetricsReport() {
  console.log('🔄 Workflow 3: Database Metrics Report\n');

  try {
    // Step 1: Query user statistics
    console.log('Querying user statistics...');
    const userStats = await executeMCPTool(
      'supabase_execute_sql',
      {
        query: `
          SELECT
            COUNT(*) as total_users,
            COUNT(CASE WHEN created_at > NOW() - INTERVAL '24 hours' THEN 1 END) as new_today,
            COUNT(CASE WHEN last_login > NOW() - INTERVAL '7 days' THEN 1 END) as active_week,
            COUNT(CASE WHEN last_login > NOW() - INTERVAL '30 days' THEN 1 END) as active_month
          FROM users
        `
      },
      credentials
    );

    if (!userStats.success) {
      throw new Error(`Failed to query user stats: ${userStats.error}`);
    }

    const users = userStats.data[0];
    console.log(`✓ Users: ${users.total_users} total, ${users.new_today} new today`);

    // Step 2: Query revenue statistics
    console.log('Querying revenue statistics...');
    const revenueStats = await executeMCPTool(
      'supabase_execute_sql',
      {
        query: `
          SELECT
            COALESCE(SUM(amount), 0) as total_revenue,
            COUNT(*) as total_transactions,
            COALESCE(AVG(amount), 0) as avg_transaction
          FROM transactions
          WHERE created_at > NOW() - INTERVAL '24 hours'
        `
      },
      credentials
    );

    if (!revenueStats.success) {
      throw new Error(`Failed to query revenue stats: ${revenueStats.error}`);
    }

    const revenue = revenueStats.data[0];
    console.log(`✓ Revenue: $${revenue.total_revenue} from ${revenue.total_transactions} transactions`);

    // Step 3: Send metrics report to Slack
    console.log('Sending metrics report...');
    const today = new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    await executeMCPTool(
      'slack_send_message',
      {
        channel: '#daily-metrics',
        text: `Daily Metrics Report - ${today}`,
        blocks: [
          {
            type: 'header',
            text: {
              type: 'plain_text',
              text: `📊 Daily Metrics Report - ${today}`
            }
          },
          {
            type: 'divider'
          },
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: '*👥 User Metrics*'
            }
          },
          {
            type: 'section',
            fields: [
              {
                type: 'mrkdwn',
                text: `*Total Users:*\n${users.total_users.toLocaleString()}`
              },
              {
                type: 'mrkdwn',
                text: `*New Today:*\n${users.new_today} users`
              },
              {
                type: 'mrkdwn',
                text: `*Active (7d):*\n${users.active_week.toLocaleString()}`
              },
              {
                type: 'mrkdwn',
                text: `*Active (30d):*\n${users.active_month.toLocaleString()}`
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
              text: '*💰 Revenue (24h)*'
            }
          },
          {
            type: 'section',
            fields: [
              {
                type: 'mrkdwn',
                text: `*Total Revenue:*\n$${revenue.total_revenue.toFixed(2)}`
              },
              {
                type: 'mrkdwn',
                text: `*Transactions:*\n${revenue.total_transactions}`
              },
              {
                type: 'mrkdwn',
                text: `*Avg Transaction:*\n$${revenue.avg_transaction.toFixed(2)}`
              },
              {
                type: 'mrkdwn',
                text: `*Status:*\n${revenue.total_revenue > 0 ? '✅ Active' : '⚠️ No revenue'}`
              }
            ]
          },
          {
            type: 'context',
            elements: [
              {
                type: 'mrkdwn',
                text: `Generated at ${new Date().toLocaleTimeString()}`
              }
            ]
          }
        ]
      },
      credentials
    );
    console.log('✓ Metrics report sent');

    console.log('\n✅ Workflow 3 complete!\n');
    return { users, revenue };
  } catch (error) {
    console.error('❌ Workflow 3 failed:', error.message);
    throw error;
  }
}

/**
 * WORKFLOW 4: Full IntegrationDirector Daily Report
 * Complete daily report combining git, tests, specs, and metrics
 *
 * Use case: Comprehensive project status update
 * Tools used: bash_execute, filesystem_list_files, slack_send_message
 */
export async function integrationDirectorDailyReport() {
  console.log('🔄 Workflow 4: IntegrationDirector Daily Report\n');

  try {
    const today = new Date().toISOString().split('T')[0];

    // Step 1: Get git statistics
    console.log('Gathering git statistics...');
    const [commits, filesChanged, authors] = await Promise.all([
      executeMCPTool('bash_execute', {
        command: 'git log --since="24 hours ago" --oneline | wc -l'
      }, credentials),
      executeMCPTool('bash_execute', {
        command: 'git diff --name-only HEAD@{1.day.ago}..HEAD | wc -l'
      }, credentials),
      executeMCPTool('bash_execute', {
        command: 'git log --since="24 hours ago" --format="%an" | sort -u | wc -l'
      }, credentials)
    ]);

    const gitStats = {
      commits: parseInt(commits.data.stdout.trim()) || 0,
      files: parseInt(filesChanged.data.stdout.trim()) || 0,
      authors: parseInt(authors.data.stdout.trim()) || 0
    };
    console.log(`✓ Git: ${gitStats.commits} commits, ${gitStats.files} files, ${gitStats.authors} contributors`);

    // Step 2: Run tests
    console.log('Running tests...');
    const testResult = await executeMCPTool('bash_execute', {
      command: 'npm test -- --reporter json --silent || true',
      timeout: 120000
    }, credentials);

    let testStats = { passed: 0, failed: 0, total: 0 };
    try {
      const results = JSON.parse(testResult.data.stdout);
      testStats = {
        passed: results.numPassedTests || 0,
        failed: results.numFailedTests || 0,
        total: results.numTotalTests || 0
      };
    } catch (e) {
      console.log('⚠️ Could not parse test results');
    }
    console.log(`✓ Tests: ${testStats.passed}/${testStats.total} passed`);

    // Step 3: Get active specifications
    console.log('Checking active specifications...');
    const specs = await executeMCPTool('filesystem_list_files', {
      path: '.devfactory/specs',
      pattern: '*',
      recursive: false
    }, credentials);

    const activeSpecs = specs.success
      ? specs.data.files.filter(s => /^\d{4}-\d{2}-\d{2}/.test(s))
      : [];
    console.log(`✓ Specs: ${activeSpecs.length} active`);

    // Step 4: Calculate build status
    const buildHealthy = testStats.failed === 0 && gitStats.commits > 0;
    const healthEmoji = buildHealthy ? '🟢' : testStats.failed > 0 ? '🔴' : '🟡';

    // Step 5: Send comprehensive report
    console.log('Sending daily report...');
    await executeMCPTool('slack_send_message', {
      channel: '#integration-director',
      text: `IntegrationDirector Daily Report - ${today}`,
      blocks: [
        {
          type: 'header',
          text: {
            type: 'plain_text',
            text: `📋 IntegrationDirector Daily Report`
          }
        },
        {
          type: 'context',
          elements: [
            {
              type: 'mrkdwn',
              text: `${today} | Build Status: ${healthEmoji} ${buildHealthy ? 'Healthy' : 'Issues Detected'}`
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
            text: '*📊 Summary*'
          }
        },
        {
          type: 'section',
          fields: [
            {
              type: 'mrkdwn',
              text: `*Commits:*\n${gitStats.commits}`
            },
            {
              type: 'mrkdwn',
              text: `*Files Modified:*\n${gitStats.files}`
            },
            {
              type: 'mrkdwn',
              text: `*Contributors:*\n${gitStats.authors}`
            },
            {
              type: 'mrkdwn',
              text: `*Active Specs:*\n${activeSpecs.length}`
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
            text: '*🧪 Test Results*'
          }
        },
        {
          type: 'section',
          fields: [
            {
              type: 'mrkdwn',
              text: `*Total Tests:*\n${testStats.total}`
            },
            {
              type: 'mrkdwn',
              text: `*Passed:*\n✅ ${testStats.passed}`
            },
            {
              type: 'mrkdwn',
              text: `*Failed:*\n${testStats.failed > 0 ? '❌' : '✅'} ${testStats.failed}`
            },
            {
              type: 'mrkdwn',
              text: `*Pass Rate:*\n${testStats.total > 0 ? ((testStats.passed / testStats.total) * 100).toFixed(1) : 0}%`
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
            text: `*📝 Active Specifications* (${activeSpecs.length})`
          }
        },
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: activeSpecs.length > 0
              ? activeSpecs.slice(0, 10).map(s => `• ${s}`).join('\n')
              : '_No active specifications_'
          }
        },
        {
          type: 'divider'
        },
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `*🎯 Next Steps*\n${gitStats.commits === 0
              ? '• No commits today - consider pushing pending work\n'
              : ''}${testStats.failed > 0
              ? `• Fix ${testStats.failed} failing test(s)\n`
              : ''}${activeSpecs.length > 5
              ? '• Review and close completed specifications\n'
              : ''}${gitStats.commits > 0 && testStats.failed === 0
              ? '• Keep up the great work! 🎉\n'
              : ''}`
          }
        },
        {
          type: 'context',
          elements: [
            {
              type: 'mrkdwn',
              text: `Report generated at ${new Date().toLocaleTimeString()} | Automated by DevFactory MCP`
            }
          ]
        }
      ]
    }, credentials);
    console.log('✓ Daily report sent');

    console.log('\n✅ Workflow 4 complete!\n');
    return { gitStats, testStats, activeSpecs };
  } catch (error) {
    console.error('❌ Workflow 4 failed:', error.message);

    // Send failure notification
    try {
      await executeMCPTool('slack_send_message', {
        channel: '#integration-director',
        text: '❌ Failed to generate daily report',
        blocks: [
          {
            type: 'header',
            text: {
              type: 'plain_text',
              text: '❌ Daily Report Generation Failed'
            }
          },
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `Error: ${error.message}\n\nPlease check the logs and retry.`
            }
          }
        ]
      }, credentials);
    } catch (notifyError) {
      console.error('Failed to send failure notification:', notifyError.message);
    }

    throw error;
  }
}

/**
 * Run all workflows in sequence
 */
export async function runAllWorkflows() {
  console.log('🚀 Running all integration workflows...\n');

  try {
    await createPRAndNotify();
    await runTestsAndReport();
    await databaseMetricsReport();
    await integrationDirectorDailyReport();

    console.log('🎉 All workflows completed successfully!');
  } catch (error) {
    console.error('❌ Workflow execution failed:', error.message);
    process.exit(1);
  }
}

// If run directly, execute all workflows
if (require.main === module) {
  runAllWorkflows();
}
