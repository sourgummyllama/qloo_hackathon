# Technical Architecture Documentation

## System Overview

The Product Discovery & Market Insights Platform is a sophisticated React-based application that leverages AI and external APIs to provide comprehensive product and market analysis. The system follows a modular, component-based architecture with clear separation of concerns.

## 🏗️ Architecture Patterns

### Component Architecture
```
src/
├── components/           # Reusable UI components
│   ├── QlooSearch.tsx   # Main search interface
│   ├── QlooResultsGrid.tsx # Results display and filtering
│   ├── RelatedProductsModal.tsx # Modal for related products
│   ├── ProductCard.tsx  # Individual product display
│   ├── ProductGrid.tsx  # Grid layout for products
│   ├── TrendSearch.tsx  # Trend search component
│   ├── LoadingState.tsx # Loading indicators
│   ├── ErrorState.tsx   # Error handling display
│   └── ApiKeyModal.tsx  # API configuration modal
├── services/            # External API integrations
│   ├── bedrock.ts      # AWS Bedrock service
│   └── qloo.ts         # Qloo API service
├── types/              # TypeScript type definitions
│   └── index.ts        # Shared interfaces
├── utils/              # Utility functions
│   └── mockData.ts     # Mock data generation
└── App.tsx             # Main application component
```

### Service Layer Pattern
The application implements a clean service layer that abstracts external API interactions:

```typescript
// Service abstraction example
class BedrockService {
  private apiKey: string;
  private region: string;
  private modelId: string;

  async generateText(prompt: string): Promise<string>
  async generateProducts(trend: string): Promise<any>
}

class QlooService {
  private apiKey: string;
  private baseUrl: string;

  async executeRequest(url: string): Promise<any>
  async extractKeywordsAndEntityType(question: string, bedrockService: any): Promise<EntitySearchResult>
  async searchForEntityId(searchQuery: string, entityType: string): Promise<EntitySearchResponse>
}
```

## 🔄 Data Flow Architecture

### 1. Request Processing Pipeline
```
User Input → Validation → AI Processing → API Orchestration → Data Transformation → UI Update
```

#### Step-by-Step Flow:
1. **Input Validation**: Ensure required API keys and valid input
2. **Keyword Extraction**: AWS Bedrock analyzes user query
3. **Entity Classification**: AI determines appropriate entity type
4. **Entity Search**: Qloo API searches for matching entities
5. **Data Enrichment**: Fetch related products and demographics
6. **Relevance Filtering**: AI filters results for quality
7. **Data Organization**: Group and categorize results
8. **UI Rendering**: Display interactive results

### 2. State Management
The application uses React's built-in state management with strategic state lifting:

```typescript
// Main application state
const [products, setProducts] = useState<Product[]>([]);
const [currentTrend, setCurrentTrend] = useState('');
const [isLoading, setIsLoading] = useState(false);
const [error, setError] = useState<string | null>(null);
const [bedrockConfig, setBedrockConfig] = useState<BedrockConfig | null>(null);
const [qlooApiKey, setQlooApiKey] = useState<string | null>(null);

// Component-specific state
const [selectedTags, setSelectedTags] = useState<string[]>([]);
const [selectedEntity, setSelectedEntity] = useState<QlooEntity | null>(null);
const [batchDemographics, setBatchDemographics] = useState<Demographics>({});
```

### 3. Error Handling Strategy
```typescript
// Centralized error handling with graceful degradation
try {
  const aiProducts = await bedrockService.generateProducts(trend);
  setProducts(formattedProducts);
} catch (err) {
  // Specific error type handling
  if (err.message.includes('You don\'t have access to the model')) {
    errorMessage = 'Bedrock model access required...';
  } else if (err.message.includes('UnauthorizedOperation')) {
    errorMessage = 'Invalid Bedrock API key...';
  }
  
  // Fallback to mock data
  const mockProducts = generateMockProducts(trend);
  setProducts(mockProducts);
}
```

## 🔌 API Integration Architecture

### AWS Bedrock Integration
```typescript
// Bedrock API call structure
const response = await fetch(`https://bedrock-runtime.${region}.amazonaws.com/model/${modelId}/converse`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${apiKey}`
  },
  body: JSON.stringify({
    modelId: modelId,
    messages: [{ role: "user", content: [{ text: prompt }] }]
  })
});
```

### Qloo API Integration
```typescript
// Qloo API request pattern
const headers = {
  'X-Api-Key': apiKey,
  'Content-Type': 'application/json',
  'Accept': 'application/json',
};

const response = await fetch(url, {
  method: 'GET',
  headers: headers,
});
```

### Batch Processing Optimization
```typescript
// Efficient batch demographic fetching
async fetchBatchDemographics(entityIds: string[]): Promise<Demographics> {
  const uniqueEntityIds = [...new Set(entityIds)];
  const batchSize = 50; // Avoid URL length limits
  const batches = [];
  
  for (let i = 0; i < uniqueEntityIds.length; i += batchSize) {
    batches.push(uniqueEntityIds.slice(i, i + batchSize));
  }
  
  // Process batches concurrently
  const results = await Promise.allSettled(
    batches.map(batch => this.processBatch(batch))
  );
}
```

## 🎨 UI/UX Architecture

### Component Composition Pattern
```typescript
// Composable component structure
<QlooSearch>
  <SearchInterface />
  <ProgressSteps />
  <QlooResultsGrid>
    <FilterControls />
    <EntityCard />
    <RelatedProductsModal />
  </QlooResultsGrid>
</QlooSearch>
```

### Responsive Design System
```css
/* Mobile-first responsive breakpoints */
.grid {
  @apply grid-cols-1;           /* Mobile: 1 column */
  @apply md:grid-cols-2;        /* Tablet: 2 columns */
  @apply lg:grid-cols-3;        /* Desktop: 3 columns */
  @apply xl:grid-cols-4;        /* Large: 4 columns */
}
```

### Animation System
```css
/* Custom animation utilities */
@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}

@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
}

.animate-shimmer {
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
  animation: shimmer 2s infinite;
}
```

## 🔒 Security Architecture

### API Key Management
```typescript
// Environment-based configuration with fallbacks
React.useEffect(() => {
  const envApiKey = import.meta.env.VITE_BEDROCK_API_KEY;
  const savedConfig = localStorage.getItem('bedrock_config');
  
  if (envApiKey) {
    setBedrockConfig({ apiKey: envApiKey, region: envRegion });
  } else if (savedConfig) {
    setBedrockConfig(JSON.parse(savedConfig));
  }
}, []);
```

### Input Validation
```typescript
// Comprehensive input validation
const handleSubmit = (e: React.FormEvent) => {
  e.preventDefault();
  if (!bedrockConfig) {
    setShowApiKeyModal(true);
    return;
  }
  if (trend.trim()) {
    onSearch(trend.trim());
  }
};
```

## 📊 Performance Architecture

### Optimization Strategies

#### 1. Code Splitting
```typescript
// Lazy loading for modal components
const RelatedProductsModal = React.lazy(() => import('./RelatedProductsModal'));
```

#### 2. Memoization
```typescript
// Expensive computations cached with useMemo
const filteredResultsByTag = React.useMemo(() => {
  const filtered: QlooResultsByTag = {};
  // Complex filtering logic
  return filtered;
}, [resultsByTag, selectedTags, selectedAgeGroups, selectedGenders]);
```

#### 3. Debounced Updates
```typescript
// Prevent excessive API calls
const debouncedSearch = useCallback(
  debounce((query: string) => {
    performSearch(query);
  }, 300),
  []
);
```

#### 4. Image Optimization
```typescript
// Fallback image handling
<img
  src={entity.image_url}
  alt={entity.name}
  onError={(e) => {
    const target = e.target as HTMLImageElement;
    target.src = 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop';
  }}
/>
```

## 🧪 Testing Architecture

### Component Testing Strategy
```typescript
// Example test structure
describe('QlooSearch Component', () => {
  it('should render search interface', () => {
    render(<QlooSearch bedrockConfig={mockConfig} />);
    expect(screen.getByPlaceholderText(/search for any product/i)).toBeInTheDocument();
  });

  it('should handle API errors gracefully', async () => {
    // Mock API failure
    mockBedrockService.generateProducts.mockRejectedValue(new Error('API Error'));
    // Test error handling
  });
});
```

### Integration Testing
```typescript
// End-to-end workflow testing
describe('Product Discovery Workflow', () => {
  it('should complete full discovery process', async () => {
    // 1. User enters product name
    // 2. Keywords extracted
    // 3. Entity search performed
    // 4. Results displayed
    // 5. Filters applied
    // 6. Modal interactions
  });
});
```

## 🚀 Deployment Architecture

### Build Configuration
```typescript
// Vite configuration for optimal builds
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          ui: ['lucide-react'],
          services: ['@aws-sdk/client-bedrock-runtime']
        }
      }
    }
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
```

### Environment Configuration
```bash
# Production environment variables
VITE_BEDROCK_API_KEY=prod_key
VITE_AWS_REGION=us-east-1
VITE_QLOO_API_KEY=prod_qloo_key
VITE_QLOO_API_URL=https://api.qloo.com
```

## 📈 Monitoring & Analytics

### Performance Monitoring
```typescript
// Performance tracking
const trackSearchPerformance = (startTime: number, endTime: number) => {
  const duration = endTime - startTime;
  console.log(`Search completed in ${duration}ms`);
  
  // Send to analytics service
  analytics.track('search_performance', {
    duration,
    timestamp: new Date().toISOString()
  });
};
```

### Error Tracking
```typescript
// Centralized error logging
const logError = (error: Error, context: string) => {
  console.error(`[${context}] ${error.message}`, error);
  
  // Send to error tracking service
  errorTracker.captureException(error, {
    tags: { context },
    extra: { timestamp: new Date().toISOString() }
  });
};
```

## 🔮 Scalability Considerations

### Horizontal Scaling
- **API Rate Limiting**: Implement request queuing and retry logic
- **Caching Layer**: Add Redis for frequently accessed data
- **CDN Integration**: Serve static assets from global CDN

### Vertical Scaling
- **Bundle Optimization**: Tree shaking and code splitting
- **Memory Management**: Proper cleanup of event listeners and subscriptions
- **Database Optimization**: Efficient query patterns and indexing

### Future Architecture Enhancements
- **Microservices**: Split into separate services for different domains
- **Event-Driven Architecture**: Implement pub/sub for real-time updates
- **GraphQL Integration**: Unified data layer for complex queries
- **Progressive Web App**: Offline capabilities and push notifications

---

This technical architecture provides a solid foundation for scaling the Product Discovery platform while maintaining code quality, performance, and user experience.