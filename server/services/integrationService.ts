import { storage } from "../storage";
import { type Integration } from "@shared/schema";

interface OAuthConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  scopes: string[];
}

class IntegrationService {
  private getOAuthConfig(platform: string): OAuthConfig {
    const baseUrl = process.env.REPLIT_DOMAINS?.split(',')[0] || 'localhost:5000';
    
    switch (platform) {
      case 'slack':
        return {
          clientId: process.env.SLACK_CLIENT_ID || '',
          clientSecret: process.env.SLACK_CLIENT_SECRET || '',
          redirectUri: `https://${baseUrl}/api/oauth/slack/callback`,
          scopes: ['channels:read', 'chat:write', 'users:read'],
        };
      case 'gmail':
        return {
          clientId: process.env.GOOGLE_CLIENT_ID || '',
          clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
          redirectUri: `https://${baseUrl}/api/oauth/gmail/callback`,
          scopes: ['https://www.googleapis.com/auth/gmail.readonly'],
        };
      case 'google_drive':
        return {
          clientId: process.env.GOOGLE_CLIENT_ID || '',
          clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
          redirectUri: `https://${baseUrl}/api/oauth/google_drive/callback`,
          scopes: ['https://www.googleapis.com/auth/drive.readonly'],
        };
      case 'notion':
        return {
          clientId: process.env.NOTION_CLIENT_ID || '',
          clientSecret: process.env.NOTION_CLIENT_SECRET || '',
          redirectUri: `https://${baseUrl}/api/oauth/notion/callback`,
          scopes: ['read_content'],
        };
      case 'asana':
        return {
          clientId: process.env.ASANA_CLIENT_ID || '',
          clientSecret: process.env.ASANA_CLIENT_SECRET || '',
          redirectUri: `https://${baseUrl}/api/oauth/asana/callback`,
          scopes: ['default'],
        };
      default:
        throw new Error(`Unsupported platform: ${platform}`);
    }
  }

  async handleOAuthCallback(platform: string, code: string, userId: string): Promise<Integration> {
    const config = this.getOAuthConfig(platform);
    
    // Exchange code for access token
    const tokens = await this.exchangeCodeForTokens(platform, code, config);
    
    // Create or update integration
    const integration = await storage.createIntegration({
      userId,
      platform,
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      expiresAt: tokens.expires_in ? new Date(Date.now() + tokens.expires_in * 1000) : undefined,
      isActive: true,
      lastSyncAt: new Date(),
    });

    // Log the connection
    await storage.createActivityLog({
      userId,
      platform,
      activity: "integration_connected",
      description: `Successfully connected ${platform} integration`,
      metadata: { integrationId: integration.id },
    });

    return integration;
  }

  private async exchangeCodeForTokens(platform: string, code: string, config: OAuthConfig): Promise<any> {
    let tokenUrl = '';
    let requestBody: any = {
      client_id: config.clientId,
      client_secret: config.clientSecret,
      code,
      redirect_uri: config.redirectUri,
    };

    switch (platform) {
      case 'slack':
        tokenUrl = 'https://slack.com/api/oauth.v2.access';
        break;
      case 'gmail':
      case 'google_drive':
        tokenUrl = 'https://oauth2.googleapis.com/token';
        requestBody.grant_type = 'authorization_code';
        break;
      case 'notion':
        tokenUrl = 'https://api.notion.com/v1/oauth/token';
        requestBody.grant_type = 'authorization_code';
        break;
      case 'asana':
        tokenUrl = 'https://app.asana.com/-/oauth_token';
        requestBody.grant_type = 'authorization_code';
        break;
    }

    const response = await fetch(tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Accept': 'application/json',
      },
      body: new URLSearchParams(requestBody),
    });

    if (!response.ok) {
      throw new Error(`OAuth token exchange failed: ${response.statusText}`);
    }

    return await response.json();
  }

  async initializeIntegration(integration: Integration): Promise<void> {
    // Perform initial data sync
    try {
      await this.syncIntegrationData(integration);
    } catch (error) {
      console.error(`Failed to initialize integration ${integration.platform}:`, error);
      // Mark integration as inactive if initialization fails
      await storage.updateIntegration(integration.id, { isActive: false });
    }
  }

  async syncIntegrationData(integration: Integration): Promise<void> {
    switch (integration.platform) {
      case 'slack':
        await this.syncSlackData(integration);
        break;
      case 'gmail':
        await this.syncGmailData(integration);
        break;
      case 'google_drive':
        await this.syncGoogleDriveData(integration);
        break;
      case 'notion':
        await this.syncNotionData(integration);
        break;
      case 'asana':
        await this.syncAsanaData(integration);
        break;
    }

    // Update last sync time
    await storage.updateIntegration(integration.id, { lastSyncAt: new Date() });
  }

  private async syncSlackData(integration: Integration): Promise<void> {
    // TODO: Implement Slack API calls to fetch workspace data
    const response = await fetch('https://slack.com/api/conversations.list', {
      headers: {
        'Authorization': `Bearer ${integration.accessToken}`,
      },
    });

    if (response.ok) {
      const data = await response.json();
      // Process Slack data and generate analytics
    }
  }

  private async syncGmailData(integration: Integration): Promise<void> {
    // TODO: Implement Gmail API calls to fetch email data
    const response = await fetch('https://www.googleapis.com/gmail/v1/users/me/messages?maxResults=100', {
      headers: {
        'Authorization': `Bearer ${integration.accessToken}`,
      },
    });

    if (response.ok) {
      const data = await response.json();
      // Process Gmail data and generate analytics
    }
  }

  private async syncGoogleDriveData(integration: Integration): Promise<void> {
    // TODO: Implement Google Drive API calls to fetch file data
    const response = await fetch('https://www.googleapis.com/drive/v3/files?pageSize=1000', {
      headers: {
        'Authorization': `Bearer ${integration.accessToken}`,
      },
    });

    if (response.ok) {
      const data = await response.json();
      // Process Google Drive data and generate analytics
    }
  }

  private async syncNotionData(integration: Integration): Promise<void> {
    // TODO: Implement Notion API calls to fetch workspace data
    const response = await fetch('https://api.notion.com/v1/search', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${integration.accessToken}`,
        'Notion-Version': '2022-06-28',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        page_size: 100,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      // Process Notion data and generate analytics
    }
  }

  private async syncAsanaData(integration: Integration): Promise<void> {
    // TODO: Implement Asana API calls to fetch project data
    const response = await fetch('https://app.asana.com/api/1.0/workspaces', {
      headers: {
        'Authorization': `Bearer ${integration.accessToken}`,
      },
    });

    if (response.ok) {
      const data = await response.json();
      // Process Asana data and generate analytics
    }
  }
}

export const integrationService = new IntegrationService();
