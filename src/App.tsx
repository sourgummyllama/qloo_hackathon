import React, { useState, useCallback } from 'react';
import TrendSearch from './components/TrendSearch';
import ProductGrid from './components/ProductGrid';
import QlooSearch from './components/QlooSearch';
import LoadingState from './components/LoadingState';
import ErrorState from './components/ErrorState';
import ApiKeyModal from './components/ApiKeyModal';
import { BedrockService } from './services/bedrock';
import { generateMockProducts } from './utils/mockData';
import { Product } from './types';

function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [currentTrend, setCurrentTrend] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bedrockConfig, setBedrockConfig] = useState<{
    apiKey: string;
    region: string;
    modelId: string;
  } | null>(null);
  const [qlooApiKey, setQlooApiKey] = useState<string | null>(null);
  const [qlooBaseUrl, setQlooBaseUrl] = useState<string>('');
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);

  const handleApiKeySubmit = (apiKey: string, region: string, qlooKey?: string) => {
    const envModelId = import.meta.env.VITE_BEDROCK_MODEL_ID || 'anthropic.claude-3-sonnet-20240229-v1:0';
    const config = { apiKey, region, modelId: envModelId };
    setBedrockConfig(config);
    if (qlooKey) {
      setQlooApiKey(qlooKey);
      localStorage.setItem('qloo_api_key', qlooKey);
    }
    setShowApiKeyModal(false);
    localStorage.setItem('bedrock_config', JSON.stringify(config));
  };

  const searchProducts = useCallback(async (trend: string) => {
    if (!bedrockConfig) {
      setShowApiKeyModal(true);
      return;
    }

    setIsLoading(true);
    setError(null);
    setCurrentTrend(trend);

    try {
      const bedrockService = new BedrockService(
        bedrockConfig.region,
        bedrockConfig.apiKey,
        bedrockConfig.modelId
      );
      const aiProducts = await bedrockService.generateProducts(trend);
      
      // Transform AI response to our Product format
      const formattedProducts: Product[] = aiProducts.map((product: any, index: number) => ({
        id: `${Date.now()}-${index}`,
        name: product.name || `Product ${index + 1}`,
        description: product.description || 'AI-generated product description',
        category: product.category || 'General',
        price: product.price || '$49-99',
        popularity: product.popularity || Math.floor(Math.random() * 4) + 6,
        imageUrl: `https://images.unsplash.com/photo-${1560472354 + index}?w=400&h=300&fit=crop&crop=center`
      }));

      setProducts(formattedProducts);
    } catch (err) {
      console.error('Error fetching products:', err);
      
      // Check for specific error types and provide appropriate messages
      let errorMessage = 'Failed to connect to AWS Bedrock. Using demo data instead.';
      
      if (err instanceof Error) {
        if (err.message.includes('You don\'t have access to the model')) {
          errorMessage = 'Bedrock model access required. Please ensure you have access to Claude v2 model. Using demo data for now.';
        } else if (err.message.includes('UnauthorizedOperation') || err.message.includes('InvalidUserID.NotFound') || err.message.includes('Unauthorized')) {
          errorMessage = 'Invalid Bedrock API key. Please check your API key. Using demo data for now.';
        } else if (err.message.includes('AccessDenied')) {
          errorMessage = 'Bedrock access denied. Please check your API key permissions. Using demo data for now.';
        } else if (err.message.includes('ThrottlingException')) {
          errorMessage = 'Bedrock rate limit exceeded. Please wait a moment and try again. Using demo data for now.';
        }
      }
      
      setError(errorMessage);
      const mockProducts = generateMockProducts(trend);
      setProducts(mockProducts);
    } finally {
      setIsLoading(false);
    }
  }, [bedrockConfig]);

  const handleRetry = () => {
    if (currentTrend) {
      searchProducts(currentTrend);
    }
  };

  React.useEffect(() => {
    // Check for environment variables first, then localStorage
    const envApiKey = import.meta.env.VITE_BEDROCK_API_KEY;
    const envRegion = import.meta.env.VITE_AWS_REGION || 'us-east-2';
    const envModelId = import.meta.env.VITE_BEDROCK_MODEL_ID || 'anthropic.claude-3-sonnet-20240229-v1:0';
    const envQlooKey = import.meta.env.VITE_QLOO_API_KEY;
    const savedConfig = localStorage.getItem('bedrock_config');
    const savedQlooKey = localStorage.getItem('qloo_api_key');
    const envQlooUrl = import.meta.env.VITE_QLOO_API_URL || 'https://hackathon.api.qloo.com/v2/insights';
    
    if (envApiKey) {
      setBedrockConfig({
        apiKey: envApiKey,
        region: envRegion,
        modelId: envModelId
      });
    } else if (savedConfig) {
      const savedConfigData = JSON.parse(savedConfig);
      setBedrockConfig({
        ...savedConfigData,
        modelId: savedConfigData.modelId || envModelId
      });
    }
    
    if (envQlooKey) {
      setQlooApiKey(envQlooKey);
    } else if (savedQlooKey) {
      setQlooApiKey(savedQlooKey);
    }
    
    setQlooBaseUrl(envQlooUrl);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="container mx-auto px-4 py-8">
        <QlooSearch bedrockConfig={bedrockConfig} qlooApiKey={qlooApiKey} qlooBaseUrl={qlooBaseUrl} />

        <ApiKeyModal
          isOpen={showApiKeyModal}
          onSubmit={handleApiKeySubmit}
          onClose={() => setShowApiKeyModal(false)}
        />
      </div>

      <footer className="mt-16 py-8 text-center text-gray-500">
        <p className="text-sm">
          Powered by AWS Bedrock • Discover trending products with AI
        </p>
      </footer>
    </div>
  );
}

export default App;