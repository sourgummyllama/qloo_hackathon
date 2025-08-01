import React, { useState, useEffect } from 'react';
import { X, ExternalLink, Instagram, Twitter, Facebook, Youtube, Globe, Loader } from 'lucide-react';
import { QlooEntity, QlooResultsByTag, Demographics } from '../types';
import { QlooService } from '../services/qloo';

interface RelatedProductsModalProps {
  entity: QlooEntity | null;
  isOpen: boolean;
  onClose: () => void;
  qlooApiKey: string | null;
  qlooBaseUrl: string;
}

const RelatedProductsModal: React.FC<RelatedProductsModalProps> = ({
  entity,
  isOpen,
  onClose,
  qlooApiKey,
  qlooBaseUrl
}) => {
  const [relatedProducts, setRelatedProducts] = useState<QlooResultsByTag | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rawResponse, setRawResponse] = useState<any>(null);
  const [batchDemographics, setBatchDemographics] = React.useState<{ [entityId: string]: Demographics | null }>({});
  const [demographicsLoading, setDemographicsLoading] = React.useState(false);

  const fetchRelatedProducts = async () => {
    console.log('=== FETCH RELATED PRODUCTS STARTED ===');
    if (!qlooApiKey || !qlooBaseUrl || !entity) {
      console.log('Missing required parameters for API call');
      console.log('- qlooApiKey:', !!qlooApiKey);
      console.log('- qlooBaseUrl:', !!qlooBaseUrl);
      console.log('- entity:', !!entity);
      return;
    }

    // Check if entity_id is empty or undefined
    if (!entity.entity_id || entity.entity_id.trim() === '') {
      console.log('Entity ID is empty or undefined:', entity.entity_id);
      setError('Entity ID is missing or empty');
      return;
    }

    console.log('1. Entity:', entity);
    console.log('2. Entity ID:', entity.entity_id);
    console.log('3. Entity Name:', entity.name);
    console.log('4. Qloo API Key present:', !!qlooApiKey);
    console.log('5. Qloo API Key (first 10 chars):', qlooApiKey ? qlooApiKey.substring(0, 10) + '...' : 'N/A');
    console.log('6. Qloo Base URL:', qlooBaseUrl);

    setIsLoading(true);
    setError(null);
    setRelatedProducts(null);
    setRawResponse(null);

    try {
      console.log('7. Creating QlooService...');
      const qlooService = new QlooService(qlooApiKey, qlooBaseUrl);
      
      // Dynamically determine the filter type from entity tags
      let filterType = 'urn:entity:brand'; // default fallback
      
      // First check if the entity has a types array (from the raw Qloo response)
      if ((entity as any).types && (entity as any).types.length > 0) {
        filterType = (entity as any).types[0];
        console.log('7a. Found entity type from types array:', filterType);
      } else {
        // Fallback to checking tags for entity type
        const entityTypeTag = entity.tags.find(tag => tag.name.startsWith('urn:entity:'));
        if (entityTypeTag) {
          filterType = entityTypeTag.name;
          console.log('7a. Found entity type from tags:', filterType);
        } else {
          console.log('7a. No entity type found, using default:', filterType);
        }
      }
      
      // If we still don't have a proper entity type, try to infer from the entity structure
      if (filterType === 'urn:entity:brand') {
        console.log('7a. Using default filter type:', filterType);
      } else {
        console.log('7a. Final filter type:', filterType);
      }
      
      // Construct the related products URL with dynamic filter type
      const relatedUrl = `https://hackathon.api.qloo.com/v2/insights/?filter.type=${filterType}&signal.interests.entities=${entity.entity_id}`;
      
      console.log('8. === RELATED PRODUCTS REQUEST ===');
      console.log('   Entity ID:', entity.entity_id);
      console.log('   Entity Name:', entity.name);
      console.log('   Filter Type:', filterType);
      console.log('   Request URL:', relatedUrl);
      console.log('   Expected URL format: https://hackathon.api.qloo.com/v2/insights/?filter.type=urn:entity:brand&signal.interests.entities=3D087621-EDFA-4B57-949C-8F09F447BE60');
      console.log('   ===================================');
      
      console.log('9. Making API request...');
      const response = await qlooService.executeRequest(relatedUrl);
      
      console.log('10. === QLOO RELATED PRODUCTS RESPONSE ===');
      console.log('Response received:', response);
      console.log('Response type:', typeof response);
      console.log('Response keys:', response ? Object.keys(response) : 'null');
      console.log('Results array:', response?.results);
      console.log('Results length:', response?.results?.length || 0);
      if (response?.results?.[0]) {
        console.log('First result:', response.results[0]);
        console.log('First result name:', response.results[0].name);
        console.log('First result entity_id:', response.results[0].entity_id);
        console.log('First result properties:', response.results[0].properties);
        console.log('First result image URL:', response.results[0].properties?.image?.url);
        console.log('First result description:', response.results[0].properties?.short_description);
        console.log('First result external:', response.results[0].properties?.external);
        console.log('First result tags:', response.results[0].tags);
      }
      console.log('==========================================');
      
      setRawResponse(response);
      
      // Extract and organize the results
      console.log('11. Extracting results...');
      const extractedResults = qlooService.extractQlooResults(response);
      console.log('12. === EXTRACTED RESULTS ===');
      console.log('Extracted results:', extractedResults);
      console.log('Number of categories:', Object.keys(extractedResults).length);
      console.log('Categories:', Object.keys(extractedResults));
      if (Object.keys(extractedResults).length > 0) {
        const firstCategory = Object.keys(extractedResults)[0];
        const firstEntity = extractedResults[firstCategory][0];
        console.log('First extracted entity:', firstEntity);
        console.log('First extracted entity name:', firstEntity?.name);
        console.log('First extracted entity image_url:', firstEntity?.image_url);
        console.log('First extracted entity description:', firstEntity?.short_description);
        console.log('First extracted entity external_links:', firstEntity?.external_links);
        console.log('First extracted entity tags:', firstEntity?.tags);
      }
      console.log('=========================');
      
      setRelatedProducts(extractedResults);
      
      // Fetch demographics for related products
      const relatedEntityIds = Object.values(extractedResults).flat().map(entity => entity.entity_id).filter(Boolean);
      if (relatedEntityIds.length > 0) {
        console.log('13. Fetching demographics for related products...');
        setDemographicsLoading(true);
        try {
          const demographics = await qlooService.fetchBatchDemographics(relatedEntityIds);
          setBatchDemographics(demographics);
        } catch (demoError) {
          console.error('Error fetching demographics for related products:', demoError);
        } finally {
          setDemographicsLoading(false);
        }
      }
      
    } catch (err) {
      console.error('13. === ERROR FETCHING RELATED PRODUCTS ===');
      console.error('Error:', err);
      console.error('Error message:', err instanceof Error ? err.message : 'Unknown error');
      console.error('=========================================');
      setError(err instanceof Error ? err.message : 'Failed to fetch related products');
    } finally {
      setIsLoading(false);
      console.log('14. === FETCH RELATED PRODUCTS COMPLETED ===');
    }
  };

  useEffect(() => {
    console.log('=== MODAL USEEFFECT TRIGGERED ===');
    console.log('isOpen:', isOpen);
    console.log('entity exists:', !!entity);
    console.log('entity name:', entity?.name);
    console.log('entity ID:', entity?.entity_id);
    console.log('qlooApiKey present:', !!qlooApiKey);
    console.log('qlooApiKey length:', qlooApiKey?.length || 0);
    console.log('qlooBaseUrl:', qlooBaseUrl);
    console.log('qlooBaseUrl length:', qlooBaseUrl?.length || 0);
    
    if (isOpen && entity) {
      console.log('Modal is open and entity exists, resetting state...');
      setRelatedProducts(null);
      setError(null);
      setRawResponse(null);
      
      if (qlooApiKey && qlooBaseUrl && entity.entity_id) {
        console.log('All conditions met, calling fetchRelatedProducts...');
        fetchRelatedProducts();
      } else {
        console.log('Missing required data:');
        console.log('- qlooApiKey:', !!qlooApiKey);
        console.log('- qlooBaseUrl:', !!qlooBaseUrl);
        console.log('- entity.entity_id:', !!entity.entity_id);
      }
    } else if (!isOpen) {
      console.log('Modal is closed, resetting state...');
      // Reset state when modal closes
      setRelatedProducts(null);
      setError(null);
      setRawResponse(null);
      setIsLoading(false);
      setBatchDemographics({});
      setDemographicsLoading(false);
    }
    console.log('================================');
  }, [isOpen, entity, qlooApiKey, qlooBaseUrl]);

  const getSocialIcon = (platform: string) => {
    switch (platform) {
      case 'instagram':
        return <Instagram className="w-3 h-3" />;
      case 'twitter':
        return <Twitter className="w-3 h-3" />;
      case 'facebook':
        return <Facebook className="w-3 h-3" />;
      case 'youtube':
        return <Youtube className="w-3 h-3" />;
      default:
        return <Globe className="w-3 h-3" />;
    }
  };

  const getSocialColor = (platform: string) => {
    switch (platform) {
      case 'instagram':
        return 'text-pink-600 hover:text-pink-700';
      case 'twitter':
        return 'text-blue-500 hover:text-blue-600';
      case 'facebook':
        return 'text-blue-700 hover:text-blue-800';
      case 'youtube':
        return 'text-red-600 hover:text-red-700';
      case 'tiktok':
        return 'text-black hover:text-gray-800';
      default:
        return 'text-gray-600 hover:text-gray-700';
    }
  };

  const formatDemographics = (demo: Demographics | null): string => {
    if (!demo) return 'Demographics unavailable';
    
    const parts = [];
    
    // Find the highest scoring age group
    if (demo.age && typeof demo.age === 'object') {
      const ageEntries = Object.entries(demo.age);
      const topAge = ageEntries.reduce((max, [key, value]) => 
        (value as number) > (max[1] as number) ? [key, value] : max
      );
      if (topAge && (topAge[1] as number) > 0) {
        const ageLabel = topAge[0].replace(/_/g, ' ').replace('and', '&');
        parts.push(`Age: ${ageLabel}`);
      }
    }
    
    // Determine gender preference
    if (demo.gender && typeof demo.gender === 'object') {
      const { male, female } = demo.gender;
      if (Math.abs(male) > 0.1 || Math.abs(female) > 0.1) {
        const preference = Math.abs(male) > Math.abs(female) 
          ? (male > 0 ? 'Male-leaning' : 'Female-leaning')
          : (female > 0 ? 'Female-leaning' : 'Male-leaning');
        parts.push(preference);
      }
    }
    
    return parts.length > 0 ? parts.join(' • ') : 'Demographics unavailable';
  };

  const RelatedEntityCard: React.FC<{ relatedEntity: QlooEntity }> = ({ relatedEntity }) => (
    <div className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden group transform hover:-translate-y-2 border border-gray-100">
      {relatedEntity.image_url && (
        <div className="h-56 overflow-hidden bg-gradient-to-br from-indigo-50 to-purple-50 relative">
          <img
            src={relatedEntity.image_url}
            alt={relatedEntity.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.src = 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop&crop=center';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
        </div>
      )}
      
      <div className="p-6">
        <h4 className="text-xl font-bold text-gray-800 mb-3 line-clamp-2 group-hover:text-indigo-600 transition-colors duration-300">
          {relatedEntity.name}
        </h4>
        
        {relatedEntity.short_description && (
          <p className="text-gray-600 text-sm mb-4 line-clamp-3 leading-relaxed">
            {relatedEntity.short_description}
          </p>
        )}
        
        {Object.keys(relatedEntity.external_links).length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {Object.entries(relatedEntity.external_links).map(([platform, url]) => (
              <a
                key={platform}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center space-x-1 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 ${getSocialColor(platform)} bg-gray-50 hover:bg-gray-100 shadow-sm hover:shadow-md transform hover:-translate-y-0.5`}
              >
                {getSocialIcon(platform)}
                <span className="capitalize">{platform}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            ))}
          </div>
        )}
        
        {relatedEntity.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {relatedEntity.tags.slice(0, 3).map((tag, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-800 text-xs font-semibold rounded-full shadow-sm"
              >
                {tag.name}
              </span>
            ))}
            {relatedEntity.tags.length > 3 && (
              <span className="px-3 py-1 bg-gray-100 text-gray-600 text-xs font-semibold rounded-full shadow-sm">
                +{relatedEntity.tags.length - 3} more
              </span>
            )}
          </div>
        )}
        
        {/* Demographics */}
        <div className="border-t border-gray-100 pt-4">
          {demographicsLoading ? (
            <div className="animate-pulse">
              <div className="h-4 bg-gradient-to-r from-gray-200 to-gray-300 rounded-full w-3/4"></div>
            </div>
          ) : (
            <p className="text-xs text-gray-500 font-medium">
              {formatDemographics(batchDemographics[relatedEntity.entity_id] || null)}
            </p>
          )}
        </div>
      </div>
    </div>
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-3xl max-w-6xl w-full max-h-[90vh] overflow-hidden shadow-2xl border border-gray-200">
        {/* Header */}
        <div className="flex items-center justify-between p-8 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-pink-50">
          <div className="flex items-center space-x-4">
            {entity && entity.image_url && (
              <img
                src={entity.image_url}
                alt={entity.name}
                className="w-16 h-16 rounded-2xl object-cover shadow-lg border-2 border-white"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop&crop=center';
                }}
              />
            )}
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Related to {entity?.name}</h2>
              <p className="text-gray-600">Similar brands and products</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-3 hover:bg-white/80 rounded-full transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 overflow-y-auto max-h-[calc(90vh-140px)]">
          {isLoading && (
            <div className="flex items-center justify-center py-16">
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <Loader className="w-8 h-8 animate-spin text-white" />
                </div>
                <p className="text-xl font-semibold text-gray-700">Finding related products...</p>
                <p className="text-gray-500 mt-2">This may take a moment</p>
              </div>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-6 mb-8 shadow-lg">
              <p className="text-red-700 font-medium">{error}</p>
            </div>
          )}

          {!qlooApiKey && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-6 mb-8 shadow-lg">
              <p className="text-yellow-700 font-medium">Qloo API key is required to fetch related products.</p>
            </div>
          )}

          {relatedProducts && Object.keys(relatedProducts).length > 0 ? (
            <div className="space-y-8">
              {Object.entries(relatedProducts)
                .sort((a, b) => b[1].length - a[1].length)
                .map(([tagName, entities]) => (
                  <div key={tagName}>
                    <div className="flex items-center mb-6">
                      <h3 className="text-2xl font-bold text-gray-800 mr-4">{tagName}</h3>
                      <span className="bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-800 text-sm font-semibold px-4 py-2 rounded-full shadow-sm">
                        {entities.length} result{entities.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {entities.map((relatedEntity, index) => (
                        <RelatedEntityCard 
                          key={`${relatedEntity.entity_id}-${index}`} 
                          relatedEntity={relatedEntity} 
                        />
                      ))}
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            !isLoading && !error && relatedProducts !== null && (
              <div className="text-center py-16">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-xl font-semibold text-gray-600">No related products found</p>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
};

export default RelatedProductsModal;