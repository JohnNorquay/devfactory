export interface Credentials {
  anthropic_api_key: string;
  github_token: string;
  github_repo: string; // owner/repo
  vercel_token?: string; // Optional - required for greenfield projects with Vercel deployment
  slack_bot_token?: string; // Optional - Slack bot token for MCP Slack integration
  slack_team_id?: string; // Optional - Slack team/workspace ID
}
