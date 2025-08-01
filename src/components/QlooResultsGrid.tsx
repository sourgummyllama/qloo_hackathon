import React from 'react';
import { ExternalLink, Instagram, Twitter, Facebook, Youtube, Globe, Filter, X, Search } from 'lucide-react';
import { QlooResultsByTag, QlooEntity, Demographics } from '../types';
import { QlooService } from '../services/qloo';
import RelatedProductsModal from './RelatedProductsModal';

interface QlooResultsGridProps {
  resultsByTag: QlooResultsByTag;
  qlooApiKey: string | null;
  qlooBaseUrl: string;
}

const QlooResultsGrid: React.FC<QlooResultsGridProps> = ({ resultsByTag, qlooApiKey, qlooBaseUrl }) => {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [selectedTags, setSelectedTags] = React.useState<string[]>([]);
  const [selectedAgeGroups, setSelectedAgeGroups] = React.useState<string[]>([]);
  const [selectedGenders, setSelectedGenders] = React.useState<string[]>([]);
  const [showFilters, setShowFilters] = React.useState(false);
  const [selectedEntity, setSelectedEntity] = React.useState<QlooEntity | null>(null);
  const [batchDemographics, setBatchDemographics] = React.useState<{ [entityId: string]: Demographics | null }>({});
  const [demographicsLoading, setDemographicsLoading] = React.useState(false);

  // Fetch demographics for all entities in batch
  React.useEffect(() => {
    console.log('=== QLOO RESULTS GRID DEMOGRAPHICS USEEFFECT ===');
    console.log('qlooApiKey present:', !!qlooApiKey);
    console.log('qlooBaseUrl:', qlooBaseUrl);
    console.log('resultsByTag keys:', Object.keys(resultsByTag));
    
    if (!qlooApiKey || !qlooBaseUrl) return;
    
    const allEntityIds = Object.values(resultsByTag).flat().map(entity => entity.entity_id).filter(Boolean);
    console.log('All entity IDs extracted:', allEntityIds);
    console.log('Number of entity IDs:', allEntityIds.length);
    
    if (allEntityIds.length === 0) return;
    
    const fetchBatchDemographics = async () => {
      console.log('Starting batch demographics fetch...');
      setDemographicsLoading(true);
      try {
        const qlooService = new QlooService(qlooApiKey, qlooBaseUrl);
        const demographics = await qlooService.fetchBatchDemographics(allEntityIds);
        console.log('Batch demographics fetch completed:', demographics);
        setBatchDemographics(demographics);
      } catch (error) {
        console.error('Error fetching batch demographics:', error);
      } finally {
        console.log('Batch demographics fetch finished');
        setDemographicsLoading(false);
      }
    };
    
    console.log('Calling fetchBatchDemographics...');
    fetchBatchDemographics();
    console.log('================================================');
  }, [resultsByTag, qlooApiKey, qlooBaseUrl]);

  // Get all unique tags from all entities
  const allTags = React.useMemo(() => {
    const tagSet = new Set<string>();
    const tagCounts: { [key: string]: number } = {};
    
    Object.values(resultsByTag).flat().forEach(entity => {
      entity.tags.forEach(tag => {
        tagSet.add(tag.name);
        tagCounts[tag.name] = (tagCounts[tag.name] || 0) + 1;
      });
    });
    
    // Sort tags by count (descending) then alphabetically
    return Array.from(tagSet).sort((a, b) => {
      const countDiff = tagCounts[b] - tagCounts[a];
      return countDiff !== 0 ? countDiff : a.localeCompare(b);
    });
  }, [resultsByTag]);

  // Categorize tags by result count
  const categorizedTags = React.useMemo(() => {
    const tagCounts: { [key: string]: number } = {};
    
    Object.values(resultsByTag).flat().forEach(entity => {
      entity.tags.forEach(tag => {
        tagCounts[tag.name] = (tagCounts[tag.name] || 0) + 1;
      });
    });

    const categories = {
      'High Volume (10+ results)': [] as string[],
      'Medium Volume (5-9 results)': [] as string[],
      'Low Volume (2-4 results)': [] as string[],
      'Single Result (1 result)': [] as string[]
    };

    allTags.forEach(tag => {
      const count = tagCounts[tag] || 0;
      if (count >= 10) {
        categories['High Volume (10+ results)'].push(tag);
      } else if (count >= 5) {
        categories['Medium Volume (5-9 results)'].push(tag);
      } else if (count >= 2) {
        categories['Low Volume (2-4 results)'].push(tag);
      } else {
        categories['Single Result (1 result)'].push(tag);
      }
    });

    return categories;
  }, [allTags, resultsByTag]);

  // Get tag count for display
  const getTagCount = (tagName: string) => {
    let count = 0;
    Object.values(resultsByTag).flat().forEach(entity => {
      entity.tags.forEach(tag => {
        if (tag.name === tagName) count++;
      });
    });
    return count;
  };

  // Get dominant age group for an entity
  const getDominantAgeGroup = (entityId: string): string | null => {
    const demographics = batchDemographics[entityId];
    if (!demographics?.age) return null;
    
    const ageEntries = Object.entries(demographics.age);
    const topAge = ageEntries.reduce((max, [key, value]) => 
      (value as number) > (max[1] as number) ? [key, value] : max
    );
    
    if (topAge && (topAge[1] as number) > 0) {
      return topAge[0].replace(/_/g, ' ').replace('and', '&');
    }
    return null;
  };

  // Get gender preference for an entity
  const getGenderPreference = (entityId: string): string | null => {
    const demographics = batchDemographics[entityId];
    if (!demographics?.gender) return null;
    
    const { male, female } = demographics.gender;
    if (Math.abs(male) > 0.1 || Math.abs(female) > 0.1) {
      return Math.abs(male) > Math.abs(female) 
        ? (male > 0 ? 'Male-leaning' : 'Female-leaning')
        : (female > 0 ? 'Female-leaning' : 'Male-leaning');
    }
    return null;
  };

  // Filter results based on search term and selected tags
  const filteredResultsByTag = React.useMemo(() => {
    const filtered: QlooResultsByTag = {};
    
    Object.entries(resultsByTag).forEach(([tagName, entities]) => {
      const filteredEntities = entities.filter(entity => {
        // Tag filter
        const matchesTags = selectedTags.length === 0 || 
          entity.tags.some(tag => selectedTags.includes(tag.name));
        
        // Age group filter
        const matchesAge = selectedAgeGroups.length === 0 || 
          selectedAgeGroups.includes(getDominantAgeGroup(entity.entity_id) || '');
        
        // Gender filter
        const matchesGender = selectedGenders.length === 0 || 
          selectedGenders.includes(getGenderPreference(entity.entity_id) || '');
        
        return matchesTags && matchesAge && matchesGender;
      });
      
      if (filteredEntities.length > 0) {
        filtered[tagName] = filteredEntities;
      }
    });
    
    return filtered;
  }, [resultsByTag, selectedTags, selectedAgeGroups, selectedGenders, batchDemographics]);

  // Sort filtered results by count (descending)
  const sortedFilteredResults = React.useMemo(() => {
    return Object.entries(filteredResultsByTag).sort((a, b) => b[1].length - a[1].length);
  }, [filteredResultsByTag]);

  const toggleTag = (tagName: string) => {
    setSelectedTags(prev => 
      prev.includes(tagName) 
        ? prev.filter(t => t !== tagName)
        : [...prev, tagName]
    );
  };

  const clearFilters = () => {
    setSelectedTags([]);
    setSelectedAgeGroups([]);
    setSelectedGenders([]);
  };

  const getSocialIcon = (platform: string) => {
    switch (platform) {
      case 'instagram':
        return <Instagram className="w-4 h-4" />;
      case 'twitter':
        return <Twitter className="w-4 h-4" />;
      case 'facebook':
        return <Facebook className="w-4 h-4" />;
      case 'youtube':
        return <Youtube className="w-4 h-4" />;
      default:
        return <Globe className="w-4 h-4" />;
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

  const EntityCard: React.FC<{ entity: QlooEntity }> = ({ entity }) => {
    const demographics = batchDemographics[entity.entity_id] || null;
    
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

    return (
      <div 
        className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden cursor-pointer transform hover:-translate-y-2 border border-gray-100 group"
        onClick={() => {
          console.log('=== CARD CLICKED DEBUG ===');
          console.log('1. Entity clicked:', entity);
          console.log('2. Entity ID:', entity.entity_id);
          console.log('3. Entity name:', entity.name);
          console.log('4. Full entity object:', JSON.stringify(entity, null, 2));
          console.log('5. Qloo API Key present:', !!qlooApiKey);
          console.log('6. Qloo Base URL:', qlooBaseUrl);
          console.log('7. Setting selected entity...');
          setSelectedEntity(entity);
          console.log('8. Selected entity set to:', entity.name);
          console.log('9. Modal should open now');
          console.log('============================');
        }}
      >
        {entity.image_url && (
          <div className="h-56 overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 relative">
            <img
              src={entity.image_url}
              alt={entity.name}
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
          <h3 className="text-xl font-bold text-gray-800 mb-3 line-clamp-2 group-hover:text-purple-600 transition-colors duration-300">
            {entity.name}
          </h3>
          
          {entity.short_description && (
            <p className="text-gray-600 text-sm mb-4 line-clamp-3 leading-relaxed">
              {entity.short_description}
            </p>
          )}
          
          {Object.keys(entity.external_links).length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {Object.entries(entity.external_links).map(([platform, url]) => (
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
          
          {entity.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {entity.tags.slice(0, 3).map((tag, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-800 text-xs font-semibold rounded-full shadow-sm"
                >
                  {tag.name}
                </span>
              ))}
              {entity.tags.length > 3 && (
                <span className="px-3 py-1 bg-gray-100 text-gray-600 text-xs font-semibold rounded-full shadow-sm">
                  +{entity.tags.length - 3} more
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
                {formatDemographics(demographics)}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Get all unique age groups and genders from demographics
  const availableAgeGroups = React.useMemo(() => {
    const ageGroups = new Set<string>();
    Object.values(batchDemographics).forEach(demo => {
      if (demo?.age) {
        Object.entries(demo.age).forEach(([key, value]) => {
          if ((value as number) > 0) {
            ageGroups.add(key.replace(/_/g, ' ').replace('and', '&'));
          }
        });
      }
    });
    return Array.from(ageGroups).sort();
  }, [batchDemographics]);

  const availableGenders = React.useMemo(() => {
    const genders = new Set<string>();
    Object.values(batchDemographics).forEach(demo => {
      if (demo?.gender) {
        const { male, female } = demo.gender;
        if (Math.abs(male) > 0.1 || Math.abs(female) > 0.1) {
          const preference = Math.abs(male) > Math.abs(female) 
            ? (male > 0 ? 'Male-leaning' : 'Female-leaning')
            : (female > 0 ? 'Female-leaning' : 'Male-leaning');
          genders.add(preference);
        }
      }
    });
    return Array.from(genders).sort();
  }, [batchDemographics]);

  if (Object.keys(resultsByTag).length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-3xl shadow-xl border border-gray-100">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Search className="w-8 h-8 text-gray-400" />
        </div>
        <p className="text-xl font-semibold text-gray-600">No results found</p>
      </div>
    );
  }

  const totalResults = Object.values(filteredResultsByTag).flat().length;
  const originalTotal = Object.values(resultsByTag).flat().length;

  return (
    <div className="space-y-8">
      {/* Filter Controls */}
      <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-800">Filter Results</h2>
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
              {totalResults} of {originalTotal} results
            </span>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl hover:from-blue-600 hover:to-indigo-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 font-medium"
            >
              <Filter className="w-4 h-4 mr-2" />
              {showFilters ? 'Hide' : 'Show'} Filters
            </button>
          </div>
        </div>

        {/* Tag Filters */}
        {showFilters && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-800">Filter by Tags</h3>
              {(selectedTags.length > 0 || searchTerm) && (
                <button
                  onClick={clearFilters}
                  className="text-sm text-blue-600 hover:text-blue-800 font-semibold bg-blue-50 px-3 py-1 rounded-lg hover:bg-blue-100 transition-all duration-200"
                >
                  Clear All Filters
                </button>
              )}
              {(selectedTags.length > 0 || selectedAgeGroups.length > 0 || selectedGenders.length > 0) && (
                <button
                  onClick={clearFilters}
                  className="text-sm text-blue-600 hover:text-blue-800 font-semibold bg-blue-50 px-3 py-1 rounded-lg hover:bg-blue-100 transition-all duration-200"
                >
                  Clear All Filters
                </button>
              )}
            </div>
            <div className="space-y-6">
              {Object.entries(categorizedTags).map(([categoryName, tags]) => (
                tags.length > 0 && (
                  <div key={categoryName}>
                    <h4 className="text-sm font-bold text-gray-600 uppercase tracking-wide mb-3">
                      {categoryName}
                    </h4>
                    <div className="flex flex-wrap gap-3">
                      {tags.map(tag => (
                        <button
                          key={tag}
                          onClick={() => toggleTag(tag)}
                          className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold transition-all duration-300 shadow-sm hover:shadow-md transform hover:-translate-y-0.5 ${
                            selectedTags.includes(tag)
                              ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg'
                              : 'bg-gradient-to-r from-gray-50 to-gray-100 text-gray-700 hover:from-blue-50 hover:to-indigo-50 hover:text-blue-700 border border-gray-200 hover:border-blue-200'
                          }`}
                        >
                          {tag}
                          <span className="ml-2 text-xs opacity-75 bg-white/20 px-1.5 py-0.5 rounded-full">
                            ({getTagCount(tag)})
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )
              ))}
            </div>
          </div>
        )}

        {/* Age Group Filters */}
        {showFilters && availableAgeGroups.length > 0 && (
          <div className="space-y-4 border-t border-gray-200 pt-6">
            <h3 className="text-lg font-semibold text-gray-800">Filter by Age Group</h3>
            <div className="flex flex-wrap gap-3">
              {availableAgeGroups.map(ageGroup => (
                <button
                  key={ageGroup}
                  onClick={() => {
                    setSelectedAgeGroups(prev => 
                      prev.includes(ageGroup) 
                        ? prev.filter(a => a !== ageGroup)
                        : [...prev, ageGroup]
                    );
                  }}
                  className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold transition-all duration-300 shadow-sm hover:shadow-md transform hover:-translate-y-0.5 ${
                    selectedAgeGroups.includes(ageGroup)
                      ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg'
                      : 'bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 hover:from-green-100 hover:to-emerald-100 border border-green-200 hover:border-green-300'
                  }`}
                >
                  {ageGroup}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Gender Filters */}
        {showFilters && availableGenders.length > 0 && (
          <div className="space-y-4 border-t border-gray-200 pt-6">
            <h3 className="text-lg font-semibold text-gray-800">Filter by Gender Preference</h3>
            <div className="flex flex-wrap gap-3">
              {availableGenders.map(gender => (
                <button
                  key={gender}
                  onClick={() => {
                    setSelectedGenders(prev => 
                      prev.includes(gender) 
                        ? prev.filter(g => g !== gender)
                        : [...prev, gender]
                    );
                  }}
                  className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold transition-all duration-300 shadow-sm hover:shadow-md transform hover:-translate-y-0.5 ${
                    selectedGenders.includes(gender)
                      ? 'bg-gradient-to-r from-purple-500 to-pink-600 text-white shadow-lg'
                      : 'bg-gradient-to-r from-purple-50 to-pink-50 text-purple-700 hover:from-purple-100 hover:to-pink-100 border border-purple-200 hover:border-purple-300'
                  }`}
                >
                  {gender}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      {Object.keys(filteredResultsByTag).length === 0 ? (
        <div className="text-center py-12 bg-white rounded-3xl shadow-xl border border-gray-100">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-xl font-semibold text-gray-600 mb-2">No results match your filters</p>
          <button
            onClick={clearFilters}
            className="mt-4 px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-indigo-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            Clear filters to see all results
          </button>
        </div>
      ) : (
        sortedFilteredResults.map(([tagName, entities]) => (
        <div key={tagName} className="mb-12">
          <div className="flex items-center mb-4">
            <h2 className="text-3xl font-bold text-gray-800 mr-4">{tagName}</h2>
            <span className="bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-800 text-sm font-semibold px-4 py-2 rounded-full shadow-sm">
              {entities.length} result{entities.length !== 1 ? 's' : ''}
            </span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {entities.map((entity, index) => (
              <EntityCard key={`${entity.entity_id}-${index}`} entity={entity} />
            ))}
          </div>
        </div>
        ))
      )}

      {/* Related Products Modal */}
      {/* Always render modal when entity is selected */}
      <RelatedProductsModal
        entity={selectedEntity}
        isOpen={!!selectedEntity}
        onClose={() => {
          console.log('=== CLOSING MODAL ===');
          setSelectedEntity(null);
        }}
        qlooApiKey={qlooApiKey}
        qlooBaseUrl={qlooBaseUrl}
      />
    </div>
  );
};

export default QlooResultsGrid;