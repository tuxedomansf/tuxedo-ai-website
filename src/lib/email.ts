import { ContactFormData } from '@/types';

export interface EmailConfig {
  provider: 'sendgrid' | 'mailgun' | 'resend' | 'mock';
  apiKey?: string;
  fromEmail: string;
  fromName: string;
  replyTo?: string;
}

export interface EmailResponse {
  success: boolean;
  messageId?: string;
  error?: string;
}

export class EmailService {
  private config: EmailConfig;

  constructor(config: EmailConfig) {
    this.config = config;
  }

  async sendConfirmationEmail(data: ContactFormData): Promise<EmailResponse> {
    const subject = 'Thank you for contacting Tuxedo AI';
    const htmlContent = this.generateConfirmationEmailHTML(data);
    const textContent = this.generateConfirmationEmailText(data);

    // Add tracking parameters for email analytics
    const trackingParams = {
      utm_source: 'transactional',
      utm_medium: 'email',
      utm_campaign: 'contact_confirmation',
      utm_content: data.source || 'contact_form'
    };

    return this.sendEmail({
      to: data.email,
      toName: data.name,
      subject,
      htmlContent,
      textContent,
      trackingParams,
      priority: 'high' // Ensure confirmation emails are sent with high priority
    });
  }

  async sendNotificationEmail(data: ContactFormData): Promise<EmailResponse> {
    const subject = `New Contact Form Submission - ${data.company}`;
    const htmlContent = this.generateNotificationEmailHTML(data);
    const textContent = this.generateNotificationEmailText(data);

    // Send to sales team (configure in environment variables)
    const salesEmail = process.env.SALES_EMAIL || 'sales@tuxedoai.com';

    return this.sendEmail({
      to: salesEmail,
      toName: 'Sales Team',
      subject,
      htmlContent,
      textContent
    });
  }

  private async sendEmail(params: {
    to: string;
    toName: string;
    subject: string;
    htmlContent: string;
    textContent: string;
    trackingParams?: Record<string, string>;
    priority?: 'high' | 'normal' | 'low';
  }): Promise<EmailResponse> {
    switch (this.config.provider) {
      case 'sendgrid':
        return this.sendWithSendGrid(params);
      case 'mailgun':
        return this.sendWithMailgun(params);
      case 'resend':
        return this.sendWithResend(params);
      case 'mock':
      default:
        return this.sendMockEmail(params);
    }
  }

  private async sendWithSendGrid(params: {
    to: string;
    toName: string;
    subject: string;
    htmlContent: string;
    textContent: string;
    trackingParams?: Record<string, string>;
    priority?: 'high' | 'normal' | 'low';
  }): Promise<EmailResponse> {
    try {
      // Add tracking parameters to links if provided
      let htmlContent = params.htmlContent;
      let textContent = params.textContent;
      
      if (params.trackingParams) {
        const trackingQuery = Object.entries(params.trackingParams)
          .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
          .join('&');
          
        // Add tracking to HTML links
        htmlContent = htmlContent.replace(
          /(href=["'])(https?:\/\/[^"']+)(["'])/gi,
          (match, p1, p2, p3) => `${p1}${p2}${p2.includes("?") ? "`$1$2${$2.includes('?') ? '&' : '?'}${trackingQuery}$3`" : "?"}${trackingQuery}${p3}`
        );
        
        // Add tracking to text links
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        textContent = textContent.replace(urlRegex, (url) => {
          return `${url}${url.includes('?') ? '&' : '?'}${trackingQuery}`;
        });
      }
      
      // Prepare headers based on priority
      const headers: Record<string, string> = {};
      if (params.priority === 'high') {
        headers['Priority'] = 'Urgent';
        headers['Importance'] = 'high';
      }

      const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          personalizations: [{
            to: [{ email: params.to, name: params.toName }],
            subject: params.subject,
            headers: headers
          }],
          from: {
            email: this.config.fromEmail,
            name: this.config.fromName
          },
          reply_to: {
            email: this.config.replyTo || this.config.fromEmail
          },
          content: [
            {
              type: 'text/plain',
              value: textContent
            },
            {
              type: 'text/html',
              value: htmlContent
            }
          ],
          tracking_settings: {
            click_tracking: {
              enable: true,
              enable_text: true
            },
            open_tracking: {
              enable: true
            }
          }
        })
      });

      if (!response.ok) {
        throw new Error(`SendGrid API error: ${response.statusText}`);
      }

      return {
        success: true,
        messageId: response.headers.get('x-message-id') || undefined
      };
    } catch (error) {
      console.error('SendGrid email error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  private async sendWithMailgun(params: {
    to: string;
    toName: string;
    subject: string;
    htmlContent: string;
    textContent: string;
    trackingParams?: Record<string, string>;
    priority?: 'high' | 'normal' | 'low';
  }): Promise<EmailResponse> {
    try {
      const domain = process.env.MAILGUN_DOMAIN;
      const formData = new FormData();
      
      // Add tracking parameters to links if provided
      let htmlContent = params.htmlContent;
      let textContent = params.textContent;
      
      if (params.trackingParams) {
        const trackingQuery = Object.entries(params.trackingParams)
          .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
          .join('&');
          
        // Add tracking to HTML links
        htmlContent = htmlContent.replace(
          /(href=["'])(https?:\/\/[^"']+)(["'])/gi,
          (match, p1, p2, p3) => `${p1}${p2}${p2.includes("?") ? "`$1$2${$2.includes('?') ? '&' : '?'}${trackingQuery}$3`" : "?"}${trackingQuery}${p3}`
        );
        
        // Add tracking to text links
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        textContent = textContent.replace(urlRegex, (url) => {
          return `${url}${url.includes('?') ? '&' : '?'}${trackingQuery}`;
        });
      }
      
      formData.append('from', `${this.config.fromName} <${this.config.fromEmail}>`);
      formData.append('to', `${params.toName} <${params.to}>`);
      formData.append('subject', params.subject);
      formData.append('text', textContent);
      formData.append('html', htmlContent);
      
      // Add tracking options
      formData.append('o:tracking', 'yes');
      formData.append('o:tracking-clicks', 'yes');
      formData.append('o:tracking-opens', 'yes');
      
      // Set priority if specified
      if (params.priority === 'high') {
        formData.append('o:deliverytime', 'now');
        formData.append('h:X-Priority', '1');
        formData.append('h:Importance', 'high');
      }

      const response = await fetch(`https://api.mailgun.net/v3/${domain}/messages`, {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${Buffer.from(`api:${this.config.apiKey}`).toString('base64')}`
        },
        body: formData
      });

      if (!response.ok) {
        throw new Error(`Mailgun API error: ${response.statusText}`);
      }

      const result = await response.json();
      return {
        success: true,
        messageId: result.id
      };
    } catch (error) {
      console.error('Mailgun email error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  private async sendWithResend(params: {
    to: string;
    toName: string;
    subject: string;
    htmlContent: string;
    textContent: string;
    trackingParams?: Record<string, string>;
    priority?: 'high' | 'normal' | 'low';
  }): Promise<EmailResponse> {
    try {
      // Add tracking parameters to links if provided
      let htmlContent = params.htmlContent;
      let textContent = params.textContent;
      
      if (params.trackingParams) {
        const trackingQuery = Object.entries(params.trackingParams)
          .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
          .join('&');
          
        // Add tracking to HTML links
        htmlContent = htmlContent.replace(
          /(href=["'])(https?:\/\/[^"']+)(["'])/gi,
          (match, p1, p2, p3) => `${p1}${p2}${p2.includes("?") ? "`$1$2${$2.includes('?') ? '&' : '?'}${trackingQuery}$3`" : "?"}${trackingQuery}${p3}`
        );
        
        // Add tracking to text links
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        textContent = textContent.replace(urlRegex, (url) => {
          return `${url}${url.includes('?') ? '&' : '?'}${trackingQuery}`;
        });
      }
      
      // Prepare headers based on priority
      const headers: Record<string, string> = {};
      if (params.priority === 'high') {
        headers['X-Priority'] = '1';
        headers['Importance'] = 'high';
      }

      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: `${this.config.fromName} <${this.config.fromEmail}>`,
          to: [`${params.toName} <${params.to}>`],
          subject: params.subject,
          html: htmlContent,
          text: textContent,
          reply_to: this.config.replyTo || this.config.fromEmail,
          headers: headers,
          tags: params.trackingParams ? 
            Object.entries(params.trackingParams).map(([key, value]) => ({ name: key, value })) : 
            undefined
        })
      });

      if (!response.ok) {
        throw new Error(`Resend API error: ${response.statusText}`);
      }

      const result = await response.json();
      return {
        success: true,
        messageId: result.id
      };
    } catch (error) {
      console.error('Resend email error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  private async sendMockEmail(params: {
    to: string;
    toName: string;
    subject: string;
    htmlContent: string;
    textContent: string;
    trackingParams?: Record<string, string>;
    priority?: 'high' | 'normal' | 'low';
  }): Promise<EmailResponse> {
    // Mock implementation for development/testing
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const messageId = `mock_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
    
    console.log('Mock Email Sent:', {
      messageId,
      to: params.to,
      toName: params.toName,
      subject: params.subject,
      priority: params.priority || 'normal',
      trackingParams: params.trackingParams,
      timestamp: new Date().toISOString()
    });

    return {
      success: true,
      messageId
    };
  }

  private generateConfirmationEmailHTML(data: ContactFormData): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Thank you for contacting Tuxedo AI</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #2563eb, #7c3aed); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Thank You for Contacting Tuxedo AI</h1>
          </div>
          <div class="content">
            <p>Dear ${data.name},</p>
            
            <p>Thank you for reaching out to Tuxedo AI! We've received your message and our team will review it carefully.</p>
            
            <p><strong>Your submission details:</strong></p>
            <ul>
              <li><strong>Name:</strong> ${data.name}</li>
              <li><strong>Company:</strong> ${data.company}</li>
              <li><strong>Email:</strong> ${data.email}</li>
            </ul>
            
            <p><strong>Your message:</strong></p>
            <p style="background: white; padding: 15px; border-left: 4px solid #2563eb; margin: 15px 0;">
              ${data.message}
            </p>
            
            <p>We typically respond within 24 hours during business days. In the meantime, feel free to explore our AI solutions and case studies.</p>
            
            <a href="https://tuxedoai.com/solutions" class="button">Explore Our Solutions</a>
            
            <p>Best regards,<br>
            The Tuxedo AI Team</p>
          </div>
          <div class="footer">
            <p>Tuxedo AI | 123 AI Innovation Drive, Tech City, TC 12345</p>
            <p>If you have any questions, reply to this email or call us at +1 (555) 123-4567</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  private generateConfirmationEmailText(data: ContactFormData): string {
    return `
Dear ${data.name},

Thank you for reaching out to Tuxedo AI! We've received your message and our team will review it carefully.

Your submission details:
- Name: ${data.name}
- Company: ${data.company}
- Email: ${data.email}

Your message:
${data.message}

We typically respond within 24 hours during business days. In the meantime, feel free to explore our AI solutions at https://tuxedoai.com/solutions

Best regards,
The Tuxedo AI Team

---
Tuxedo AI | 123 AI Innovation Drive, Tech City, TC 12345
If you have any questions, reply to this email or call us at +1 (555) 123-4567
    `.trim();
  }

  private generateNotificationEmailHTML(data: ContactFormData): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>New Contact Form Submission</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #dc2626; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
          .field { margin: 15px 0; padding: 10px; background: white; border-left: 4px solid #2563eb; }
          .urgent { background: #fef2f2; border-left-color: #dc2626; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🚨 New Lead Alert</h1>
          </div>
          <div class="content">
            <p><strong>A new contact form has been submitted on the Tuxedo AI website.</strong></p>
            
            <div class="field urgent">
              <strong>Contact Name:</strong> ${data.name}
            </div>
            
            <div class="field">
              <strong>Email:</strong> ${data.email}
            </div>
            
            <div class="field">
              <strong>Company:</strong> ${data.company}
            </div>
            
            <div class="field">
              <strong>Source:</strong> ${data.source}
            </div>
            
            <div class="field">
              <strong>Message:</strong><br>
              ${data.message}
            </div>
            
            <div class="field">
              <strong>Submitted:</strong> ${new Date().toLocaleString()}
            </div>
            
            <p><strong>Next Steps:</strong></p>
            <ul>
              <li>Respond within 24 hours</li>
              <li>Add to CRM if not automatically synced</li>
              <li>Schedule follow-up call if appropriate</li>
            </ul>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  private generateNotificationEmailText(data: ContactFormData): string {
    return `
🚨 NEW LEAD ALERT

A new contact form has been submitted on the Tuxedo AI website.

Contact Details:
- Name: ${data.name}
- Email: ${data.email}
- Company: ${data.company}
- Source: ${data.source}
- Submitted: ${new Date().toLocaleString()}

Message:
${data.message}

Next Steps:
- Respond within 24 hours
- Add to CRM if not automatically synced
- Schedule follow-up call if appropriate
    `.trim();
  }
}

// Factory function to create email service based on environment
export function createEmailService(): EmailService {
  const config: EmailConfig = {
    provider: (process.env.EMAIL_PROVIDER as EmailConfig['provider']) || 'mock',
    apiKey: process.env.EMAIL_API_KEY,
    fromEmail: process.env.FROM_EMAIL || 'hello@tuxedoai.com',
    fromName: process.env.FROM_NAME || 'Tuxedo AI',
    replyTo: process.env.REPLY_TO_EMAIL
  };

  return new EmailService(config);
}