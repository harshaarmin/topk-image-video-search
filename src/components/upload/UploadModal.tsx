import React, { useState, useRef, useEffect } from 'react';
import { useLibrary } from '../../context/LibraryContext';
import { useToast } from '../../context/ToastContext';
import { X, UploadCloud, Image as ImageIcon, Trash2, CheckCircle2 } from '../ui/icons';
import { Category } from '../../types';

export const UploadModal: React.FC = () => {
  const { isUploadModalOpen, setIsUploadModalOpen, uploadNewAssets } = useLibrary();
  const { showToast } = useToast();

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [category, setCategory] = useState<Category>('Footwear');
  const [tagsInput, setTagsInput] = useState('studio, commercial, highres');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsUploadModalOpen(false);
      }
    };
    if (isUploadModalOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isUploadModalOpen, setIsUploadModalOpen]);

  if (!isUploadModalOpen) return null;

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    const validFiles: File[] = [];
    const newPreviews: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.type.match(/image\/(jpeg|png|webp)/)) {
        validFiles.push(file);
        newPreviews.push(URL.createObjectURL(file));
      }
    }

    setSelectedFiles(prev => [...prev, ...validFiles]);
    setPreviews(prev => [...prev, ...newPreviews]);
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    setPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;
    setIsUploading(true);
    try {
      const tags = tagsInput.split(',').map(t => t.trim()).filter(Boolean);
      await uploadNewAssets(selectedFiles, category, tags);
      setUploadSuccess(true);
      showToast(`Successfully indexed ${selectedFiles.length} new asset(s)`, 'success');
      setTimeout(() => {
        setIsUploadModalOpen(false);
        setSelectedFiles([]);
        setPreviews([]);
        setUploadSuccess(false);
      }, 1200);
    } catch (err) {
      showToast('Asset upload failed', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 animate-fade-in"
      onClick={() => setIsUploadModalOpen(false)}
    >
      <div
        className="relative w-full max-w-xl bg-[#111218] border border-[#262838] rounded-3xl shadow-2xl overflow-hidden p-6 text-[13px]"
        onClick={e => e.stopPropagation()}
      >
        <button type="button"
          onClick={() => setIsUploadModalOpen(false)}
          className="absolute top-5 right-5 text-[#717688] hover:text-white p-1 rounded-lg cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-base font-bold text-white tracking-tight mb-1">Upload Visual Assets</h2>
        <p className="text-xs text-[#717688] mb-5">
          Upload JPG, PNG or WEBP photos to index them directly into your library.
        </p>

        {uploadSuccess ? (
          <div className="py-12 flex flex-col items-center justify-center text-center">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mb-2 animate-bounce" />
            <p className="text-sm font-bold text-white">Assets Indexed Successfully!</p>
            <p className="text-xs text-[#717688] mt-1">Images added to the library and logged in activity.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Dropzone */}
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={e => e.preventDefault()}
              onDrop={e => {
                e.preventDefault();
                handleFiles(e.dataTransfer.files);
              }}
              className="border-2 border-dashed border-[#292c3c] hover:border-[#ff5500]/60 bg-[#090a0f] rounded-2xl p-7 flex flex-col items-center justify-center cursor-pointer transition-colors"
            >
              <UploadCloud className="w-8 h-8 text-[#ff8a24] mb-2" />
              <p className="font-semibold text-white text-xs">
                Click to browse or drag and drop image files here
              </p>
              <p className="text-[11px] text-[#717688] mt-1 font-mono">Supports JPG, PNG, WEBP (up to 10MB each)</p>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={e => handleFiles(e.target.files)}
              />
            </div>

            {/* Selected Previews */}
            {previews.length > 0 && (
              <div>
                <div className="text-xs text-[#717688] mb-2 font-medium">
                  Selected Files ({selectedFiles.length}):
                </div>
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {previews.map((url, idx) => (
                    <div key={idx} className="relative w-16 h-16 rounded-xl overflow-hidden border border-[#2b2d39] shrink-0 bg-black">
                      <img src={url} alt="preview" className="w-full h-full object-cover" />
                      <button type="button"
                        onClick={e => {
                          e.stopPropagation();
                          removeFile(idx);
                        }}
                        className="absolute top-1 right-1 p-0.5 rounded-md bg-black/70 text-white hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Metadata Fields */}
            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className="text-[11px] text-[#717688] block font-semibold mb-1">Default Category</label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value as Category)}
                  className="w-full bg-[#161822] border border-[#292c3c] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#ff5500]"
                >
                  {['Footwear', 'Apparel', 'Accessories', 'Lifestyle', 'Portraits', 'Architecture'].map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] text-[#717688] block font-semibold mb-1">Tags (comma separated)</label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={e => setTagsInput(e.target.value)}
                  placeholder="studio, product, white"
                  className="w-full bg-[#161822] border border-[#292c3c] rounded-xl px-3 py-2 text-xs text-white placeholder-[#717688] focus:outline-none focus:border-[#ff5500]"
                />
              </div>
            </div>

            {/* Submit */}
            <div className="pt-2 flex justify-end gap-2.5">
              <button type="button"
                onClick={() => setIsUploadModalOpen(false)}
                className="h-[36px] min-h-[36px] max-h-[36px] px-4 rounded-xl border border-[#262833] text-[#717688] hover:text-white cursor-pointer text-xs flex items-center justify-center shrink-0"
              >
                Cancel
              </button>
              <button type="button"
                onClick={handleUpload}
                disabled={selectedFiles.length === 0 || isUploading}
                className="h-[36px] min-h-[36px] max-h-[36px] px-4 rounded-xl bg-white text-black font-semibold text-xs hover:bg-neutral-200 disabled:opacity-40 cursor-pointer shadow-xs active:scale-95 flex items-center justify-center shrink-0"
              >
                {isUploading ? 'Ingesting...' : `Upload & Index (${selectedFiles.length})`}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
