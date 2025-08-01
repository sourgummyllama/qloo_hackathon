import React from 'react';
import { Star, TrendingUp, ShoppingCart } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  index: number;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, index }) => {
  const getPopularityColor = (popularity: number) => {
    if (popularity >= 8) return 'text-green-600';
    if (popularity >= 6) return 'text-yellow-600';
    return 'text-gray-600';
  };

  const getPopularityBg = (popularity: number) => {
    if (popularity >= 8) return 'bg-green-100';
    if (popularity >= 6) return 'bg-yellow-100';
    return 'bg-gray-100';
  };

  return (
    <div 
      className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 overflow-hidden group"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-50 to-purple-50 h-48">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = `https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop&crop=center`;
          }}
        />
        <div className={`absolute top-3 right-3 px-2 py-1 rounded-full ${getPopularityBg(product.popularity)} backdrop-blur-sm`}>
          <div className="flex items-center space-x-1">
            <Star className={`w-3 h-3 ${getPopularityColor(product.popularity)}`} />
            <span className={`text-xs font-medium ${getPopularityColor(product.popularity)}`}>
              {product.popularity}/10
            </span>
          </div>
        </div>
      </div>
      
      <div className="p-6">
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-xl font-bold text-gray-800 group-hover:text-indigo-600 transition-colors duration-200">
            {product.name}
          </h3>
          <span className="text-lg font-bold text-indigo-600">
            {product.price}
          </span>
        </div>
        
        <p className="text-gray-600 mb-4 leading-relaxed">
          {product.description}
        </p>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <TrendingUp className="w-4 h-4 text-purple-500" />
            <span className="text-sm text-purple-600 font-medium bg-purple-50 px-2 py-1 rounded-full">
              {product.category}
            </span>
          </div>
          
          <button className="flex items-center space-x-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-4 py-2 rounded-xl hover:from-indigo-600 hover:to-purple-700 transition-all duration-200 transform hover:scale-105">
            <ShoppingCart className="w-4 h-4" />
            <span className="text-sm font-medium">View</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;