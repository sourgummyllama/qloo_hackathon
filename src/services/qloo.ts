export interface QlooRequest {
  question: string;
  url: string;
}

export interface EntitySearchResult {
  keywords: string[];
  entityType: string;
  searchQuery: string;
  entityId?: string;
}

export interface AnalysisResult {
  categories: string[];
  trends: string[];
  relatedContent: string[];
  insights: string;
}

export interface QlooEntity {
  name: string;
  entity_id: string;
  external_links: { [key: string]: string };
  image_url: string;
  short_description: string;
  tags: Array<{ name: string; tag_id: string }>;
}

export interface QlooResultsByTag {
  [tagName: string]: QlooEntity[];
}
export interface EntitySearchResponse {
  entityId: string | null;
  rawResponse: any | null;
}

export class QlooService {
  private apiKey: string;
  private baseUrl: string;

  constructor(apiKey: string, baseUrl: string) {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl;
  }

  async executeRequest(url: string): Promise<any> {
    try {
      console.log('=== QLOO API REQUEST DEBUG ===');
      console.log('Full URL:', url);
      console.log('API Key present:', this.apiKey ? 'Yes' : 'No');
      console.log('API Key length:', this.apiKey ? this.apiKey.length : 0);
      console.log('API Key first 10 chars:', this.apiKey ? this.apiKey.substring(0, 10) + '...' : 'N/A');
      console.log('Base URL:', this.baseUrl);
      
      const headers = {
        'X-Api-Key': this.apiKey,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      };
      
      console.log('Request headers:', {
        'X-Api-Key': this.apiKey ? this.apiKey.substring(0, 10) + '...' : 'Missing',
        'Content-Type': headers['Content-Type'],
        'Accept': headers['Accept']
      });
      
      const response = await fetch(url, {
        method: 'GET',
        headers: headers,
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('=== QLOO API ERROR ===');
        console.error('Status:', response.status);
        console.error('Status Text:', response.statusText);
        console.error('Error Response:', errorText);
        console.error('Request URL that failed:', url);
        console.error('========================');
        throw new Error(`Qloo API error: ${response.status} - ${errorText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('=== QLOO API EXCEPTION ===');
      console.error('Error:', error);
      console.error('URL that caused error:', url);
      console.error('==========================');
      throw error;
    }
  }

  async extractKeywordsAndEntityType(question: string, bedrockService: any): Promise<EntitySearchResult> {
    const prompt = `You are an expert at analyzing text to extract keywords and determine entity types for the Qloo API.

Given this user input: "${question}"

Extract the main keywords and determine the most appropriate entity type from these options:
- urn:entity:actor (for actors, performers)
- urn:entity:album (for music albums)
- urn:entity:artist (for musicians, visual artists)
- urn:entity:author (for book authors, writers)
- urn:entity:book (for books, novels)
- urn:entity:brand (for commercial brands, products)
- urn:entity:destination (for travel destinations, cities)
- urn:entity:director (for movie/TV directors)
- urn:entity:locality (for neighborhoods, local areas)
- urn:entity:movie (for films, movies)
- urn:entity:person (for people, celebrities)
- urn:entity:place (for restaurants, venues, locations)
- urn:entity:podcast (for podcasts, audio shows)
- urn:entity:tv_show (for TV shows, series)
- urn:entity:videogame (for video games)
- urn:tag (for general tags, genres, categories)
- urn:demographics (for demographic data)
- urn:entity:offer (for deals, offers)
- urn:entity:editorial (for articles, content)

Examples:
- "beyonce" → keywords: ["beyonce"], entityType: "urn:entity:artist"
- "korean skincare" → keywords: ["korean", "skincare"], entityType: "urn:entity:brand"
- "restaurants in paris" → keywords: ["restaurants", "paris"], entityType: "urn:entity:place"
- "marvel movies" → keywords: ["marvel"], entityType: "urn:entity:movie"

Respond with ONLY a valid JSON object in this format:
{
  "keywords": ["keyword1", "keyword2"],
  "entityType": "urn:entity:type",
  "searchQuery": "search query for Qloo API"
}`;

    try {
      const response = await bedrockService.generateText(prompt);
      
      const firstBrace = response.indexOf('{');
      const lastBrace = response.lastIndexOf('}');
      
      if (firstBrace === -1 || lastBrace === -1 || firstBrace >= lastBrace) {
        throw new Error('No valid JSON object found in response');
      }
      
      const jsonString = response.substring(firstBrace, lastBrace + 1);
      const parsed = JSON.parse(jsonString);
      
      return {
        keywords: parsed.keywords || [],
        entityType: parsed.entityType || 'urn:entity:place',
        searchQuery: parsed.searchQuery || question
      };
    } catch (error) {
      console.error('Error extracting keywords and entity type:', error);
      throw error;
    }
  }

  async searchForEntityId(searchQuery: string, entityType: string): Promise<EntitySearchResponse> {
    try {
      const encodedQuery = encodeURIComponent(searchQuery);
      const encodedType = encodeURIComponent(entityType);
      const searchUrl = `${this.baseUrl.replace('/v2/insights', '')}/search?query=${encodedQuery}&types=${encodedType}&take=20&sort_by=match`;
      
      console.log('Searching for entity ID:', { searchQuery, entityType, searchUrl });
      
      const response = await this.executeRequest(searchUrl);
      
      // Extract the first entity ID from the search results
      let entityId = null;
      if (response && response.results && response.results.length > 0) {
        const firstResult = response.results[0];
        if (firstResult && firstResult.id) {
          console.log('Found entity ID:', firstResult.id);
          entityId = firstResult.id;
        }
      }
      
      if (!entityId) {
        console.log('No entity ID found in search results');
      }
      
      return {
        entityId,
        rawResponse: response
      };
    } catch (error) {
      console.error('Error searching for entity ID:', error);
      return {
        entityId: null,
        rawResponse: null
      };
    }
  }

  extractEntityIdFromSearchResponse(searchResponse: any): string | null {
    try {
      if (searchResponse && searchResponse.results && searchResponse.results.length > 0) {
        const firstResult = searchResponse.results[0];
        if (firstResult && firstResult.id) {
          console.log('Extracted entity ID from search response:', firstResult.id);
          return firstResult.id;
        }
      }
      
      console.log('No entity ID found in search response');
      return null;
    } catch (error) {
      console.error('Error extracting entity ID from search response:', error);
      return null;
    }
  }

  generateInsightsRequest(entityId: string, entityType: string): string {
    // Extract the type part from the full entity type (e.g., "urn:entity:artist" -> "artist")
    const typeMatch = entityType.match(/urn:entity:(.+)/);
    const type = typeMatch ? typeMatch[1] : 'place'; // default to place if no match
    
    const insightsUrl = `${this.baseUrl}?filter.type=urn:entity:${type}&signal.interests.entities=${entityId}`;
    console.log('Generated insights request:', insightsUrl);
    return insightsUrl;
  }

  async generateRequestFromQuestion(question: string, bedrockService: any): Promise<QlooRequest> {
    const prompt = `You are an expert at converting natural language questions into Qloo API requests.

Given this question: "${question}"

Generate a Qloo API URL using the base URL: ${this.baseUrl}

CRITICAL: Only use entity IDs that are explicitly provided in the examples below. DO NOT generate or invent new entity IDs. If you don't know a specific entity's ID, use signal.interests.tags or other descriptive parameters instead.

Available entity types and their descriptions:
- artist: Musicians, visual artists, and performers
- book: Novels, non-fiction books, and published literary content
- brand: Commercial brands, retail chains, consumer products
- destination: Cities, neighborhoods, or notable areas people visit
- movie: Feature-length films and cinematic works
- person: Individual people (actors, authors, directors, politicians, public figures)
- place: Points of interest (restaurants, hotels, venues, landmarks, businesses)
- podcast: Episodic audio series and shows
- tv_show: Television content, scripted series, reality shows
- video_game: Interactive digital games

Common parameters:
- filter.type: Required - the type of entity to return (e.g., urn:entity:place, urn:demographics)
- signal.interests.entities: Entity IDs that represent interests (ONLY use IDs from examples below)
- signal.interests.tags: Tag URNs that represent interests (e.g., urn:tag:genre:media:action)
- filter.location.query: Location search (city name, coordinates, etc.)
- filter.tags: Filter by specific tags
- operator.filter.tags: How to combine tags (intersection, union)

Known Entity IDs (ONLY use these exact IDs):
- Charlize Theron: F426EE5A-A6F2-44D3-8B9F-6AB167906003
- Balthazar restaurant: FCE8B172-4795-43E4-B222-3B550DC05FD9

Examples:
1. "Explore demographic data for audiences interested in Charlize Theron and action genres"
   → https://api.qloo.com/v2/insights?filter.type=urn:demographics&signal.interests.tags=urn:tag:genre:media:action&signal.interests.entities=F426EE5A-A6F2-44D3-8B9F-6AB167906003

2. "Recommendations for restaurants similar to Balthazar in NYC"
   → https://api.qloo.com/v2/insights/?filter.type=urn:entity:place&signal.interests.entities=FCE8B172-4795-43E4-B222-3B550DC05FD9&filter.location.query=New%20York

3. "Find brunch restaurants in NYC that are vegan with wheelchair accessible entrance"
   → https://api.qloo.com/v2/insights/?filter.type=urn:entity:place&filter.location.query=40.7831° N, 73.9712° W&filter.tags=urn:tag:accessibility:place:wheelchair_accessible_entrance, urn:tag:offerings:place:vegan_options,urn:tag:dining_options:place:brunch&operator.filter.tags=intersection

IMPORTANT RULES:
1. If the question asks about a specific entity not in the known list above, use tags instead of entity IDs
2. For general queries (like "find restaurants in NYC"), use filter.location.query and filter.tags
3. Only use signal.interests.entities if you're referencing Charlize Theron or Balthazar from the examples
4. When in doubt, prefer using tags over entity IDs

Respond with ONLY a valid JSON object in this format:
{
  "url": "the complete Qloo API URL",
  "explanation": "brief explanation of the URL construction"
}`;

    try {
      const response = await bedrockService.generateText(prompt);
      
      // Extract JSON from response by finding the first { and last }
      const firstBrace = response.indexOf('{');
      const lastBrace = response.lastIndexOf('}');
      
      if (firstBrace === -1 || lastBrace === -1 || firstBrace >= lastBrace) {
        throw new Error('No valid JSON object found in response');
      }
      
      const jsonString = response.substring(firstBrace, lastBrace + 1);
      const parsed = JSON.parse(jsonString);
      
      console.log('Generated Qloo API request:', {
        question,
        url: parsed.url,
        explanation: parsed.explanation
      });
      
      return {
        question,
        url: parsed.url
      };
    } catch (error) {
      console.error('Error generating Qloo request:', error);
      throw new Error('Failed to generate Qloo API request from question');
    }
  }

  extractQlooResults(qlooResponse: any): QlooResultsByTag {
    const resultsByTag: QlooResultsByTag = {};
    
    // Handle multiple response structures: results.entities, entities, or results
    const entities = qlooResponse?.results?.entities || qlooResponse?.entities || qlooResponse?.results || [];
    
    if (!Array.isArray(entities)) {
      return resultsByTag;
    }

    entities.forEach((result: any) => {
      const entity: QlooEntity = {
        name: result.name || 'Unknown',
        entity_id: result.entity_id || result.id || '',
        external_links: this.extractExternalLinks(result.external || result.properties?.external || {}),
        image_url: result.properties?.image?.url || '',
        short_description: result.properties?.short_description || '',
        tags: this.extractTags(result.tags || [])
      };

      // Group by tags
      if (entity.tags.length === 0) {
        // If no tags, put in "Other" category
        if (!resultsByTag['Other']) {
          resultsByTag['Other'] = [];
        }
        resultsByTag['Other'].push(entity);
      } else {
        entity.tags.forEach(tag => {
          if (!resultsByTag[tag.name]) {
            resultsByTag[tag.name] = [];
          }
          resultsByTag[tag.name].push(entity);
        });
      }
    });

    return resultsByTag;
  }

  private extractExternalLinks(external: any): { [key: string]: string } {
    const links: { [key: string]: string } = {};
    
    // Handle both array and object structures for external links
    if (external.instagram) {
      const instagramId = Array.isArray(external.instagram) 
        ? external.instagram[0]?.id 
        : external.instagram.id;
      if (instagramId) {
        links.instagram = `https://www.instagram.com/${instagramId}/`;
      }
    }
    
    if (external.twitter) {
      const twitterId = Array.isArray(external.twitter) 
        ? external.twitter[0]?.id 
        : external.twitter.id;
      if (twitterId) {
        links.twitter = `https://twitter.com/${twitterId}`;
      }
    }
    
    if (external.facebook) {
      const facebookId = Array.isArray(external.facebook) 
        ? external.facebook[0]?.id 
        : external.facebook.id;
      if (facebookId) {
        links.facebook = `https://facebook.com/${facebookId}`;
      }
    }
    
    if (external.youtube) {
      const youtubeId = Array.isArray(external.youtube) 
        ? external.youtube[0]?.id 
        : external.youtube.id;
      if (youtubeId) {
        links.youtube = `https://youtube.com/channel/${youtubeId}`;
      }
    }
    
    if (external.tiktok) {
      const tiktokId = Array.isArray(external.tiktok) 
        ? external.tiktok[0]?.id 
        : external.tiktok.id;
      if (tiktokId) {
        links.tiktok = `https://tiktok.com/@${tiktokId}`;
      }
    }
    
    if (external.website) {
      links.website = external.website;
    }
    
    return links;
  }

  private extractTags(tags: any[]): Array<{ name: string; tag_id: string }> {
    return tags.map(tag => ({
      name: tag.name || 'Unknown Tag', 
      tag_id: tag.tag_id || tag.id || ''
    }));
  }

  async filterRelevantResults(results: any[], question: string, bedrockService: any): Promise<any[]> {
    try {
      // If no results to filter, return empty array
      if (!results || results.length === 0) {
        return results;
      }

      // Create simplified data for Bedrock analysis
      const simplifiedResults = results.map((result, index) => ({
        index,
        id: result.id,
        name: result.name || 'Unknown',
        description: result.properties?.short_description || '',
        tags: (result.tags || []).map((tag: any) => tag.name).join(', ')
      }));

      const prompt = `You are filtering search results for relevance. Given the user question and search results, return only the indices of results that are relevant.

User Question: "${question}"

Search Results:
${JSON.stringify(simplifiedResults, null, 2)}

Return ONLY a JSON array of indices for relevant results. For example: [0, 2, 5]

Be reasonably inclusive - include results that are somewhat related to the question.`;

      const response = await bedrockService.generateText(prompt);
      
      // Extract JSON array from response
      const arrayMatch = response.match(/\[[\d,\s]*\]/);
      if (arrayMatch) {
        const relevantIndices = JSON.parse(arrayMatch[0]);
        return relevantIndices.map((index: number) => results[index]).filter(Boolean);
      }
      
      // If parsing fails, return all results
      console.warn('Failed to parse Bedrock filtering response, returning all results');
      return results;
    } catch (error) {
      console.error('Error filtering results with Bedrock:', error);
      // On error, return all original results
      return results;
    }
  }

  async analyzeResults(qlooResponse: any, originalQuestion: string, bedrockService: any): Promise<AnalysisResult> {
    const prompt = `You are an expert data analyst. Analyze the following Qloo API response data and the original user question to extract meaningful insights.

Original Question: "${originalQuestion}"

Qloo API Response:
${JSON.stringify(qlooResponse, null, 2)}

Based on this data, provide analysis in the following areas:

1. CATEGORIES: What main categories or types of content/entities are represented? (e.g., "Fine Dining", "Entertainment", "Luxury Travel", "Action Movies")

2. TRENDS: What trends can you identify from the data? Look for patterns, popular themes, or emerging interests. (e.g., "Plant-based dining", "Sustainable travel", "Retro gaming")

3. RELATED CONTENT: What related or similar content types are suggested by this data? (e.g., "Similar restaurants", "Related genres", "Comparable destinations")

4. INSIGHTS: Provide 2-3 sentences of key insights about what this data reveals about user preferences, market trends, or content relationships.

Respond with ONLY a valid JSON object in this exact format:
{
  "categories": ["category1", "category2", "category3"],
  "trends": ["trend1", "trend2", "trend3"],
  "relatedContent": ["content1", "content2", "content3"],
  "insights": "Your key insights in 2-3 sentences explaining what this data reveals about preferences and trends."
}

Keep categories, trends, and relatedContent arrays to 3-5 items each. Make insights concise but meaningful.`;

    try {
      const response = await bedrockService.generateText(prompt);
      
      // Extract JSON from response by finding the first { and last }
      const firstBrace = response.indexOf('{');
      const lastBrace = response.lastIndexOf('}');
      
      if (firstBrace === -1 || lastBrace === -1 || firstBrace >= lastBrace) {
        throw new Error('No valid JSON object found in response');
      }
      
      const jsonString = response.substring(firstBrace, lastBrace + 1);
      const parsed = JSON.parse(jsonString);
      
      return {
        categories: parsed.categories || [],
        trends: parsed.trends || [],
        relatedContent: parsed.relatedContent || [],
        insights: parsed.insights || 'No insights available.'
      };
    } catch (error) {
      console.error('Error analyzing Qloo results:', error);
      throw new Error('Failed to analyze Qloo API results');
    }
  }

  async fetchDemographics(entityId: string): Promise<Demographics | null> {
    try {
      const demographicsUrl = `${this.baseUrl.replace('/v2/insights', '')}/v2/insights?filter.type=urn:demographics&signal.interests.entities=${entityId}`;
      console.log('Fetching demographics for entity:', entityId, 'URL:', demographicsUrl);
      
      const response = await this.executeRequest(demographicsUrl);
      
      if (response?.results?.demographics && Array.isArray(response.results.demographics) && response.results.demographics.length > 0) {
        // Find the demographic data for this specific entity
        const entityDemo = response.results.demographics.find((demo: any) => demo.entity_id === entityId);
        if (entityDemo?.query) {
          return {
            age: entityDemo.query.age || {},
            gender: entityDemo.query.gender || {}
          };
        }
        
        // If we can't find by entity_id, use the first demographic result
        const firstDemo = response.results.demographics[0];
        if (firstDemo?.query) {
          return {
            age: firstDemo.query.age || {},
            gender: firstDemo.query.gender || {}
          };
        }
      }
      
      return null;
    } catch (error) {
      console.error('Error fetching demographics:', error);
      return null;
    }
  }

  async fetchBatchDemographics(entityIds: string[]): Promise<{ [entityId: string]: Demographics | null }> {
    try {
      console.log('=== BATCH DEMOGRAPHICS API CALL ===');
      console.log('Entity IDs to fetch:', entityIds);
      console.log('Number of entities:', entityIds.length);
      
      if (entityIds.length === 0) return {};
      
      // Remove duplicates and split into batches to avoid URL length limits
      const uniqueEntityIds = [...new Set(entityIds)];
      const batchSize = 50; // Conservative batch size to avoid URL length issues
      const batches: string[][] = [];
      
      for (let i = 0; i < uniqueEntityIds.length; i += batchSize) {
        batches.push(uniqueEntityIds.slice(i, i + batchSize));
      }
      
      console.log(`Split ${uniqueEntityIds.length} unique entities into ${batches.length} batches of max ${batchSize}`);
      
      const results: { [entityId: string]: Demographics | null } = {};
      
      // Initialize all entities as null
      uniqueEntityIds.forEach(id => {
        results[id] = null;
      });
      
      // Process each batch
      for (let batchIndex = 0; batchIndex < batches.length; batchIndex++) {
        const batch = batches[batchIndex];
        const entityIdsParam = batch.join(',');
        const demographicsUrl = `${this.baseUrl.replace('/v2/insights', '')}/v2/insights?filter.type=urn:demographics&signal.interests.entities=${entityIdsParam}`;
        
        console.log(`Processing batch ${batchIndex + 1}/${batches.length} with ${batch.length} entities`);
        console.log('Batch demographics URL:', demographicsUrl);
        
        try {
          const response = await this.executeRequest(demographicsUrl);
          
          console.log(`=== BATCH ${batchIndex + 1} DEMOGRAPHICS RESPONSE ===`);
          console.log('Response received:', response);
          console.log('Response success:', response?.success);
          console.log('Demographics array:', response?.results?.demographics);
          console.log('Demographics count:', response?.results?.demographics?.length || 0);
          
          if (response?.results?.demographics && Array.isArray(response.results.demographics)) {
            console.log(`Processing demographics results for batch ${batchIndex + 1}...`);
            response.results.demographics.forEach((demo: any) => {
              console.log('Processing demo for entity:', demo.entity_id, 'with data:', demo.query);
              if (demo.entity_id && demo.query) {
                results[demo.entity_id] = {
                  age: demo.query.age || {},
                  gender: demo.query.gender || {}
                };
                console.log('Stored demographics for:', demo.entity_id);
              }
            });
          }
        } catch (batchError) {
          console.error(`Error processing batch ${batchIndex + 1}:`, batchError);
          // Continue with other batches even if one fails
        }
      }
      
      console.log('=== FINAL DEMOGRAPHICS RESULTS ===');
      console.log('Results object:', results);
      console.log('Entities with demographics:', Object.keys(results).filter(id => results[id] !== null));
      console.log('=====================================');
      
      return results;
    } catch (error) {
      console.error('Error fetching batch demographics:', error);
      const results: { [entityId: string]: Demographics | null } = {};
      // Remove duplicates for error case too
      const uniqueEntityIds = [...new Set(entityIds)];
      uniqueEntityIds.forEach(id => {
        results[id] = null;
      });
      return results;
    }
  }
}