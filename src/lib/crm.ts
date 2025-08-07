import { ContactFormData } from '@/types';

export interface CRMConfig {
  provider: 'salesforce' | 'hubspot' | 'pipedrive' | 'mock';
  apiKey?: string;
  apiUrl?: string;
  webhookUrl?: string;
}

export interface CRMResponse {
  id: string;
  status: 'created' | 'updated' | 'failed';
  message?: string;
}

export class CRMIntegration {
  private config: CRMConfig;

  constructor(config: CRMConfig) {
    this.config = config;
  }

  async createLead(data: ContactFormData): Promise<CRMResponse> {
    try {
      // Add metadata for lead tracking and routing
      const enrichedData = this.enrichLeadData(data);
      
      // Route the lead to the appropriate CRM system
      switch (this.config.provider) {
        case 'salesforce':
          return this.createSalesforceLead(enrichedData);
        case 'hubspot':
          return this.createHubSpotLead(enrichedData);
        case 'pipedrive':
          return this.createPipedriveLead(enrichedData);
        case 'mock':
        default:
          return this.createMockLead(enrichedData);
      }
    } catch (error) {
      console.error('CRM lead creation error:', error);
      return {
        id: '',
        status: 'failed',
        message: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }
  
  // Enrich lead data with additional metadata for better routing and tracking
  private enrichLeadData(data: ContactFormData): ContactFormData & Record<string, unknown> {
    // Get current date/time
    const now = new Date();
    
    // Determine lead priority based on message content
    const priorityKeywords = ['urgent', 'asap', 'immediately', 'today', 'tomorrow'];
    const hasPriorityKeywords = priorityKeywords.some(keyword => 
      data.message.toLowerCase().includes(keyword)
    );
    
    // Determine potential industry based on company name or message
    const industryKeywords = {
      finance: ['bank', 'finance', 'investment', 'insurance', 'loan', 'credit'],
      retail: ['retail', 'shop', 'store', 'ecommerce', 'e-commerce', 'product'],
      healthcare: ['health', 'medical', 'hospital', 'clinic', 'patient', 'care'],
      technology: ['tech', 'software', 'app', 'platform', 'digital', 'data']
    };
    
    let detectedIndustry = 'unknown';
    const combinedText = `${data.company} ${data.message}`.toLowerCase();
    
    for (const [industry, keywords] of Object.entries(industryKeywords)) {
      if (keywords.some(keyword => combinedText.includes(keyword))) {
        detectedIndustry = industry;
        break;
      }
    }
    
    // Return enriched data
    return {
      ...data,
      metadata: {
        submittedAt: now.toISOString(),
        priority: hasPriorityKeywords ? 'high' : 'normal',
        detectedIndustry,
        userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : 'server-side',
        leadSource: data.source || 'website_contact_form',
        routingId: `lead_${now.getTime()}_${Math.random().toString(36).substring(2, 11)}`
      }
    };
  }

  private async createSalesforceLead(data: ContactFormData): Promise<CRMResponse> {
    try {
      // Salesforce REST API integration
      const leadData = {
        FirstName: data.name.split(' ')[0],
        LastName: data.name.split(' ').slice(1).join(' ') || 'Unknown',
        Email: data.email,
        Company: data.company,
        Description: data.message,
        LeadSource: data.source,
        Status: 'Open - Not Contacted'
      };

      const response = await fetch(`${this.config.apiUrl}/services/data/v58.0/sobjects/Lead/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(leadData)
      });

      if (!response.ok) {
        throw new Error(`Salesforce API error: ${response.statusText}`);
      }

      const result = await response.json();
      return {
        id: result.id,
        status: 'created',
        message: 'Lead created in Salesforce'
      };
    } catch (error) {
      console.error('Salesforce integration error:', error);
      return {
        id: '',
        status: 'failed',
        message: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  private async createHubSpotLead(data: ContactFormData): Promise<CRMResponse> {
    try {
      // HubSpot Contacts API integration
      const contactData = {
        properties: {
          firstname: data.name.split(' ')[0],
          lastname: data.name.split(' ').slice(1).join(' ') || 'Unknown',
          email: data.email,
          company: data.company,
          message: data.message,
          hs_lead_status: 'NEW',
          lifecyclestage: 'lead'
        }
      };

      const response = await fetch(`${this.config.apiUrl}/crm/v3/objects/contacts`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(contactData)
      });

      if (!response.ok) {
        throw new Error(`HubSpot API error: ${response.statusText}`);
      }

      const result = await response.json();
      return {
        id: result.id,
        status: 'created',
        message: 'Contact created in HubSpot'
      };
    } catch (error) {
      console.error('HubSpot integration error:', error);
      return {
        id: '',
        status: 'failed',
        message: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  private async createPipedriveLead(data: ContactFormData): Promise<CRMResponse> {
    try {
      // Pipedrive Leads API integration
      const leadData = {
        title: `${data.company} - ${data.name}`,
        person_name: data.name,
        organization_name: data.company,
        email: data.email,
        note: data.message,
        source_name: data.source
      };

      const response = await fetch(`${this.config.apiUrl}/v1/leads?api_token=${this.config.apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(leadData)
      });

      if (!response.ok) {
        throw new Error(`Pipedrive API error: ${response.statusText}`);
      }

      const result = await response.json();
      return {
        id: result.data.id,
        status: 'created',
        message: 'Lead created in Pipedrive'
      };
    } catch (error) {
      console.error('Pipedrive integration error:', error);
      return {
        id: '',
        status: 'failed',
        message: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  private async createMockLead(data: ContactFormData): Promise<CRMResponse> {
    // Mock implementation for development/testing
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const leadId = `lead_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    console.log('Mock CRM Lead Created:', {
      id: leadId,
      name: data.name,
      email: data.email,
      company: data.company,
      message: data.message.substring(0, 100) + '...',
      source: data.source,
      timestamp: new Date().toISOString()
    });

    return {
      id: leadId,
      status: 'created',
      message: 'Mock lead created successfully'
    };
  }
}

// Factory function to create CRM integration based on environment
export function createCRMIntegration(): CRMIntegration {
  const config: CRMConfig = {
    provider: (process.env.CRM_PROVIDER as CRMConfig['provider']) || 'mock',
    apiKey: process.env.CRM_API_KEY,
    apiUrl: process.env.CRM_API_URL,
    webhookUrl: process.env.CRM_WEBHOOK_URL
  };

  return new CRMIntegration(config);
}