import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Upload,
  X,
  PlusCircle,
  AlertCircle,
  FileText,
  MapPin,
  Tag,
  Flag,
  CheckCircle,
} from 'lucide-react';
import { CATEGORIES, PRIORITIES } from '../../utils/constants';
import { useComplaintStore } from '../../store/complaintStore';
import { Button } from '../../components/common/Button';

export const CreateComplaintPage = () => {
  const navigate = useNavigate();
  const { createComplaint, isLoading, error } = useComplaintStore();

  const [formData, setFormData] = useState({
    title: '',
    category: 'Classroom',
    description: '',
    location: '',
    priority: 'Medium',
  });
  const [files, setFiles] = useState([]);
  const [formError, setFormError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    if (files.length + selectedFiles.length > 5) {
      setFormError('You can upload a maximum of 5 attachments.');
      return;
    }
    setFiles((prev) => [...prev, ...selectedFiles]);
  };

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!formData.title.trim() || !formData.description.trim() || !formData.location.trim()) {
      setFormError('Please fill out all required fields.');
      return;
    }

    const data = new FormData();
    data.append('title', formData.title);
    data.append('category', formData.category);
    data.append('description', formData.description);
    data.append('location', formData.location);
    data.append('priority', formData.priority);

    files.forEach((file) => {
      data.append('attachments', file);
    });

    const res = await createComplaint(data);
    if (res.success) {
      navigate(`/complaints/${res.complaint.complaintId || res.complaint._id}`);
    } else {
      setFormError(res.message);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          Submit Maintenance Complaint
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Provide complete details and optional photos to help staff resolve the issue quickly
        </p>
      </div>

      {(formError || error) && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2 border border-rose-200 dark:border-rose-800">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{formError || error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Category Picker Grid */}
        <div className="glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-3">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5" />
            1. Select Category *
          </label>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
            {CATEGORIES.map((cat) => {
              const isSelected = formData.category === cat.id;
              return (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => setFormData({ ...formData, category: cat.id })}
                  className={`p-3 rounded-2xl text-center text-xs font-bold transition-all border ${
                    isSelected
                      ? 'bg-brand-600 text-white shadow-glow border-transparent scale-105'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-brand-400'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Priority Selector */}
        <div className="glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-3">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Flag className="w-3.5 h-3.5" />
            2. Urgency & Priority *
          </label>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {PRIORITIES.map((p) => {
              const isSelected = formData.priority === p.id;
              return (
                <button
                  type="button"
                  key={p.id}
                  onClick={() => setFormData({ ...formData, priority: p.id })}
                  className={`p-3 rounded-2xl text-xs font-bold border transition-all text-center ${
                    isSelected
                      ? p.id === 'Critical'
                        ? 'bg-rose-600 text-white shadow-lg border-transparent'
                        : 'bg-brand-600 text-white shadow-glow border-transparent'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-brand-400'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Complaint Details */}
        <div className="glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-4">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5" />
            3. Issue Details *
          </label>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Title / Short Summary *
            </label>
            <input
              type="text"
              name="title"
              required
              maxLength={150}
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g., Projector bulb burnt in Seminar Hall B"
              className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Exact Location *
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                name="location"
                required
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g., Block C, 2nd Floor, Room 204"
                className="w-full pl-9 pr-3.5 py-2.5 text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Detailed Description *
            </label>
            <textarea
              name="description"
              required
              rows={4}
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe what happened, when it started, and how it impacts classes or dorms..."
              className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>
        </div>

        {/* Attachment Upload Box */}
        <div className="glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-3">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Upload className="w-3.5 h-3.5" />
            4. Attachments & Photos (Optional, Max 5)
          </label>

          <div className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-6 text-center bg-slate-50/50 dark:bg-slate-900/50 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors">
            <input
              type="file"
              id="file-input"
              multiple
              accept="image/*,.pdf,.doc,.docx,.txt"
              onChange={handleFileChange}
              className="hidden"
            />
            <label htmlFor="file-input" className="cursor-pointer">
              <Upload className="w-8 h-8 text-brand-500 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Click to browse or drag and drop photos & documents
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                PNG, JPG, WEBP, PDF up to 5MB each
              </p>
            </label>
          </div>

          {/* Files List Preview */}
          {files.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
              {files.map((file, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs border border-slate-200/60 dark:border-slate-700/60"
                >
                  <span className="truncate max-w-[200px] text-slate-700 dark:text-slate-300 font-medium">
                    {file.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeFile(i)}
                    className="text-slate-400 hover:text-rose-500 p-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Button
            variant="secondary"
            onClick={() => navigate(-1)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            isLoading={isLoading}
            icon={PlusCircle}
            className="px-6 py-3"
          >
            Submit Complaint
          </Button>
        </div>
      </form>
    </div>
  );
};
