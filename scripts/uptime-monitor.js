#!/usr/bin/env node

/**
 * Simple uptime monitoring script
 * Can be run as a cron job or used with external monitoring services
 */

const https = require('https');
const http = require('http');

const config = {
  url: process.env.MONITOR_URL || 'https://tuxedoai.com',
  timeout: 10000, // 10 seconds
  expectedStatus: 200,
  checkInterval: 60000, // 1 minute
  webhookUrl: process.env.WEBHOOK_URL, // Optional webhook for notifications
  slackWebhook: process.env.SLACK_WEBHOOK_URL, // Optional Slack notifications
};

class UptimeMonitor {
  constructor(config) {
    this.config = config;
    this.isDown = false;
    this.downSince = null;
    this.lastCheck = null;
    this.consecutiveFailures = 0;
  }

  async checkHealth() {
    const startTime = Date.now();
    
    try {
      const result = await this.makeRequest(this.config.url);
      const responseTime = Date.now() - startTime;
      
      if (result.statusCode === this.config.expectedStatus) {
        await this.handleSuccess(responseTime);
      } else {
        await this.handleFailure(`Unexpected status code: ${result.statusCode}`);
      }
    } catch (error) {
      await this.handleFailure(error.message);
    }
  }

  makeRequest(url) {
    return new Promise((resolve, reject) => {
      const urlObj = new URL(url);
      const client = urlObj.protocol === 'https:' ? https : http;
      
      const options = {
        hostname: urlObj.hostname,
        port: urlObj.port,
        path: urlObj.pathname + urlObj.search,
        method: 'HEAD',
        timeout: this.config.timeout,
        headers: {
          'User-Agent': 'Tuxedo-AI-Uptime-Monitor/1.0',
        },
      };

      const req = client.request(options, (res) => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
        });
      });

      req.on('error', reject);
      req.on('timeout', () => {
        req.destroy();
        reject(new Error('Request timeout'));
      });

      req.end();
    });
  }

  async handleSuccess(responseTime) {
    const wasDown = this.isDown;
    this.isDown = false;
    this.consecutiveFailures = 0;
    this.lastCheck = new Date();

    const message = `✅ Site is UP - Response time: ${responseTime}ms`;
    console.log(`[${this.lastCheck.toISOString()}] ${message}`);

    // If site was down and is now up, send recovery notification
    if (wasDown && this.downSince) {
      const downDuration = Date.now() - this.downSince.getTime();
      const recoveryMessage = `🎉 Site RECOVERED after ${this.formatDuration(downDuration)}`;
      console.log(`[${this.lastCheck.toISOString()}] ${recoveryMessage}`);
      
      await this.sendNotification(recoveryMessage, 'recovery');
      this.downSince = null;
    }
  }

  async handleFailure(error) {
    this.consecutiveFailures++;
    this.lastCheck = new Date();

    if (!this.isDown) {
      this.isDown = true;
      this.downSince = new Date();
    }

    const message = `❌ Site is DOWN - Error: ${error} (Failure #${this.consecutiveFailures})`;
    console.error(`[${this.lastCheck.toISOString()}] ${message}`);

    // Send notification on first failure and every 5th consecutive failure
    if (this.consecutiveFailures === 1 || this.consecutiveFailures % 5 === 0) {
      await this.sendNotification(message, 'down');
    }
  }

  async sendNotification(message, type) {
    const notifications = [];

    // Send to webhook if configured
    if (this.config.webhookUrl) {
      notifications.push(this.sendWebhook(message, type));
    }

    // Send to Slack if configured
    if (this.config.slackWebhook) {
      notifications.push(this.sendSlackNotification(message, type));
    }

    await Promise.allSettled(notifications);
  }

  async sendWebhook(message, type) {
    try {
      const payload = {
        timestamp: new Date().toISOString(),
        url: this.config.url,
        status: type,
        message: message,
        consecutiveFailures: this.consecutiveFailures,
        downSince: this.downSince?.toISOString(),
      };

      const response = await fetch(this.config.webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Webhook failed: ${response.status}`);
      }
    } catch (error) {
      console.error('Failed to send webhook notification:', error.message);
    }
  }

  async sendSlackNotification(message, type) {
    try {
      const color = type === 'recovery' ? 'good' : type === 'down' ? 'danger' : 'warning';
      const emoji = type === 'recovery' ? '🎉' : type === 'down' ? '🚨' : '⚠️';
      
      const payload = {
        text: `${emoji} Uptime Alert`,
        attachments: [
          {
            color: color,
            fields: [
              {
                title: 'Site',
                value: this.config.url,
                short: true,
              },
              {
                title: 'Status',
                value: type.toUpperCase(),
                short: true,
              },
              {
                title: 'Message',
                value: message,
                short: false,
              },
              {
                title: 'Time',
                value: new Date().toISOString(),
                short: true,
              },
            ],
          },
        ],
      };

      const response = await fetch(this.config.slackWebhook, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Slack webhook failed: ${response.status}`);
      }
    } catch (error) {
      console.error('Failed to send Slack notification:', error.message);
    }
  }

  formatDuration(ms) {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    } else {
      return `${seconds}s`;
    }
  }

  start() {
    console.log(`🚀 Starting uptime monitor for ${this.config.url}`);
    console.log(`📊 Check interval: ${this.config.checkInterval / 1000}s`);
    console.log(`⏱️  Timeout: ${this.config.timeout / 1000}s`);
    
    // Initial check
    this.checkHealth();
    
    // Set up interval
    setInterval(() => {
      this.checkHealth();
    }, this.config.checkInterval);
  }

  // Single check mode (useful for cron jobs)
  async runOnce() {
    console.log(`🔍 Running single uptime check for ${this.config.url}`);
    await this.checkHealth();
    process.exit(0);
  }
}

// CLI usage
if (require.main === module) {
  const monitor = new UptimeMonitor(config);
  
  const args = process.argv.slice(2);
  if (args.includes('--once')) {
    monitor.runOnce();
  } else {
    monitor.start();
  }
}

module.exports = UptimeMonitor;