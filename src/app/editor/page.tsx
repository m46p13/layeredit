"use client";

import { useState, useCallback } from "react";
import Link from "next/link";

interface Layer {
  id: string;
  name: string;
  imageUrl: string;
  visible: boolean;
  opacity: number;
}

export default function Editor() {
  const [image, setImage] = useState<string | null>(null);
  const [layers, setLayers] = useState<Layer[]>([]);
  const [processing, setProcessing] = useState(false);
  const [selectedLayer, setSelectedLayer] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target?.result as string);
        setLayers([]);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target?.result as string);
        setLayers([]);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const processImage = async () => {
    if (!image) return;
    
    setProcessing(true);
    
    // Simulate API call - in production this calls Replicate
    // For demo, we'll create mock layers
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Mock layers for demonstration
    const mockLayers: Layer[] = [
      { id: "1", name: "Background", imageUrl: image, visible: true, opacity: 100 },
      { id: "2", name: "Furniture", imageUrl: image, visible: true, opacity: 100 },
      { id: "3", name: "Walls", imageUrl: image, visible: true, opacity: 100 },
      { id: "4", name: "Floor", imageUrl: image, visible: true, opacity: 100 },
    ];
    
    setLayers(mockLayers);
    setSelectedLayer(mockLayers[0].id);
    setProcessing(false);
  };

  const toggleLayerVisibility = (layerId: string) => {
    setLayers(layers.map(layer => 
      layer.id === layerId ? { ...layer, visible: !layer.visible } : layer
    ));
  };

  const deleteLayer = (layerId: string) => {
    setLayers(layers.filter(layer => layer.id !== layerId));
    if (selectedLayer === layerId) {
      setSelectedLayer(layers[0]?.id || null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <span className="text-lg font-semibold text-gray-900">LayerEdit</span>
          </Link>
          
          <div className="flex items-center gap-3">
            {layers.length > 0 && (
              <button className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
                Export PNG
              </button>
            )}
            {layers.length > 0 && (
              <button className="px-4 py-2 text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition-colors">
                Export Layers
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="flex-1 flex">
        {/* Main Canvas Area */}
        <div className="flex-1 p-6">
          {!image ? (
            /* Upload Area */
            <div
              className={`h-full border-2 border-dashed rounded-xl flex flex-col items-center justify-center transition-colors ${
                dragOver ? "border-blue-500 bg-blue-50" : "border-gray-300 bg-white"
              }`}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
            >
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <p className="text-gray-900 font-medium mb-1">Drop your property photo here</p>
              <p className="text-gray-500 text-sm mb-4">or click to browse</p>
              <label className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 cursor-pointer transition-colors">
                Choose File
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </label>
              <p className="text-xs text-gray-400 mt-4">
                Supports JPG, PNG up to 10MB
              </p>
            </div>
          ) : (
            /* Canvas with Image */
            <div className="h-full bg-white rounded-xl border border-gray-200 flex flex-col">
              <div className="flex-1 relative overflow-hidden flex items-center justify-center p-4">
                {/* Checkerboard background for transparency */}
                <div 
                  className="absolute inset-0 opacity-10"
                  style={{
                    backgroundImage: `linear-gradient(45deg, #ccc 25%, transparent 25%), 
                                     linear-gradient(-45deg, #ccc 25%, transparent 25%), 
                                     linear-gradient(45deg, transparent 75%, #ccc 75%), 
                                     linear-gradient(-45deg, transparent 75%, #ccc 75%)`,
                    backgroundSize: '20px 20px',
                    backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px'
                  }}
                />
                
                {/* Layers stack */}
                <div className="relative max-w-full max-h-full">
                  {layers.length > 0 ? (
                    layers.filter(l => l.visible).map((layer) => (
                      <img
                        key={layer.id}
                        src={layer.imageUrl}
                        alt={layer.name}
                        className={`max-w-full max-h-[60vh] object-contain ${
                          selectedLayer === layer.id ? "ring-2 ring-blue-500" : ""
                        }`}
                        style={{ opacity: layer.opacity / 100 }}
                        onClick={() => setSelectedLayer(layer.id)}
                      />
                    ))
                  ) : (
                    <img
                      src={image}
                      alt="Uploaded"
                      className="max-w-full max-h-[60vh] object-contain"
                    />
                  )}
                </div>
              </div>
              
              {/* Bottom toolbar */}
              <div className="border-t border-gray-200 p-4 flex items-center justify-between">
                <button
                  onClick={() => { setImage(null); setLayers([]); }}
                  className="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded transition-colors"
                >
                  ← Upload Different
                </button>
                
                {layers.length === 0 && (
                  <button
                    onClick={processImage}
                    disabled={processing}
                    className="px-6 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                  >
                    {processing ? (
                      <>
                        <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Processing...
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                        </svg>
                        Extract Layers
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar - Layers Panel */}
        {layers.length > 0 && (
          <div className="w-72 bg-white border-l border-gray-200 flex flex-col">
            <div className="p-4 border-b border-gray-200">
              <h3 className="font-semibold text-gray-900">Layers</h3>
              <p className="text-xs text-gray-500 mt-1">{layers.length} layers detected</p>
            </div>
            
            <div className="flex-1 overflow-y-auto p-2">
              {layers.map((layer, index) => (
                <div
                  key={layer.id}
                  className={`p-3 rounded-lg mb-2 cursor-pointer transition-colors ${
                    selectedLayer === layer.id 
                      ? "bg-blue-50 border border-blue-200" 
                      : "hover:bg-gray-50 border border-transparent"
                  }`}
                  onClick={() => setSelectedLayer(layer.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={(e) => { e.stopPropagation(); toggleLayerVisibility(layer.id); }}
                        className={`w-5 h-5 flex items-center justify-center rounded ${
                          layer.visible ? "text-gray-700" : "text-gray-300"
                        }`}
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          {layer.visible ? (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          ) : (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                          )}
                        </svg>
                      </button>
                      <div className="w-10 h-10 bg-gray-100 rounded border border-gray-200 overflow-hidden">
                        <img src={layer.imageUrl} alt="" className="w-full h-full object-cover" />
                      </div>
                      <span className="text-sm font-medium text-gray-900">{layer.name}</span>
                    </div>
                    
                    <button
                      onClick={(e) => { e.stopPropagation(); deleteLayer(layer.id); }}
                      className="w-6 h-6 flex items-center justify-center text-gray-400 hover:text-red-500 rounded transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Layer Actions */}
            {selectedLayer && (
              <div className="p-4 border-t border-gray-200">
                <p className="text-xs text-gray-500 mb-3">Layer Actions</p>
                <div className="grid grid-cols-2 gap-2">
                  <button className="px-3 py-2 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
                    Recolor
                  </button>
                  <button className="px-3 py-2 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
                    Replace
                  </button>
                  <button className="px-3 py-2 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
                    Move
                  </button>
                  <button className="px-3 py-2 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
                    Resize
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
