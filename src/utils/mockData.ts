import { Product } from '../types';

export const generateMockProducts = (trend: string): Product[] => {
  const mockProducts: Product[] = [
    {
      id: '1',
      name: 'EcoFlex Smart Water Bottle',
      description: 'Temperature-controlled smart bottle with app integration and sustainability tracking',
      category: 'Lifestyle',
      price: '$45-65',
      popularity: 9,
      imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&h=300&fit=crop'
    },
    {
      id: '2',
      name: 'AI Productivity Planner',
      description: 'Smart planner that adapts to your schedule using machine learning algorithms',
      category: 'Productivity',
      price: '$29-39',
      popularity: 8,
      imageUrl: 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=400&h=300&fit=crop'
    },
    {
      id: '3',
      name: 'Mindful Meditation Headband',
      description: 'Brain-sensing headband for guided meditation with real-time feedback',
      category: 'Wellness',
      price: '$199-249',
      popularity: 7,
      imageUrl: 'https://images.unsplash.com/photo-1570019403617-f97b8c4da50d?w=400&h=300&fit=crop'
    },
    {
      id: '4',
      name: 'Solar Power Bank 20K',
      description: 'High-capacity portable charger with solar panel and wireless charging capability',
      category: 'Tech',
      price: '$79-99',
      popularity: 8,
      imageUrl: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=400&h=300&fit=crop'
    },
    {
      id: '5',
      name: 'Smart Garden Pod',
      description: 'Indoor hydroponic system with automated watering and LED grow lights',
      category: 'Home & Garden',
      price: '$149-199',
      popularity: 9,
      imageUrl: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400&h=300&fit=crop'
    },
    {
      id: '6',
      name: 'Minimalist Standing Desk',
      description: 'Height-adjustable bamboo desk with cable management and memory settings',
      category: 'Furniture',
      price: '$299-399',
      popularity: 7,
      imageUrl: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&h=300&fit=crop'
    }
  ];

  // Customize products based on trend
  return mockProducts.map((product, index) => ({
    ...product,
    id: `${Date.now()}-${index}`,
    name: `${trend} ${product.name}`,
  }));
};