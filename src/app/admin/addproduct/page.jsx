'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import { FiUploadCloud } from 'react-icons/fi';
import { getFirebaseStorage } from '@/firebase';
import { fetchCategory } from '@/services/category';
import { addProduct } from '@/services/product';

const INITIAL_FORM = {
  productName: '',
  brand: 'ElectroLab',
  description: '',
  price: '',
  discountedPrice: '',
  quantity: '10',
  onSale: 'yes',
  colors: 'Obsidian, Silver',
  category: '',
  photoUrls: '',
};

export default function AddProductPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [parentId, setParentId] = useState('');
  const [uploadedPhotos, setUploadedPhotos] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadCats = async () => {
      try {
        const { data } = await fetchCategory({ type: 'category', limit: '0' });
        if (data?.success) setCategories(data.AllCategory || []);
      } catch {}
    };
    loadCats();
  }, []);

  useEffect(() => {
    if (!parentId) {
      setSubCategories([]);
      return;
    }
    const loadSubs = async () => {
      try {
        const { data } = await fetchCategory({
          type: 'subCategory',
          parentCategory: parentId,
          limit: '0',
        });
        if (data?.success) setSubCategories(data.AllCategory || []);
      } catch {}
    };
    loadSubs();
  }, [parentId]);

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    try {
      const storage = getFirebaseStorage();
      const urls = await Promise.all(
        files.map(
          (file) =>
            new Promise((resolve, reject) => {
              const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}-${file.name}`;
              const storageRef = ref(storage, `ecommerce/${filename}`);
              const task = uploadBytesResumable(storageRef, file);
              task.on(
                'state_changed',
                (snap) => {
                  setUploadProgress(
                    Math.round((snap.bytesTransferred / snap.totalBytes) * 100)
                  );
                },
                reject,
                async () => {
                  resolve(await getDownloadURL(task.snapshot.ref));
                }
              );
            })
        )
      );
      setUploadedPhotos((prev) => [...prev, ...urls]);
      setUploadProgress(0);
      toast.success(`${urls.length} image(s) uploaded`);
    } catch {
      setUploadProgress(0);
      toast.error('Upload failed. You can also enter image URLs directly.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.productName || !form.description || !form.price || !form.category) {
      toast.error('Please fill all required fields and select a category.');
      return;
    }

    const manualUrls = form.photoUrls
      .split(',')
      .map((u) => u.trim())
      .filter(Boolean);
    const photos = [...uploadedPhotos, ...manualUrls];

    try {
      setSubmitting(true);
      const { data } = await addProduct({
        productName: form.productName,
        brand: form.brand,
        description: form.description,
        price: Number(form.price),
        discountedPrice: Number(form.discountedPrice || form.price),
        quantity: Number(form.quantity || 0),
        onSale: form.onSale === 'yes',
        colors: form.colors,
        category: form.category,
        photos: photos.length ? photos : ['/image/laptop-silver.jpg'],
      });

      if (data?.success) {
        toast.success(data.message || 'Product added!');
        setForm(INITIAL_FORM);
        setUploadedPhotos([]);
        setParentId('');
      } else {
        toast.error(data?.message || 'Could not add product.');
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Admin authorization required.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full h-11 px-3.5 rounded-xl bg-surface-muted border border-slate-200 focus:border-accent focus:bg-white outline-none text-sm text-ink';

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <Link href="/adminprofile" className="text-xs font-semibold text-accent hover:underline">
        ← Back to Admin Console
      </Link>
      <h1 className="font-display text-3xl font-bold tracking-tight text-ink mt-2 mb-6">
        Add New Product
      </h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-soft space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
              Product Name *
            </label>
            <input
              type="text"
              required
              value={form.productName}
              onChange={(e) => setForm({ ...form, productName: e.target.value })}
              placeholder="AeroBook Pro 14"
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
              Brand
            </label>
            <input
              type="text"
              value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value })}
              placeholder="ElectroLab"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
            Description *
          </label>
          <textarea
            rows={4}
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Describe key features, build quality, and highlights..."
            className="w-full p-3.5 rounded-xl bg-surface-muted border border-slate-200 focus:border-accent focus:bg-white outline-none text-sm text-ink resize-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
              Department *
            </label>
            <select
              value={parentId}
              onChange={(e) => {
                setParentId(e.target.value);
                setForm({ ...form, category: e.target.value });
              }}
              className={inputClass}
            >
              <option value="">Select department</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
              Subcategory
            </label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className={inputClass}
              disabled={subCategories.length === 0}
            >
              <option value={parentId}>
                {subCategories.length ? 'Select subcategory' : 'Choose department first'}
              </option>
              {subCategories.map((sub) => (
                <option key={sub._id} value={sub._id}>
                  {sub.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
              MRP Price (₹) *
            </label>
            <input
              type="number"
              min="0"
              required
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              placeholder="89990"
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
              Sale Price (₹)
            </label>
            <input
              type="number"
              min="0"
              value={form.discountedPrice}
              onChange={(e) => setForm({ ...form, discountedPrice: e.target.value })}
              placeholder="79990"
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
              Stock Quantity
            </label>
            <input
              type="number"
              min="0"
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
              Finishes / Colors (comma-separated)
            </label>
            <input
              type="text"
              value={form.colors}
              onChange={(e) => setForm({ ...form, colors: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
              On Sale
            </label>
            <select
              value={form.onSale}
              onChange={(e) => setForm({ ...form, onSale: e.target.value })}
              className={inputClass}
            >
              <option value="yes">Yes — show deal badge</option>
              <option value="no">No — regular price</option>
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold text-ink-secondary">
            Product Photos (paste URLs or upload)
          </label>
          <input
            type="text"
            value={form.photoUrls}
            onChange={(e) => setForm({ ...form, photoUrls: e.target.value })}
            placeholder="/image/laptop-silver.jpg, /image/hero-laptop.jpg"
            className={inputClass}
          />
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-ink cursor-pointer">
            <FiUploadCloud className="w-4 h-4" />
            Upload Images
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleUpload}
              className="hidden"
            />
          </label>
          {uploadProgress > 0 && (
            <p className="text-xs text-accent">Uploading {uploadProgress}%...</p>
          )}
          {uploadedPhotos.length > 0 && (
            <p className="text-xs text-emerald-700">
              {uploadedPhotos.length} uploaded image(s) attached.
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full h-12 rounded-xl bg-ink text-white text-sm font-semibold hover:bg-slate-800 disabled:bg-slate-300 transition-colors"
        >
          {submitting ? 'Publishing...' : 'Publish Product'}
        </button>
      </form>
    </main>
  );
}
