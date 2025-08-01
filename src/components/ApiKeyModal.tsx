import React, { useState } from 'react';
import { Key, ExternalLink, Cloud } from 'lucide-react';

interface ApiKeyModalProps {
  isOpen: boolean;
  onSubmit: (bedrockApiKey: string, region: string, qlooApiKey?: string) => void;
  onClose: () => void;
}

const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ isOpen, onSubmit, onClose }) => {
  const [bedrockApiKey, setBedrockApiKey] = useState('');
  const [qlooApiKey, setQlooApiKey] = useState('');
  const [region, setRegion] = useState('us-east-2');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (bedrockApiKey.trim()) {
      onSubmit(bedrockApiKey.trim(), region, qlooApiKey.trim() || undefined);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-md w-full p-6">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-r from-orange-500 to-red-600 rounded-full mb-4">
            <Cloud className="w-6 h-6 text-white" />
          </div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">
            Bedrock API Key Required
          </h3>
          <p className="text-gray-600 text-sm">
            Enter your Bedrock API key to access the service
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Bedrock API Key (Required)
            </label>
            <textarea
              value={bedrockApiKey}
              onChange={(e) => setBedrockApiKey(e.target.value)}
              placeholder="Bedrock API Key"
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 h-24 resize-none"
              required
            />
          </div>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Qloo API Key (Optional)
            </label>
            <input
              type="text"
              value={qlooApiKey}
              onChange={(e) => setQlooApiKey(e.target.value)}
              placeholder="Qloo API Key (for executing requests)"
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            />
          </div>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              AWS Region
            </label>
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            >
              <option value="us-east-2">US East (Ohio)</option>
              <option value="us-east-1">US East (N. Virginia)</option>
              <option value="us-west-2">US West (Oregon)</option>
              <option value="eu-west-1">Europe (Ireland)</option>
              <option value="ap-southeast-1">Asia Pacific (Singapore)</option>
            </select>
          </div>

          <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 mb-4">
            <p className="text-sm text-orange-700">
              Add your API keys to your .env file as VITE_BEDROCK_API_KEY and VITE_QLOO_API_KEY.{' '}
              <a
                href="https://console.aws.amazon.com/bedrock/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center text-orange-600 hover:text-orange-800 font-medium"
              >
                AWS Bedrock Console
                <ExternalLink className="w-3 h-3 ml-1" />
              </a>
            </p>
          </div>

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-xl hover:from-orange-600 hover:to-red-700 transition-all"
            >
              Continue
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ApiKeyModal;