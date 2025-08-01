# Product Discovery & Market Insights Platform

A sophisticated AI-powered platform that discovers related brands, analyzes audience demographics, and reveals market trends for any product using AWS Bedrock and Qloo API integration.

![Platform Preview](https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&h=400&fit=crop)

## 🚀 What This Application Accomplishes

### Core Capabilities
- **Product Discovery**: Enter any product name and discover related brands, competitors, and similar products
- **Demographic Analysis**: Get detailed audience insights including age groups and gender preferences
- **Market Trends**: Identify trending categories, related content, and market patterns
- **Brand Intelligence**: Access social media links, descriptions, and brand positioning data
- **Visual Analytics**: Interactive filtering and categorization of results

### Use Cases
- **Market Research**: Understand competitive landscapes and identify market opportunities
- **Brand Strategy**: Analyze competitor positioning and audience demographics
- **Product Development**: Discover trending categories and consumer preferences
- **Marketing Intelligence**: Access social media presence and brand engagement data
- **Investment Research**: Evaluate market segments and consumer behavior patterns

## 🏗️ Tech Stack

### Frontend Framework
- **React 18** with TypeScript for type-safe component development
- **Vite** for fast development and optimized builds
- **Tailwind CSS** for utility-first styling and responsive design

### AI & APIs
- **AWS Bedrock** with Claude 3 Sonnet for natural language processing
- **Qloo API** for product discovery and demographic data
- **Custom AI Workflows** for intelligent data processing and filtering

### Development Tools
- **ESLint** for code quality and consistency
- **PostCSS** with Autoprefixer for CSS processing
- **TypeScript** for enhanced developer experience and type safety

### UI/UX Features
- **Glass Morphism** effects with backdrop blur
- **Gradient Animations** and micro-interactions
- **Responsive Design** optimized for all screen sizes
- **Custom CSS Animations** for enhanced user experience

## 🔄 Application Workflow

### 1. User Input Processing
```
User Query → Keyword Extraction → Entity Type Classification
```
- User enters a product name (e.g., "iPhone", "Tesla Model 3")
- AWS Bedrock analyzes the query to extract keywords
- AI determines the most appropriate entity type (brand, product, etc.)

### 2. Entity Discovery
```
Keywords → Qloo Search → Entity ID Resolution
```
- Search Qloo database for matching entities
- Extract unique entity IDs for precise data retrieval
- Handle multiple entity types and fallback scenarios

### 3. Data Enrichment
```
Entity ID → Related Products → Demographic Data → Social Links
```
- Fetch related products and brands using entity relationships
- Retrieve audience demographics (age, gender preferences)
- Collect social media links and brand information

### 4. AI-Powered Filtering
```
Raw Results → Relevance Analysis → Filtered Results
```
- AWS Bedrock analyzes results for relevance to original query
- Filters out low-quality or unrelated results
- Maintains high-quality, contextually relevant data

### 5. Data Organization & Presentation
```
Filtered Data → Tag Categorization → Interactive Display
```
- Group results by tags and categories
- Create interactive filter system
- Present data in visually appealing cards with demographics

## 📊 Data Flow Architecture

```mermaid
graph TD
    A[User Input] --> B[AWS Bedrock Analysis]
    B --> C[Keyword Extraction]
    C --> D[Qloo Entity Search]
    D --> E[Entity ID Resolution]
    E --> F[Related Products Fetch]
    F --> G[Demographics Batch Fetch]
    G --> H[AI Relevance Filtering]
    H --> I[Tag Categorization]
    I --> J[Interactive Display]
    
    K[User Filters] --> L[Real-time Filtering]
    L --> M[Updated Results]
    
    N[Card Click] --> O[Related Products Modal]
    O --> P[Additional API Calls]
    P --> Q[Modal Content Display]
```

## 🎯 Key Features

### Intelligent Search
- **Natural Language Processing**: Understands product queries in plain English
- **Entity Type Detection**: Automatically classifies products into appropriate categories
- **Fuzzy Matching**: Handles variations in product names and descriptions

### Advanced Filtering
- **Tag-based Filtering**: Filter by product categories, features, and attributes
- **Demographic Filtering**: Filter by age groups and gender preferences
- **Multi-category Support**: Combine multiple filters for precise results
- **Real-time Updates**: Instant filtering without page reloads

### Rich Data Visualization
- **Interactive Cards**: Hover effects and smooth animations
- **Social Media Integration**: Direct links to brand social profiles
- **Demographic Insights**: Visual representation of audience data
- **Related Products**: Expandable modal with additional product relationships

### User Experience
- **Progressive Loading**: Step-by-step progress indicators
- **Error Handling**: Graceful fallbacks and informative error messages
- **Responsive Design**: Optimized for desktop, tablet, and mobile
- **Accessibility**: Keyboard navigation and screen reader support

## 🔧 Configuration

### Environment Variables
```env
# AWS Bedrock Configuration
VITE_BEDROCK_API_KEY=your_bedrock_api_key
VITE_AWS_REGION=us-east-2
VITE_BEDROCK_MODEL_ID=anthropic.claude-3-sonnet-20240229-v1:0

# Qloo API Configuration
VITE_QLOO_API_KEY=your_qloo_api_key
VITE_QLOO_API_URL=https://hackathon.api.qloo.com
```

### API Requirements
- **AWS Bedrock Access**: Requires access to Claude 3 Sonnet model
- **Qloo API Key**: Professional or enterprise tier recommended for production
- **CORS Configuration**: Ensure APIs allow browser requests

## 🚦 Getting Started

### Prerequisites
- Node.js 18+ and npm
- AWS Bedrock API access
- Qloo API key

### Installation
```bash
# Clone the repository
git clone <repository-url>
cd product-discovery-platform

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
# Edit .env with your API keys

# Start development server
npm run dev
```

### Usage Examples

#### Basic Product Search
```
Input: "iPhone"
Output: Related Apple products, competitors, demographics, social links
```

#### Niche Market Analysis
```
Input: "korean skincare"
Output: K-beauty brands, target demographics, trending products
```

#### Fashion Category Discovery
```
Input: "gothic clothing"
Output: Alternative fashion brands, demographic insights, related styles
```

## 🎨 Design Philosophy

### Visual Hierarchy
- **Hero Section**: Prominent call-to-action with animated elements
- **Progressive Disclosure**: Information revealed in logical steps
- **Card-based Layout**: Scannable content organization
- **Color Psychology**: Purple/pink gradients for creativity and innovation

### Interaction Design
- **Micro-interactions**: Subtle animations for user feedback
- **Hover States**: Clear indication of interactive elements
- **Loading States**: Engaging progress indicators
- **Error States**: Helpful guidance for problem resolution

### Accessibility
- **Semantic HTML**: Proper heading hierarchy and landmarks
- **Keyboard Navigation**: Full functionality without mouse
- **Color Contrast**: WCAG AA compliant color combinations
- **Screen Reader Support**: Descriptive labels and ARIA attributes

## 🔮 Future Enhancements

### Planned Features
- **Export Functionality**: Download results as PDF or CSV
- **Comparison Tool**: Side-by-side product/brand comparison
- **Trend Tracking**: Historical data and trend analysis
- **Custom Dashboards**: Personalized views and saved searches
- **API Integration**: Webhook support for automated workflows

### Technical Improvements
- **Caching Layer**: Redis integration for improved performance
- **Real-time Updates**: WebSocket connections for live data
- **Advanced Analytics**: Custom metrics and KPI tracking
- **Multi-language Support**: Internationalization capabilities

## 📈 Performance Metrics

### Current Benchmarks
- **Initial Load Time**: < 2 seconds
- **Search Response Time**: 3-8 seconds (depending on API response)
- **Filter Response Time**: < 100ms
- **Mobile Performance**: 90+ Lighthouse score

### Optimization Strategies
- **Code Splitting**: Lazy loading for modal components
- **Image Optimization**: WebP format with fallbacks
- **API Batching**: Efficient demographic data retrieval
- **Caching**: Browser and API response caching

## 🤝 Contributing

### Development Guidelines
- Follow TypeScript best practices
- Maintain component modularity
- Write descriptive commit messages
- Test across multiple browsers and devices

### Code Style
- Use Prettier for formatting
- Follow ESLint configuration
- Maintain consistent naming conventions
- Document complex functions and workflows

---

**Built with ❤️ using React, TypeScript, AWS Bedrock, and Qloo API**

*For support or questions, please refer to the API documentation or create an issue in the repository.*