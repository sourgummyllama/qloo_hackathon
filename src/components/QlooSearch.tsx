import React, { useState } from 'react';
import { Search, Database, ExternalLink, Copy, CheckCircle, TrendingUp, Tag, Users } from 'lucide-react';
import { QlooService, QlooRequest, EntitySearchResult } from '../services/qloo';
import { BedrockService } from '../services/bedrock';
import QlooResultsGrid from './QlooResultsGrid';

interface QlooSearchProps {
  bedrockConfig: { apiKey: string; region: string; modelId: string } | null;
  qlooApiKey: string | null;
  qlooBaseUrl: string;
}

interface AnalysisResult {
  categories: string[];
  trends: string[];
  relatedContent: string[];
  insights: string;
}

const QlooSearch: React.FC<QlooSearchProps> = ({ bedrockConfig, qlooApiKey, qlooBaseUrl }) => {
  const [question, setQuestion] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [entitySearch, setEntitySearch] = useState<EntitySearchResult | null>(null);
  const [searchResponse, setSearchResponse] = useState<any>(null);
  const [extractedEntityId, setExtractedEntityId] = useState<string | null>(null);
  const [generatedRequest, setGeneratedRequest] = useState<QlooRequest | null>(null);
  const [qlooEntitiesByTag, setQlooEntitiesByTag] = useState<{ [tagName: string]: QlooEntity[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSearch = async () => {
    if (!bedrockConfig || !qlooApiKey || !qlooBaseUrl || !question.trim()) return;

    setIsExtracting(true);
    setIsSearching(true);
    setIsGenerating(true);
    setIsExecuting(true);
    setIsAnalyzing(true);
    setError(null);
    setEntitySearch(null);
    setSearchResponse(null);
    setExtractedEntityId(null);
    setGeneratedRequest(null);
    setQlooEntitiesByTag(null);

    try {
      const bedrockService = new BedrockService(bedrockConfig.region, bedrockConfig.apiKey, bedrockConfig.modelId);
      const qlooService = new QlooService(qlooApiKey, qlooBaseUrl);
      
      // Step 1: Extract keywords and entity type
      const entitySearchResult = await qlooService.extractKeywordsAndEntityType(question, bedrockService);
      setEntitySearch(entitySearchResult);
      setIsExtracting(false);

      // Step 2: Search for entity ID
      console.log('=== STEP 2: SEARCHING FOR ENTITY ID ===');
      console.log('Search query:', entitySearchResult.searchQuery);
      console.log('Entity type:', entitySearchResult.entityType);
      
      const searchResult = await qlooService.searchForEntityId(entitySearchResult.searchQuery, entitySearchResult.entityType);
      const { entityId, rawResponse: searchResp } = searchResult;
      
      console.log('Search response received:', searchResp);
      setSearchResponse(searchResp);
      
      if (entityId) {
        setExtractedEntityId(entityId);
        entitySearchResult.entityId = entityId;
        setEntitySearch({ ...entitySearchResult });
      }
      setIsSearching(false);

      // Step 3: Generate insights request using entity ID
      let insightsUrl = '';
      if (entityId) {
        insightsUrl = qlooService.generateInsightsRequest(entityId, entitySearchResult.entityType);
      } else {
        // No entity ID found, skip insights and proceed with search results
        console.log('No entity ID found, proceeding with search results only');
      }
      setIsGenerating(false);

      // Step 4: Execute the insights request (only if we have an entity ID)
      let insightsResp = null;
      if (entityId && insightsUrl) {
        insightsResp = await qlooService.executeRequest(insightsUrl);
      }
      setIsExecuting(false);

      // Step 5: Filter results for relevance using Bedrock
      let finalResponse = insightsResp || searchResp;
      if (finalResponse && finalResponse.results) {
        const filteredResults = await qlooService.filterRelevantResults(
          finalResponse.results, 
          question, 
          bedrockService
        );
        finalResponse = { ...finalResponse, results: filteredResults };
      }

      // Step 6: Extract and process the filtered results
      const extractedResults = qlooService.extractQlooResults(finalResponse);
      setQlooEntitiesByTag(extractedResults);
      setIsAnalyzing(false);

    } catch (err) {
      console.error('Error in workflow:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to process request';
      if (errorMessage.includes('429') || errorMessage.includes('Too many requests')) {
        setError('Rate limit exceeded. Please wait a moment and try again.');
      } else {
        setError(errorMessage);
      }
      setIsExtracting(false);
      setIsSearching(false);
      setIsGenerating(false);
      setIsExecuting(false);
      setIsAnalyzing(false);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const sampleQuestions = [
    'iPhone',
    'Tesla Model 3',
    'Nike Air Jordan',
    'korean skincare',
    'PlayStation 5',
    'AirPods Pro',
    'Samsung Galaxy',
    'gothic clothing',
    'iPad',
    'vegan makeup',
    'Dyson vacuum',
    'Instant Pot'
  ];

  return (
    <div className="max-w-6xl mx-auto mt-8">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-purple-600 via-pink-600 to-indigo-700 rounded-3xl shadow-2xl mb-8 border border-white/10">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full -translate-y-48 translate-x-48 animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full translate-y-32 -translate-x-32 animate-pulse"></div>
        <div className="absolute top-1/2 left-1/2 w-32 h-32 bg-gradient-to-r from-yellow-400/10 to-orange-400/10 rounded-full -translate-x-16 -translate-y-16 animate-bounce"></div>
        
        {/* Floating particles */}
        <div className="absolute top-20 left-20 w-2 h-2 bg-white/30 rounded-full animate-ping"></div>
        <div className="absolute top-32 right-32 w-1 h-1 bg-white/40 rounded-full animate-ping" style={{animationDelay: '1s'}}></div>
        <div className="absolute bottom-20 right-20 w-3 h-3 bg-white/20 rounded-full animate-ping" style={{animationDelay: '2s'}}></div>
        <div className="absolute bottom-32 left-32 w-1.5 h-1.5 bg-white/35 rounded-full animate-ping" style={{animationDelay: '0.5s'}}></div>
        
        <div className="relative z-10 text-center py-16 px-8">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-white/20 backdrop-blur-sm rounded-3xl mb-6 shadow-2xl relative overflow-hidden group border border-white/30">
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/30 to-orange-500/30 opacity-0 group-hover:opacity-100 transition-all duration-500 animate-pulse"></div>
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
            <TrendingUp className="w-12 h-12 text-white relative z-10 transform group-hover:scale-125 group-hover:rotate-12 transition-all duration-500 drop-shadow-lg" />
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight tracking-tight">
            Product Discovery
            <span className="block text-4xl md:text-5xl bg-gradient-to-r from-yellow-300 via-orange-300 to-pink-300 bg-clip-text text-transparent animate-pulse">
              & Market Insights
            </span>
          </h1>
          <p className="text-xl md:text-2xl text-white/90 max-w-3xl mx-auto leading-relaxed font-light">
            Discover related brands, audience demographics, and market trends for any product
          </p>
          
          {/* Decorative elements */}
          <div className="flex justify-center space-x-4 mt-8">
            <div className="w-16 h-0.5 bg-gradient-to-r from-transparent via-white/50 to-transparent"></div>
            <div className="w-2 h-2 bg-white/60 rounded-full animate-pulse"></div>
            <div className="w-16 h-0.5 bg-gradient-to-r from-transparent via-white/50 to-transparent"></div>
          </div>
        </div>
      </div>

      {/* Search Section */}
      <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 mb-8 border border-gray-100 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500"></div>
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-gradient-to-br from-purple-100/30 to-pink-100/30 rounded-full"></div>
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-gradient-to-tr from-indigo-100/30 to-purple-100/30 rounded-full"></div>
        
      <div className="text-center mb-6">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent mb-3">
            Start Your Discovery
          </h2>
          <p className="text-lg text-gray-600 font-medium">
            Enter any product name to unlock comprehensive market insights
          </p>
      </div>

      <div className="mb-6">
        <div className="relative group mb-6">
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Search for any product like 'iPhone', 'Tesla Model 3', 'Nike Air Jordan', or 'Dyson vacuum'"
            className="w-full px-6 py-5 border-2 border-gray-200 rounded-2xl focus:ring-4 focus:ring-purple-500/20 focus:border-purple-500 resize-none h-32 text-lg placeholder-gray-400 transition-all duration-300 group-hover:border-gray-300 shadow-lg hover:shadow-xl bg-white/80 backdrop-blur-sm"
            disabled={isExtracting || isSearching || isGenerating || isExecuting || isAnalyzing}
          />
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
          <div className="absolute bottom-3 right-3 text-xs text-gray-400 font-medium bg-white/80 px-2 py-1 rounded-lg">
            Press Enter to search
          </div>
        </div>
        
        <div className="flex justify-between items-center mt-6">
          <button
            onClick={handleSearch}
            disabled={isGenerating || isExecuting || isAnalyzing || !bedrockConfig || !qlooApiKey || !qlooBaseUrl || !question.trim()}
            className="inline-flex items-center px-10 py-4 bg-gradient-to-r from-purple-600 via-pink-600 to-indigo-600 text-white font-bold rounded-2xl hover:from-purple-700 hover:via-pink-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:-translate-y-1 hover:scale-105 text-lg relative overflow-hidden group"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
            {isExtracting || isSearching || isGenerating || isExecuting || isAnalyzing ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                {isExtracting ? 'Extracting Keywords...' : 
                 isSearching ? 'Finding Entity...' :
                 isGenerating ? 'Generating Request...' : 
                 isExecuting ? 'Fetching Data...' : 
                 'Processing Results...'}
              </>
            ) : (
              <>
                <Search className="w-5 h-5 mr-3 group-hover:rotate-12 transition-transform duration-300" />
                Discover Trends
              </>
            )}
          </button>

          {(!bedrockConfig || !qlooApiKey || !qlooBaseUrl) && (
            <div className="bg-gradient-to-r from-red-50 to-pink-50 border border-red-200 rounded-xl px-4 py-3 shadow-lg">
              <p className="text-sm text-red-700 font-medium">
              {!bedrockConfig ? 'Bedrock API key required' : !qlooApiKey ? 'Qloo API key required' : 'Qloo API URL required'}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mb-6">
        <p className="text-sm font-bold text-gray-700 mb-4 uppercase tracking-wide">Popular searches:</p>
        <div className="flex flex-wrap gap-3">
          {sampleQuestions.map((search, index) => (
            <button
              key={index}
              onClick={() => setQuestion(search)}
              className="px-5 py-2.5 bg-gradient-to-r from-gray-50 to-gray-100 text-gray-700 rounded-full text-sm font-semibold hover:from-purple-50 hover:to-pink-50 hover:text-purple-700 transition-all duration-300 border border-gray-200 hover:border-purple-300 shadow-md hover:shadow-lg transform hover:-translate-y-1 hover:scale-105 relative overflow-hidden group"
              disabled={isExtracting || isSearching || isGenerating || isExecuting || isAnalyzing}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-purple-400/0 via-pink-400/10 to-purple-400/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <span className="relative z-10">{search}</span>
            </button>
          ))}
        </div>
      </div>
      </div>

      {/* Progress Steps */}
      {(isExtracting || isSearching || isAnalyzing || entitySearch) && (
        <div className="mb-8 p-8 bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 rounded-3xl border border-blue-200 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500"></div>
          <div className="absolute -top-12 -right-12 w-24 h-24 bg-blue-200/20 rounded-full animate-pulse"></div>
          <div className="absolute -bottom-12 -left-12 w-24 h-24 bg-purple-200/20 rounded-full animate-pulse"></div>
          
          <div className="flex items-center justify-center space-x-8">
            <div className={`flex flex-col items-center space-y-3 ${!isExtracting && entitySearch ? 'text-green-600' : 'text-gray-600'}`}>
              <div className={`w-16 h-16 rounded-full flex items-center justify-center transition-all duration-500 border-2 ${!isExtracting && entitySearch ? 'bg-green-100 shadow-2xl border-green-300' : isExtracting ? 'bg-blue-100 shadow-xl border-blue-300' : 'bg-gray-200 border-gray-300'}`}>
                {!isExtracting && entitySearch ? <CheckCircle className="w-8 h-8 animate-bounce" /> : 
                 isExtracting ? <div className="w-6 h-6 bg-blue-500 rounded-full animate-spin"></div> :
                 <div className="w-4 h-4 bg-gray-400 rounded-full"></div>}
              </div>
              <span className="text-sm font-bold">Extract Keywords</span>
            </div>
            
            <div className="w-12 h-1 bg-gradient-to-r from-gray-300 to-gray-400 rounded-full"></div>
            
            <div className={`flex flex-col items-center space-y-3 ${!isSearching && searchResponse ? 'text-green-600' : 'text-gray-600'}`}>
              <div className={`w-16 h-16 rounded-full flex items-center justify-center transition-all duration-500 border-2 ${!isSearching && searchResponse ? 'bg-green-100 shadow-2xl border-green-300' : isSearching ? 'bg-blue-100 shadow-xl border-blue-300' : 'bg-gray-200 border-gray-300'}`}>
                {!isSearching && searchResponse ? <CheckCircle className="w-8 h-8 animate-bounce" /> : 
                 isSearching ? <div className="w-6 h-6 bg-blue-500 rounded-full animate-spin"></div> :
                 <div className="w-4 h-4 bg-gray-400 rounded-full"></div>}
              </div>
              <span className="text-sm font-bold">Search Entities</span>
            </div>
            
            <div className="w-12 h-1 bg-gradient-to-r from-gray-300 to-gray-400 rounded-full"></div>
            
            <div className={`flex flex-col items-center space-y-3 ${!isAnalyzing && qlooEntitiesByTag ? 'text-green-600' : 'text-gray-600'}`}>
              <div className={`w-16 h-16 rounded-full flex items-center justify-center transition-all duration-500 border-2 ${!isAnalyzing && qlooEntitiesByTag ? 'bg-green-100 shadow-2xl border-green-300' : isAnalyzing ? 'bg-blue-100 shadow-xl border-blue-300' : 'bg-gray-200 border-gray-300'}`}>
                {!isAnalyzing && qlooEntitiesByTag ? <CheckCircle className="w-8 h-8 animate-bounce" /> : 
                 isAnalyzing ? <div className="w-6 h-6 bg-blue-500 rounded-full animate-spin"></div> :
                 <div className="w-4 h-4 bg-gray-400 rounded-full"></div>}
              </div>
              <span className="text-sm font-bold">Process Results</span>
            </div>
          </div>
        </div>
      )}

      {qlooEntitiesByTag && (
        <QlooResultsGrid 
          resultsByTag={qlooEntitiesByTag} 
          qlooApiKey={qlooApiKey}
          qlooBaseUrl={qlooBaseUrl}
        />
      )}

      {error && (
        <div className="p-6 bg-gradient-to-r from-red-50 to-pink-50 border border-red-200 rounded-3xl shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 to-pink-500"></div>
          <p className="text-red-700 font-semibold text-lg">{error}</p>
        </div>
      )}
    </div>
  );
};

export default QlooSearch;