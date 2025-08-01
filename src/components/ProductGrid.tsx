import React from 'react';
import ProductCard from './ProductCard';
import { Product } from '../types';
import { Package, TrendingUp } from 'lucide-react';

interface ProductGridProps {
  products: Product[];
  trend: string;
}

const ProductGrid: React.FC<ProductGridProps> = ({ products, trend }) => {
  if (products.length === 0) {
    return null;
  }

  return (
    <div className="max-w-7xl mx-auto mt-12">
      <div className="text-center mb-8">
        <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-4 py-2 rounded-full mb-4">
          <TrendingUp className="w-5 h-5" />
          <span className="font-medium">Trending Products</span>
        </div>
        <h2 className="text-3xl font-bold text-gray-800 mb-2">
          Products for "{trend}"
        </h2>
        <p className="text-gray-600">
          {products.length} AI-curated products matching your trend
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
        {products.map((product, index) => (
          <ProductCard 
            key={product.id} 
            product={product} 
            index={index}
          />
        ))}
      </div>
    </div>
  );
};

export default ProductGrid;