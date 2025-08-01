export class BedrockService {
  private apiKey: string;
  private region: string;
  private modelId: string;

  constructor(region: string = 'us-east-2', apiKey?: string, modelId?: string) {
    this.apiKey = apiKey || '';
    this.region = region;
    this.modelId = modelId || 'anthropic.claude-3-sonnet-20240229-v1:0';
  }

  async generateProducts(trend: string): Promise<any> {
    const prompt = `Given the trend "${trend}", suggest 6 relevant products that would be popular. For each product, provide:
    - name: A catchy product name
    - description: Brief description (max 100 characters)
    - category: Product category
    - price: Estimated price range
    - popularity: Score from 1-10

    Respond in JSON format with an array of products. Make the products realistic and commercially viable.`;

    try {
      const response = await fetch(`https://bedrock-runtime.${this.region}.amazonaws.com/model/${this.modelId}/converse`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          modelId: this.modelId,
          messages: [
            {
              role: "user",
              content: [
                {
                  text: `You are a product trend analyst. Always respond with valid JSON only. ${prompt}`
                }
              ]
            }
          ]
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Bedrock API error: ${response.status} - ${errorText}`);
      }

      const responseData = await response.json();
      
      if (!responseData.output || !responseData.output.message || !responseData.output.message.content) {
        throw new Error('Invalid response format from Bedrock API');
      }

      const content = responseData.output.message.content[0].text;
      return JSON.parse(content);
    } catch (error) {
      console.error('Error calling Bedrock API:', error);
      throw error;
    }
  }

  async generateText(prompt: string): Promise<string> {
    try {
      const response = await fetch(`https://bedrock-runtime.${this.region}.amazonaws.com/model/${this.modelId}/converse`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          modelId: this.modelId,
          messages: [
            {
              role: "user",
              content: [{ text: prompt }]
            }
          ]
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Bedrock API error: ${response.status} - ${errorText}`);
      }

      const responseData = await response.json();
      
      if (!responseData.output || !responseData.output.message || !responseData.output.message.content) {
        throw new Error('Invalid response format from Bedrock API');
      }

      return responseData.output.message.content[0].text;
    } catch (error) {
      console.error('Error calling Bedrock API for text generation:', error);
      throw error;
    }
  }
}