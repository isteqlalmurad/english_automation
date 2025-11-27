export class ElevenLabsClient {
  private apiKey: string;
  private agentId: string;
  private baseUrl: string = 'https://api.elevenlabs.io/v1';

  constructor(apiKey?: string, agentId?: string) {
    this.apiKey = apiKey || process.env.ELEVENLABS_API_KEY || '';
    this.agentId = agentId || process.env.ELEVENLABS_AGENT_ID || '';
  }

  async updateAgentPrompt(systemPrompt: string): Promise<any> {
    const url = `${this.baseUrl}/convai/agents/${this.agentId}`;

    const headers = {
      'xi-api-key': this.apiKey,
      'Content-Type': 'application/json',
    };

    const payload = {
      conversation_config: {
        agent: {
          prompt: {
            prompt: systemPrompt,
          },
        },
      },
    };

    try {
      const response = await fetch(url, {
        method: 'PATCH',
        headers,
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to update agent: ${response.status} - ${errorText}`);
      }

      console.log(`Successfully updated agent ${this.agentId}`);
      return await response.json();
    } catch (error) {
      console.error('Error updating agent:', error);
      throw error;
    }
  }

  async getAgentInfo(): Promise<any> {
    const url = `${this.baseUrl}/convai/agents/${this.agentId}`;

    const headers = {
      'xi-api-key': this.apiKey,
    };

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to get agent info: ${response.status} - ${errorText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error getting agent info:', error);
      throw error;
    }
  }
}
