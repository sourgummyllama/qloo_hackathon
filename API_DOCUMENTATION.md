# API Documentation

## Overview

This document outlines the API integrations, data flows, and technical specifications for the Product Discovery & Market Insights Platform.

## 🔌 External API Integrations

### AWS Bedrock API

#### Configuration
```typescript
interface BedrockConfig {
  apiKey: string;
  region: string;
  modelId: string;
}

// Default configuration
const defaultConfig = {
  region: 'us-east-2',
  modelId: 'anthropic.claude-3-sonnet-20240229-v1:0'
};
```

#### Endpoints

##### Generate Text
**Endpoint**: `https://bedrock-runtime.{region}.amazonaws.com/model/{modelId}/converse`
**Method**: `POST`
**Purpose**: Generate AI responses for keyword extraction and analysis

**Request Structure**:
```json
{
  "modelId": "anthropic.claude-3-sonnet-20240229-v1:0",
  "messages": [
    {
      "role": "user",
      "content": [
        {
          "text": "Your prompt here"
        }
      ]
    }
  ]
}
```

**Response Structure**:
```json
{
  "output": {
    "message": {
      "content": [
        {
          "text": "AI generated response"
        }
      ]
    }
  }
}
```

**Error Handling**:
- `UnauthorizedOperation`: Invalid API key
- `AccessDenied`: Insufficient permissions
- `ThrottlingException`: Rate limit exceeded
- `ValidationException`: Invalid request format

##### Generate Products
**Purpose**: Create product recommendations based on trends
**Implementation**: Uses the same endpoint with specialized prompts

**Prompt Template**:
```typescript
const prompt = `Given the trend "${trend}", suggest 6 relevant products that would be popular. For each product, provide:
- name: A catchy product name
- description: Brief description (max 100 characters)
- category: Product category
- price: Estimated price range
- popularity: Score from 1-10

Respond in JSON format with an array of products.`;
```

### Qloo API

#### Configuration
```typescript
interface QlooConfig {
  apiKey: string;
  baseUrl: string;
}

// Default configuration
const defaultConfig = {
  baseUrl: 'https://hackathon.api.qloo.com'
};
```

#### Authentication
```typescript
const headers = {
  'X-Api-Key': apiKey,
  'Content-Type': 'application/json',
  'Accept': 'application/json',
};
```

#### Endpoints

##### Entity Search
**Endpoint**: `{baseUrl}/search`
**Method**: `GET`
**Purpose**: Search for entities by query and type

**Parameters**:
- `query`: Search term (URL encoded)
- `types`: Entity type filter (URL encoded)
- `take`: Number of results (default: 20)
- `sort_by`: Sorting method (default: 'match')

**Example Request**:
```
GET https://hackathon.api.qloo.com/search?query=iPhone&types=urn:entity:brand&take=20&sort_by=match
```

**Response Structure**:
```json
{
  "results": [
    {
      "id": "entity-id-123",
      "name": "iPhone",
      "types": ["urn:entity:brand"],
      "properties": {
        "short_description": "Apple's flagship smartphone",
        "image": {
          "url": "https://example.com/image.jpg"
        }
      }
    }
  ]
}
```

##### Insights
**Endpoint**: `{baseUrl}/v2/insights`
**Method**: `GET`
**Purpose**: Get insights and related entities

**Parameters**:
- `filter.type`: Type of entities to return
- `signal.interests.entities`: Entity IDs for interest signals
- `signal.interests.tags`: Tag URNs for interest signals
- `filter.location.query`: Location filter
- `filter.tags`: Tag filters
- `operator.filter.tags`: Tag combination operator

**Example Request**:
```
GET https://hackathon.api.qloo.com/v2/insights?filter.type=urn:entity:brand&signal.interests.entities=entity-id-123
```

**Response Structure**:
```json
{
  "results": [
    {
      "entity_id": "related-entity-456",
      "name": "Related Brand",
      "properties": {
        "short_description": "Description of related brand",
        "image": {
          "url": "https://example.com/related-image.jpg"
        },
        "external": {
          "instagram": {
            "id": "brandname"
          },
          "twitter": {
            "id": "brandhandle"
          }
        }
      },
      "tags": [
        {
          "name": "Technology",
          "tag_id": "tag-123"
        }
      ]
    }
  ]
}
```

##### Demographics
**Endpoint**: `{baseUrl}/v2/insights`
**Method**: `GET`
**Purpose**: Get demographic data for entities

**Parameters**:
- `filter.type`: `urn:demographics`
- `signal.interests.entities`: Comma-separated entity IDs

**Example Request**:
```
GET https://hackathon.api.qloo.com/v2/insights?filter.type=urn:demographics&signal.interests.entities=entity-1,entity-2
```

**Response Structure**:
```json
{
  "results": {
    "demographics": [
      {
        "entity_id": "entity-1",
        "query": {
          "age": {
            "24_and_younger": 0.15,
            "25_to_29": 0.25,
            "30_to_34": 0.20,
            "35_to_44": 0.25,
            "45_to_54": 0.10,
            "55_and_older": 0.05
          },
          "gender": {
            "male": 0.45,
            "female": 0.55
          }
        }
      }
    ]
  }
}
```

## 🔄 API Workflow Implementation

### 1. Keyword Extraction Workflow
```typescript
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
- urn:entity:tag (for general tags, genres, categories)
- urn:demographics (for demographic data)
- urn:entity:offer (for deals, offers)
- urn:entity:editorial (for articles, content)

Respond with ONLY a valid JSON object in this format:
{
  "keywords": ["keyword1", "keyword2"],
  "entityType": "urn:entity:type",
  "searchQuery": "search query for Qloo API"
}`;

  const response = await bedrockService.generateText(prompt);
  return JSON.parse(this.extractJSON(response));
}
```

### 2. Entity Search Implementation
```typescript
async searchForEntityId(searchQuery: string, entityType: string): Promise<EntitySearchResponse> {
  const encodedQuery = encodeURIComponent(searchQuery);
  const encodedType = encodeURIComponent(entityType);
  const searchUrl = `${this.baseUrl.replace('/v2/insights', '')}/search?query=${encodedQuery}&types=${encodedType}&take=20&sort_by=match`;
  
  const response = await this.executeRequest(searchUrl);
  
  let entityId = null;
  if (response?.results?.length > 0) {
    entityId = response.results[0].id;
  }
  
  return { entityId, rawResponse: response };
}
```

### 3. Batch Demographics Processing
```typescript
async fetchBatchDemographics(entityIds: string[]): Promise<{ [entityId: string]: Demographics | null }> {
  const uniqueEntityIds = [...new Set(entityIds)];
  const batchSize = 50;
  const batches = [];
  
  for (let i = 0; i < uniqueEntityIds.length; i += batchSize) {
    batches.push(uniqueEntityIds.slice(i, i + batchSize));
  }
  
  const results: { [entityId: string]: Demographics | null } = {};
  
  for (const batch of batches) {
    const entityIdsParam = batch.join(',');
    const demographicsUrl = `${this.baseUrl}/v2/insights?filter.type=urn:demographics&signal.interests.entities=${entityIdsParam}`;
    
    try {
      const response = await this.executeRequest(demographicsUrl);
      
      if (response?.results?.demographics) {
        response.results.demographics.forEach((demo: any) => {
          if (demo.entity_id && demo.query) {
            results[demo.entity_id] = {
              age: demo.query.age || {},
              gender: demo.query.gender || {}
            };
          }
        });
      }
    } catch (error) {
      console.error('Batch demographics error:', error);
    }
  }
  
  return results;
}
```

## 📊 Data Models

### Core Interfaces

#### Product
```typescript
interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  price: string;
  popularity: number;
  imageUrl: string;
}
```

#### QlooEntity
```typescript
interface QlooEntity {
  name: string;
  entity_id: string;
  external_links: { [key: string]: string };
  image_url: string;
  short_description: string;
  tags: Array<{ name: string; tag_id: string }>;
}
```

#### Demographics
```typescript
interface Demographics {
  age: {
    "24_and_younger": number;
    "25_to_29": number;
    "30_to_34": number;
    "35_to_44": number;
    "45_to_54": number;
    "55_and_older": number;
  };
  gender: {
    male: number;
    female: number;
  };
}
```

#### EntitySearchResult
```typescript
interface EntitySearchResult {
  keywords: string[];
  entityType: string;
  searchQuery: string;
  entityId?: string;
}
```

#### QlooResultsByTag
```typescript
interface QlooResultsByTag {
  [tagName: string]: QlooEntity[];
}
```

## 🔧 Error Handling

### API Error Types
```typescript
enum APIErrorType {
  UNAUTHORIZED = 'UnauthorizedOperation',
  ACCESS_DENIED = 'AccessDenied',
  THROTTLING = 'ThrottlingException',
  VALIDATION = 'ValidationException',
  NOT_FOUND = 'NotFound',
  RATE_LIMIT = 'RateLimitExceeded'
}
```

### Error Handler Implementation
```typescript
const handleAPIError = (error: Error, context: string): string => {
  if (error.message.includes('You don\'t have access to the model')) {
    return 'Bedrock model access required. Please ensure you have access to Claude v2 model.';
  } else if (error.message.includes('UnauthorizedOperation') || error.message.includes('Unauthorized')) {
    return 'Invalid API key. Please check your API key.';
  } else if (error.message.includes('AccessDenied')) {
    return 'Access denied. Please check your API key permissions.';
  } else if (error.message.includes('ThrottlingException')) {
    return 'Rate limit exceeded. Please wait a moment and try again.';
  } else if (error.message.includes('429')) {
    return 'Too many requests. Please wait before trying again.';
  }
  
  return `${context} error: ${error.message}`;
};
```

## 🚀 Performance Optimizations

### Request Batching
```typescript
// Batch multiple entity requests to reduce API calls
const batchEntityRequests = async (entityIds: string[], batchSize: number = 50) => {
  const batches = [];
  for (let i = 0; i < entityIds.length; i += batchSize) {
    batches.push(entityIds.slice(i, i + batchSize));
  }
  
  return Promise.allSettled(
    batches.map(batch => processEntityBatch(batch))
  );
};
```

### Response Caching
```typescript
// Simple in-memory cache for API responses
class APICache {
  private cache = new Map<string, { data: any; timestamp: number }>();
  private ttl = 5 * 60 * 1000; // 5 minutes

  get(key: string): any | null {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < this.ttl) {
      return cached.data;
    }
    this.cache.delete(key);
    return null;
  }

  set(key: string, data: any): void {
    this.cache.set(key, { data, timestamp: Date.now() });
  }
}
```

### Request Deduplication
```typescript
// Prevent duplicate requests for the same data
class RequestDeduplicator {
  private pendingRequests = new Map<string, Promise<any>>();

  async dedupe<T>(key: string, requestFn: () => Promise<T>): Promise<T> {
    if (this.pendingRequests.has(key)) {
      return this.pendingRequests.get(key);
    }

    const promise = requestFn().finally(() => {
      this.pendingRequests.delete(key);
    });

    this.pendingRequests.set(key, promise);
    return promise;
  }
}
```

## 📈 Rate Limiting & Quotas

### Bedrock API Limits
- **Requests per minute**: 1000 (varies by region)
- **Tokens per minute**: 200,000 (varies by model)
- **Concurrent requests**: 10

### Qloo API Limits
- **Requests per minute**: Varies by plan
- **Daily quota**: Varies by plan
- **Concurrent requests**: 5-10

### Rate Limiting Implementation
```typescript
class RateLimiter {
  private requests: number[] = [];
  private maxRequests: number;
  private timeWindow: number;

  constructor(maxRequests: number, timeWindowMs: number) {
    this.maxRequests = maxRequests;
    this.timeWindow = timeWindowMs;
  }

  async checkLimit(): Promise<void> {
    const now = Date.now();
    this.requests = this.requests.filter(time => now - time < this.timeWindow);

    if (this.requests.length >= this.maxRequests) {
      const oldestRequest = Math.min(...this.requests);
      const waitTime = this.timeWindow - (now - oldestRequest);
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }

    this.requests.push(now);
  }
}
```

## 🔒 Security Best Practices

### API Key Management
```typescript
// Secure API key handling
const getAPIKey = (keyName: string): string | null => {
  // Priority: Environment variables > Local storage > User input
  return import.meta.env[keyName] || 
         localStorage.getItem(keyName) || 
         null;
};

// Validate API key format
const validateAPIKey = (key: string, type: 'bedrock' | 'qloo'): boolean => {
  if (type === 'bedrock') {
    return /^[A-Za-z0-9+/=]{40,}$/.test(key);
  } else if (type === 'qloo') {
    return /^[A-Za-z0-9-]{32,}$/.test(key);
  }
  return false;
};
```

### Request Sanitization
```typescript
// Sanitize user input before API calls
const sanitizeInput = (input: string): string => {
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove potential HTML
    .substring(0, 500); // Limit length
};
```

### CORS Configuration
```typescript
// Ensure proper CORS headers for API requests
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Api-Key",
};
```

---

This API documentation provides comprehensive guidance for integrating with the external services and maintaining the Product Discovery platform's functionality.