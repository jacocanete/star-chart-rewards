"use client";

import { useState } from "react";

export default function UpdateLogoPage() {
  const [isUploading, setIsUploading] = useState(false);
  const [message, setMessage] = useState('');

  const updateLogo = async () => {
    setIsUploading(true);
    setMessage('Uploading new logo...');
    
    try {
      const response = await fetch('/api/upload-logo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url: 'https://ucarecdn.com/842a36e7-642c-47af-ba4b-2f38e0d87c72/-/format/auto/'
        })
      });

      const result = await response.json();
      
      if (result.success) {
        setMessage(`Logo uploaded successfully! New URL: ${result.uploadedUrl}`);
      } else {
        setMessage(`Error: ${result.error}`);
      }
    } catch (error) {
      setMessage(`Error uploading logo: ${error.message}`);
    }
    
    setIsUploading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-400 via-purple-500 to-purple-600 p-8">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-2xl font-bold text-purple-700 mb-6">Update Logo</h1>
          
          <div className="mb-6">
            <h2 className="text-lg font-semibold mb-4">New Logo Preview:</h2>
            <img 
              src="https://ucarecdn.com/842a36e7-642c-47af-ba4b-2f38e0d87c72/-/format/auto/"
              alt="New Star Chart Rewards Logo"
              className="max-w-md mx-auto rounded-lg shadow-md"
            />
          </div>

          <button
            onClick={updateLogo}
            disabled={isUploading}
            className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-300 text-white font-bold py-3 px-6 rounded-lg transition-colors"
          >
            {isUploading ? 'Uploading...' : 'Upload & Update Logo'}
          </button>

          {message && (
            <div className="mt-4 p-4 bg-gray-100 rounded-lg">
              <p className="text-sm text-gray-700">{message}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}