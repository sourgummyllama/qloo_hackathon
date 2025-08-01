import React from 'react';
import { Sparkles, TrendingUp } from 'lucide-react';

const LoadingState: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto mt-12">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full mb-4 animate-pulse">
          <Sparkles className="w-8 h-8 text-white animate-spin" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          Discovering Products...
        </h2>
        <p className="text-gray-600">
          Our AI is analyzing trends and finding the best products for you
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, index) => (
          <div 
            key={index}
            className="bg-white rounded-2xl shadow-lg overflow-hidden animate-pulse"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <div className="bg-gray-200 h-48"></div>
            <div className="p-6">
              <div className="h-6 bg-gray-200 rounded mb-3"></div>
              <div className="h-4 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-2/3 mb-4"></div>
              <div className="flex items-center justify-between">
                <div className="h-6 bg-gray-200 rounded w-20"></div>
                <div className="h-8 bg-gray-200 rounded w-16"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LoadingState;