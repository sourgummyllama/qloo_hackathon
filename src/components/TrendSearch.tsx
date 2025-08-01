import React, { useState } from 'react';
import { Search, Sparkles, TrendingUp } from 'lucide-react';

interface TrendSearchProps {
  onSearch: (trend: string) => void;
  isLoading: boolean;
}

const TrendSearch: React.FC<TrendSearchProps> = ({ onSearch, isLoading }) => {
  const [trend, setTrend] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (trend.trim()) {
      onSearch(trend.trim());
    }
  };

  const popularTrends = [
    'Sustainable Fashion',
    'AI Productivity Tools',
    'Home Fitness',
    'Plant-Based Foods',
    'Remote Work Setup',
    'Mental Wellness'
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full mb-4">
          <TrendingUp className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-4xl font-bold text-gray-800 mb-2">
          Trend Product Discovery
        </h1>
        <p className="text-lg text-gray-600">
          Enter any trend to discover relevant products powered by AI
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mb-8">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            value={trend}
            onChange={(e) => setTrend(e.target.value)}
            placeholder="Enter a trend (e.g., sustainable living, AI tools, fitness tech...)"
            className="block w-full pl-12 pr-32 py-4 text-lg border border-gray-300 rounded-2xl shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
            disabled={isLoading}
          />
          <div className="absolute inset-y-0 right-0 flex items-center pr-2">
            <button
              type="submit"
              disabled={isLoading || !trend.trim()}
              className="inline-flex items-center px-6 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium rounded-xl hover:from-indigo-600 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Discovering...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Discover
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      <div className="text-center">
        <p className="text-sm text-gray-500 mb-3">Popular trends to try:</p>
        <div className="flex flex-wrap justify-center gap-2">
          {popularTrends.map((popularTrend) => (
            <button
              key={popularTrend}
              onClick={() => setTrend(popularTrend)}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-sm hover:bg-gray-200 transition-colors duration-200"
              disabled={isLoading}
            >
              {popularTrend}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TrendSearch;