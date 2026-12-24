'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import { FiArrowRight, FiPlus, FiTrash2, FiUploadCloud } from 'react-icons/fi';
import { getFirebaseStorage } from '@/firebase';
import { resolveImageUrl } from '@/lib/format';
import {
  addCategory,
  addSubCategory,
  deleteCategory,
  fetchCategory,
} from '@/services/category';

export default function AddCategory({ type = 'category' }) {
  const params = useParams();
  const parentCategory = params?.id;

  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const loadCategories = async () => {
    try {
      const { data } = await fetchCategory({
        type,
        parentCategory,
        limit: '0',
      });
      if (data?.success) {
        setCategories(data.AllCategory || []);
      }
    } catch {
      toast.error('Failed to load categories.');
    }
  };

  useEffect(() => {
    loadCategories();
  }, [type, parentCategory]);

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const storage = getFirebaseStorage();
      const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}-${file.name}`;
      const storageRef = ref(storage, `ecommerce/${uniqueName}`);
      const uploadTask = uploadBytesResumable(storageRef, file);

      uploadTask.on(
        'state_changed',
        (snapshot) => {
          setUploadProgress(
            Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100)
          );
        },
        () => {
          setUploadProgress(0);
          toast.error('Image upload failed. You can also paste an image URL.');
        },
        async () => {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          setPhotoUrl(url);
          setUploadProgress(0);
          toast.success('Image uploaded');
        }
      );
    } catch {
      toast.error('Storage upload unavailable.');
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error(`Please enter a ${type} name.`);
      return;
    }

    try {
      setSubmitting(true);
      const { data } =
        type === 'category'
          ? await addCategory(name.trim())
          : await addSubCategory(name.trim(), parentCategory, photoUrl || undefined);

      if (data?.success) {
        toast.success(data.message);
        setName('');
        setPhotoUrl('');
        await loadCategories();
      } else {
        toast.error(data?.message || `Could not create ${type}.`);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Admin authorization required.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      const { data } = await deleteCategory(id, type);
      if (data?.success) {
        toast.success(data.message);
        await loadCategories();
      } else {
        toast.error(data?.message || 'Could not delete item.');
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Error deleting item.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <Link
          href={type === 'category' ? '/adminprofile' : '/admin/addcategory'}
          className="text-xs font-semibold text-accent hover:underline"
        >
          ← Back to {type === 'category' ? 'Admin Console' : 'Categories'}
        </Link>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink mt-2">
          Manage {type === 'category' ? 'Categories' : 'Subcategories'}
        </h1>
      </div>

      {/* Create Form */}
      <form
        onSubmit={handleCreate}
        className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-soft grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
      >
        <div className="md:col-span-5">
          <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
            {type === 'category' ? 'Category Name' : 'Subcategory Name'}
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={`e.g. ${type === 'category' ? 'Audio' : 'Headphones'}`}
            className="w-full h-11 px-3.5 rounded-xl bg-surface-muted border border-slate-200 focus:border-accent focus:bg-white outline-none text-sm text-ink"
          />
        </div>

        <div className="md:col-span-4">
          <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
            Image URL (or upload)
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={photoUrl}
              onChange={(e) => setPhotoUrl(e.target.value)}
              placeholder="/image/laptop-silver.jpg"
              className="w-full h-11 px-3.5 rounded-xl bg-surface-muted border border-slate-200 focus:border-accent focus:bg-white outline-none text-sm text-ink"
            />
            <label className="h-11 w-11 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center cursor-pointer shrink-0">
              <FiUploadCloud className="w-4 h-4 text-ink-secondary" />
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
          </div>
          {uploadProgress > 0 && (
            <p className="text-[11px] text-accent mt-1">Uploading {uploadProgress}%</p>
          )}
        </div>

        <div className="md:col-span-3">
          <button
            type="submit"
            disabled={submitting}
            className="w-full h-11 rounded-xl bg-ink text-white text-sm font-semibold hover:bg-slate-800 inline-flex items-center justify-center gap-2 transition-colors"
          >
            <FiPlus className="w-4 h-4" />
            {submitting ? 'Saving...' : 'Add'}
          </button>
        </div>
      </form>

      {/* List */}
      <div className="bg-white border border-slate-200/80 rounded-3xl overflow-hidden shadow-soft divide-y divide-slate-100">
        {categories.length === 0 ? (
          <p className="p-10 text-center text-sm text-ink-muted">
            No {type === 'category' ? 'categories' : 'subcategories'} found yet.
          </p>
        ) : (
          categories.map((cat) => (
            <div
              key={cat._id}
              className="px-5 py-4 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="relative w-16 h-12 rounded-lg overflow-hidden bg-[#F3F4F6] shrink-0">
                  <Image
                    src={resolveImageUrl(cat.photos, cat.name || '')}
                    alt={cat.name}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-display font-semibold text-sm text-ink truncate">
                    {cat.name}
                  </p>
                  {type === 'category' && (
                    <Link
                      href={`/admin/addSubCategory/${cat._id}`}
                      className="text-xs font-medium text-accent hover:underline inline-flex items-center gap-1 mt-0.5"
                    >
                      Manage subcategories
                      <FiArrowRight className="w-3 h-3" />
                    </Link>
                  )}
                </div>
              </div>

              <button
                type="button"
                aria-label={`Delete ${cat.name}`}
                onClick={() => handleDelete(cat._id)}
                className="p-2 rounded-lg text-ink-muted hover:text-rose-600 hover:bg-rose-50 transition-colors"
              >
                <FiTrash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
