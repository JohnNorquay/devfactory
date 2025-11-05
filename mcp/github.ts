import { Octokit } from '@octokit/rest';
import { MCPToolResult } from './types';

export async function readGitHubFile(
  octokit: Octokit,
  owner: string,
  repo: string,
  path: string,
  branch: string = 'main'
): Promise<MCPToolResult> {
  try {
    const { data } = await octokit.repos.getContent({
      owner,
      repo,
      path,
      ref: branch
    });

    if ('content' in data) {
      const content = Buffer.from(data.content, 'base64').toString('utf-8');
      return { success: true, data: { content, sha: data.sha } };
    }

    return { success: false, error: 'Path is not a file' };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function createOrUpdateGitHubFile(
  octokit: Octokit,
  owner: string,
  repo: string,
  path: string,
  content: string,
  message: string,
  branch: string,
  sha?: string
): Promise<MCPToolResult> {
  try {
    const { data } = await octokit.repos.createOrUpdateFileContents({
      owner,
      repo,
      path,
      message,
      content: Buffer.from(content).toString('base64'),
      branch,
      ...(sha && { sha })
    });

    return { success: true, data };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function createGitHubBranch(
  octokit: Octokit,
  owner: string,
  repo: string,
  branchName: string,
  fromBranch: string = 'main'
): Promise<MCPToolResult> {
  try {
    // Get the SHA of the base branch
    const { data: refData } = await octokit.git.getRef({
      owner,
      repo,
      ref: `heads/${fromBranch}`
    });

    const sha = refData.object.sha;

    // Create new branch
    const { data } = await octokit.git.createRef({
      owner,
      repo,
      ref: `refs/heads/${branchName}`,
      sha
    });

    return { success: true, data };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function createGitHubPR(
  octokit: Octokit,
  owner: string,
  repo: string,
  title: string,
  head: string,
  base: string = 'main',
  body?: string
): Promise<MCPToolResult> {
  try {
    const { data } = await octokit.pulls.create({
      owner,
      repo,
      title,
      head,
      base,
      body
    });

    return { success: true, data: { pr_url: data.html_url, number: data.number } };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function enableAutoMerge(
  octokit: Octokit,
  owner: string,
  repo: string,
  pullNumber: number,
  mergeMethod: 'MERGE' | 'SQUASH' | 'REBASE' = 'SQUASH'
): Promise<MCPToolResult> {
  try {
    // Get PR node_id for GraphQL API
    const { data: pr } = await octokit.pulls.get({
      owner,
      repo,
      pull_number: pullNumber
    });

    // Enable auto-merge via GraphQL (REST API doesn't support this yet)
    const mutation = `
      mutation EnablePullRequestAutoMerge($pullRequestId: ID!, $mergeMethod: PullRequestMergeMethod!) {
        enablePullRequestAutoMerge(input: {
          pullRequestId: $pullRequestId,
          mergeMethod: $mergeMethod
        }) {
          pullRequest {
            id
            number
            autoMergeRequest {
              enabledAt
            }
          }
        }
      }
    `;

    const result: any = await octokit.graphql(mutation, {
      pullRequestId: pr.node_id,
      mergeMethod: mergeMethod
    });

    return {
      success: true,
      data: {
        number: pullNumber,
        auto_merge_enabled: true,
        enabled_at: result.enablePullRequestAutoMerge.pullRequest.autoMergeRequest?.enabledAt
      }
    };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function mergeGitHubPR(
  octokit: Octokit,
  owner: string,
  repo: string,
  pullNumber: number,
  mergeMethod: 'merge' | 'squash' | 'rebase' = 'squash'
): Promise<MCPToolResult> {
  try {
    // Check if PR is mergeable
    const { data: pr } = await octokit.pulls.get({
      owner,
      repo,
      pull_number: pullNumber
    });

    if (pr.state !== 'open') {
      return { success: false, error: `PR #${pullNumber} is ${pr.state}, not open` };
    }

    if (pr.mergeable === false) {
      return { success: false, error: `PR #${pullNumber} has merge conflicts` };
    }

    // Merge the PR
    const { data } = await octokit.pulls.merge({
      owner,
      repo,
      pull_number: pullNumber,
      merge_method: mergeMethod
    });

    return {
      success: true,
      data: {
        merged: data.merged,
        sha: data.sha,
        message: data.message
      }
    };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
