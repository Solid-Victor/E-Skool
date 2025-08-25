'use client';

import { useState, useEffect } from 'react';
import { FiCreditCard, FiShield, FiSettings, FiSave, FiEdit3 } from 'react-icons/fi';
import { Card } from '@/components/ui/card';

interface PaymentProvider {
  id: string;
  name: string;
  is_active: boolean;
  test_mode: boolean;
  public_key: string;
  secret_key: string;
  webhook_secret: string;
}

export default function PaymentSettings() {
  const [providers, setProviders] = useState<PaymentProvider[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingProvider, setEditingProvider] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    public_key: '',
    secret_key: '',
    webhook_secret: '',
    is_active: false,
    test_mode: true,
  });

  useEffect(() => {
    // Fetch payment providers
    const fetchProviders = async () => {
      try {
        // TODO: Replace with actual API call
        const mockProviders = [
          {
            id: '1',
            name: 'paystack',
            is_active: true,
            test_mode: true,
            public_key: 'pk_test_...',
            secret_key: 'sk_test_...',
            webhook_secret: 'whsec_...',
          },
          {
            id: '2',
            name: 'stripe',
            is_active: true,
            test_mode: true,
            public_key: 'pk_test_...',
            secret_key: 'sk_test_...',
            webhook_secret: 'whsec_...',
          },
          {
            id: '3',
            name: 'flutterwave',
            is_active: false,
            test_mode: true,
            public_key: 'FLWPUBK_TEST_...',
            secret_key: 'FLWSECK_TEST_...',
            webhook_secret: '...',
          },
        ];
        setProviders(mockProviders);
      } catch (error) {
        console.error('Error fetching providers:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProviders();
  }, []);

  const handleEdit = (provider: PaymentProvider) => {
    setEditingProvider(provider.id);
    setFormData({
      public_key: provider.public_key,
      secret_key: provider.secret_key,
      webhook_secret: provider.webhook_secret,
      is_active: provider.is_active,
      test_mode: provider.test_mode,
    });
  };

  const handleSave = async (providerId: string) => {
    try {
      // TODO: Replace with actual API call
      console.log('Saving provider:', providerId, formData);
      
      // Update local state
      setProviders(prev => prev.map(p => 
        p.id === providerId 
          ? { ...p, ...formData }
          : p
      ));
      
      setEditingProvider(null);
    } catch (error) {
      console.error('Error saving provider:', error);
    }
  };

  const getProviderIcon = (name: string) => {
    switch (name.toLowerCase()) {
      case 'paystack':
        return '💳';
      case 'stripe':
        return '💳';
      case 'flutterwave':
        return '💳';
      default:
        return '💳';
    }
  };

  const getProviderColor = (name: string) => {
    switch (name.toLowerCase()) {
      case 'paystack':
        return 'bg-green-100 text-green-600';
      case 'stripe':
        return 'bg-purple-100 text-purple-600';
      case 'flutterwave':
        return 'bg-orange-100 text-orange-600';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Payment Settings</h1>
          <p className="text-gray-600">Configure payment providers for your platform</p>
        </div>
      </div>

      {/* Payment Providers */}
      <div className="space-y-6">
        {providers.map((provider) => (
          <Card key={provider.id} className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className={`p-3 rounded-full ${getProviderColor(provider.name)}`}>
                  <span className="text-2xl">{getProviderIcon(provider.name)}</span>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 capitalize">
                    {provider.name}
                  </h3>
                  <div className="flex items-center space-x-4 mt-1">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      provider.is_active 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {provider.is_active ? 'Active' : 'Inactive'}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      provider.test_mode 
                        ? 'bg-yellow-100 text-yellow-800' 
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {provider.test_mode ? 'Test Mode' : 'Live Mode'}
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => handleEdit(provider)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <FiEdit3 className="inline mr-2" />
                Edit
              </button>
            </div>

            {editingProvider === provider.id ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Public Key
                    </label>
                    <input
                      type="text"
                      value={formData.public_key}
                      onChange={(e) => setFormData({ ...formData, public_key: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter public key"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Secret Key
                    </label>
                    <input
                      type="password"
                      value={formData.secret_key}
                      onChange={(e) => setFormData({ ...formData, secret_key: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter secret key"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Webhook Secret
                  </label>
                  <input
                    type="password"
                    value={formData.webhook_secret}
                    onChange={(e) => setFormData({ ...formData, webhook_secret: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter webhook secret"
                  />
                </div>

                <div className="flex items-center space-x-6">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.is_active}
                      onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                      className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <span className="text-sm font-medium text-gray-700">Active</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.test_mode}
                      onChange={(e) => setFormData({ ...formData, test_mode: e.target.checked })}
                      className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <span className="text-sm font-medium text-gray-700">Test Mode</span>
                  </label>
                </div>

                <div className="flex space-x-3">
                  <button
                    onClick={() => handleSave(provider.id)}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <FiSave className="inline mr-2" />
                    Save Changes
                  </button>
                  <button
                    onClick={() => setEditingProvider(null)}
                    className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-700">Public Key:</span>
                  <p className="text-gray-600 truncate">{provider.public_key}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Secret Key:</span>
                  <p className="text-gray-600">••••••••••••••••</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Webhook Secret:</span>
                  <p className="text-gray-600">••••••••••••••••</p>
                </div>
              </div>
            )}
          </Card>
        ))}
      </div>

      {/* Instructions */}
      <Card className="p-6 bg-blue-50 border-blue-200">
        <h3 className="text-lg font-semibold text-blue-900 mb-4">
          <FiShield className="inline mr-2" />
          Security Instructions
        </h3>
        <div className="space-y-2 text-sm text-blue-800">
          <p>• Keep your secret keys secure and never share them publicly</p>
          <p>• Use test mode during development and switch to live mode for production</p>
          <p>• Configure webhook endpoints in your payment provider dashboard</p>
          <p>• Regularly rotate your API keys for enhanced security</p>
        </div>
      </Card>
    </div>
  );
} 