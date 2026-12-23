import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Plus,
  Trash2,
  Edit3,
  Eye,
  Search,
  Upload,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  X,
  FileText,
  Tag,
  Globe,
  User,
  Clock,
  ArrowLeft,
  Link as LinkIcon,
} from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import { BlogPost } from './BlogSection';
import { uploadFileToStorage, STORAGE_BUCKET } from '../lib/tonssbase';
import {
  fetchBlogArticlesClient,
  generateBlogArticleClient,
  saveBlogArticleClient,
  deleteBlogArticleClient,
} from '../lib/blog-client';

const SENECAL_IMAGE_PRESETS = [
  { label: 'Dakar & Almadies', url: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&auto=format&fit=crop&q=80' },
  { label: 'Plage & Villa Saly', url: 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=1200&auto=format&fit=crop&q=80' },
  { label: 'Chambre Luxe', url: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1200&auto=format&fit=crop&q=80' },
  { label: 'Aéroport & Escale', url: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=1200&auto=format&fit=crop&q=80' },
  { label: 'Piscine & Détente', url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=1200&auto=format&fit=crop&q=80' },
  { label: 'Événement & Culture', url: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1200&auto=format&fit=crop&q=80' },
];

const AUTHOR_AVATAR_PRESETS = [
  { label: 'Rédactrice Femme 1', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80' },
  { label: 'Rédacteur Homme 1', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80' },
  { label: 'Experte Immo Femme', url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80' },
  { label: 'Consultant Homme 2', url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80' },
];

import { Avatar } from './Avatar';

export function AdminBlogManager() {
  const toastCtx = useToast();
  const showToast = toastCtx.showToast || toastCtx.toast;
  const [articles, setArticles] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [generating, setGenerating] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  
  // View states: 'list' | 'editor' | 'preview'
  const [view, setView] = useState<'list' | 'editor' | 'preview'>('list');
  const [activeArticle, setActiveArticle] = useState<BlogPost | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Form Fields
  const [formData, setFormData] = useState<Partial<BlogPost>>({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    category: 'tourisme',
    categoryLabel: 'Tourisme & Découverte',
    readTime: '4 min',
    imageUrl: SENECAL_IMAGE_PRESETS[0].url,
    tags: ['Dakar', 'Sénégal', 'Location'],
    metaTitle: '',
    metaDescription: '',
    author: {
      name: 'Administrateur Waaxtu',
      role: 'Rédaction Waaxtu',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    },
  });

  const [tagsInput, setTagsInput] = useState<string>('Dakar, Sénégal, Location');
  const [saving, setSaving] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const authorFileInputRef = useRef<HTMLInputElement>(null);

  // Load articles
  const fetchArticles = async () => {
    setLoading(true);
    try {
      const data = await fetchBlogArticlesClient();
      setArticles(data);
    } catch (err) {
      console.error('Error fetching blog articles:', err);
      showToast('Erreur lors du chargement des articles', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, []);

  // Open Editor for New Article
  const handleCreateNew = () => {
    setActiveArticle(null);
    setFormData({
      title: '',
      slug: '',
      excerpt: '',
      content: '<p class="lead font-medium text-slate-700 text-lg leading-relaxed mb-6">\n  Inscrivez votre texte d\'introduction ici...\n</p>\n\n<h3 class="text-xl font-bold text-slate-900 mt-8 mb-4">Sous-titre explicatif</h3>\n<p class="text-slate-600 leading-relaxed mb-4">\n  Contenu rédigé de votre article.\n</p>',
      category: 'tourisme',
      categoryLabel: 'Tourisme & Découverte',
      readTime: '4 min',
      date: new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }),
      imageUrl: SENECAL_IMAGE_PRESETS[0].url,
      tags: ['Sénégal', 'Dakar', 'Location'],
      metaTitle: '',
      metaDescription: '',
      author: {
        name: 'Administrateur Waaxtu',
        role: 'Rédaction Waaxtu',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      },
    });
    setTagsInput('Sénégal, Dakar, Location');
    setView('editor');
  };

  // Open Editor for Existing Article
  const handleEdit = (article: BlogPost) => {
    setActiveArticle(article);
    setFormData({ ...article });
    setTagsInput(article.tags ? article.tags.join(', ') : '');
    setView('editor');
  };

  // Handle File Upload
  const handleImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Veuillez sélectionner un fichier image valide (JPG, PNG, WebP)', 'error');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      showToast('L\'image dépasse 10 Mo', 'error');
      return;
    }

    try {
      showToast('Traitement de l\'image...', 'info');
      const imageUrl = await uploadFileToStorage(file, 'blog_covers');
      setFormData(prev => ({ ...prev, imageUrl }));
      showToast('Image ajoutée avec succès !', 'success');
    } catch (err) {
      console.error('Error processing cover image:', err);
      showToast('Erreur lors du traitement de l\'image', 'error');
    }
  };

  // Handle Author Photo File Upload
  const handleAuthorImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Veuillez sélectionner un fichier image valide pour l\'auteur', 'error');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      showToast('La photo dépasse 10 Mo', 'error');
      return;
    }

    try {
      showToast('Traitement de la photo d\'auteur...', 'info');
      const avatarUrl = await uploadFileToStorage(file, 'authors');
      setFormData(prev => ({
        ...prev,
        author: {
          name: prev.author?.name || '',
          role: prev.author?.role || 'Équipe Waaxtu',
          avatar: avatarUrl
        }
      }));
      showToast('Photo de l\'auteur enregistrée avec succès !', 'success');
    } catch (err) {
      console.error('Error processing author image:', err);
      showToast('Erreur lors du traitement de la photo d\'auteur', 'error');
    }
  };

  // Save Article
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title?.trim()) {
      showToast('Le titre de l\'article est obligatoire', 'error');
      return;
    }

    setSaving(true);
    try {
      const parsedTags = tagsInput
        .split(',')
        .map(t => t.trim())
        .filter(t => t.length > 0);

      const generatedSlug = formData.slug?.trim() || formData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

      const payload: Partial<BlogPost> = {
        ...formData,
        id: activeArticle ? activeArticle.id : `article-${Date.now()}`,
        slug: generatedSlug,
        tags: parsedTags,
        metaTitle: formData.metaTitle || `${formData.title} | Waaxtu Sénégal`,
        metaDescription: formData.metaDescription || formData.excerpt || '',
      };

      const saved = await saveBlogArticleClient(payload);
      showToast('Article enregistré avec succès !', 'success');
      await fetchArticles();
      setView('list');
    } catch (err) {
      console.error('Error saving article:', err);
      showToast('Erreur lors de l\'enregistrement', 'error');
    } finally {
      setSaving(false);
    }
  };

  // Delete Article
  const handleDelete = async (id: string) => {
    try {
      await deleteBlogArticleClient(id);
      showToast('Article supprimé avec succès', 'success');
      setArticles(prev => prev.filter(a => a.id !== id && a.slug !== id));
      setDeleteConfirmId(null);
    } catch (err) {
      console.error('Error deleting article:', err);
      showToast('Erreur lors de la suppression', 'error');
    }
  };

  // Generate with Gemini AI
  const handleGenerateAi = async () => {
    setGenerating(true);
    showToast('Génération de l\'article par Google AI en cours...', 'info');
    try {
      const article = await generateBlogArticleClient();
      showToast('Article généré avec succès par Google AI (Gemini) !', 'success');
      await fetchArticles();
      handleEdit(article);
    } catch (err) {
      console.error('Error generating AI post:', err);
      showToast('Erreur lors de la génération AI', 'error');
    } finally {
      setGenerating(false);
    }
  };

  // Quick HTML snippets helper for content textarea
  const insertHtmlSnippet = (snippet: string) => {
    setFormData(prev => ({
      ...prev,
      content: (prev.content || '') + '\n' + snippet,
    }));
  };

  const filteredArticles = articles.filter(a =>
    a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.excerpt.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.categoryLabel.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 py-2">
      
      {/* View Switcher Bar */}
      {view === 'list' && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 shadow-md">
          <div>
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-orange-400" />
              <h3 className="text-lg font-bold text-white">Blog, Actualités & SEO Sénégal</h3>
            </div>
            <p className="text-xs text-slate-300 mt-1">
              Gérez les articles du blog, téléversez des images d'illustration et optimisez le référencement Google.
            </p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleGenerateAi}
              disabled={generating}
              className="px-4 py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
            >
              {generating ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-amber-200" />}
              <span>Générer avec Google AI</span>
            </button>

            <button
              onClick={handleCreateNew}
              className="px-4 py-2 bg-white text-slate-900 hover:bg-slate-100 font-bold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4 text-orange-600" />
              <span>Créer un article</span>
            </button>
          </div>
        </div>
      )}

      {/* VIEW 1: LIST OF ARTICLES */}
      {view === 'list' && (
        <div className="space-y-4">
          
          {/* Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Rechercher un article par titre, catégorie ou mot-clé..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-orange-500"
            />
          </div>

          {loading ? (
            <div className="py-12 text-center text-slate-500 text-xs flex items-center justify-center gap-2">
              <RefreshCw className="w-4 h-4 animate-spin text-orange-500" />
              <span>Chargement des articles...</span>
            </div>
          ) : filteredArticles.length === 0 ? (
            <div className="py-12 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 p-6">
              <FileText className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-slate-600 text-sm font-semibold">Aucun article trouvé</p>
              <p className="text-slate-400 text-xs mt-1">Cliquez sur "Créer un article" ou "Générer avec Google AI" pour commencer.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {filteredArticles.map((article) => (
                <div
                  key={article.id}
                  className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-orange-300 shadow-sm transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={article.imageUrl}
                      alt={article.title}
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover border border-slate-200 shrink-0 bg-slate-100"
                    />
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-orange-50 text-orange-700 text-[10px] font-bold">
                          {article.categoryLabel}
                        </span>
                        {article.generatedByAi && (
                          <span className="px-1.5 py-0.5 rounded-md bg-purple-100 text-purple-700 text-[9px] font-extrabold flex items-center gap-0.5">
                            <Sparkles className="w-2.5 h-2.5" />
                            <span>AI</span>
                          </span>
                        )}
                        <span className="text-[10px] text-slate-400">{article.date}</span>
                      </div>

                      <h4 className="text-sm font-bold text-slate-900 truncate">
                        {article.title}
                      </h4>

                      <p className="text-xs text-slate-500 line-clamp-1">
                        {article.excerpt}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <button
                      onClick={() => {
                        setActiveArticle(article);
                        setView('preview');
                      }}
                      className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                      title="Voir aperçu"
                    >
                      <Eye className="w-3.5 h-3.5 text-slate-600" />
                      <span className="hidden sm:inline">Aperçu</span>
                    </button>

                    <button
                      onClick={() => handleEdit(article)}
                      className="p-2 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-700 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                      title="Modifier"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-orange-600" />
                      <span className="hidden sm:inline">Éditer</span>
                    </button>

                    {deleteConfirmId === article.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleDelete(article.id)}
                          className="px-2 py-1.5 rounded-lg bg-red-600 text-white text-[10px] font-bold transition-all cursor-pointer"
                        >
                          Oui
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(null)}
                          className="px-2 py-1.5 rounded-lg bg-slate-200 text-slate-700 text-[10px] font-bold transition-all cursor-pointer"
                        >
                          Non
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setDeleteConfirmId(article.id)}
                        className="p-2 rounded-xl bg-slate-100 hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                        title="Supprimer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: ARTICLE EDITOR */}
      {view === 'editor' && (
        <form onSubmit={handleSave} className="space-y-6 bg-slate-50 p-6 rounded-2xl border border-slate-200">
          
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <button
              type="button"
              onClick={() => setView('list')}
              className="text-xs font-bold text-slate-600 hover:text-slate-900 flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Retour à la liste</span>
            </button>
            <h3 className="text-base font-extrabold text-slate-900">
              {activeArticle ? 'Modifier l\'article' : 'Créer un nouvel article SEO'}
            </h3>
          </div>

          {/* Title & Slug */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Titre de l'article *
              </label>
              <input
                type="text"
                required
                placeholder="ex: Les plus beaux studios meublés à l'heure à Dakar"
                value={formData.title || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Slug URL (ex: location-studio-dakar)
              </label>
              <input
                type="text"
                placeholder="généré automatiquement si vide"
                value={formData.slug || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-orange-500"
              />
            </div>
          </div>

          {/* Category & Read Time */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Catégorie Cible
              </label>
              <select
                value={formData.category || 'tourisme'}
                onChange={(e) => {
                  const val = e.target.value as any;
                  const labels: Record<string, string> = {
                    tourisme: 'Tourisme & Découverte',
                    location: 'Location & Flexibilité',
                    conseils: 'Conseils & Guide',
                    evenements: 'Événements & Culture',
                  };
                  setFormData(prev => ({
                    ...prev,
                    category: val,
                    categoryLabel: labels[val] || 'Tourisme & Découverte',
                  }));
                }}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-orange-500"
              >
                <option value="tourisme">Tourisme & Découverte</option>
                <option value="location">Location & Flexibilité</option>
                <option value="conseils">Conseils & Guide</option>
                <option value="evenements">Événements & Culture</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Libellé de catégorie
              </label>
              <input
                type="text"
                value={formData.categoryLabel || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, categoryLabel: e.target.value }))}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Temps de lecture
              </label>
              <input
                type="text"
                placeholder="4 min"
                value={formData.readTime || '4 min'}
                onChange={(e) => setFormData(prev => ({ ...prev, readTime: e.target.value }))}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-orange-500"
              />
            </div>
          </div>

          {/* Excerpt */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Extrait / Résumé (pour la carte d'affichage)
            </label>
            <textarea
              rows={2}
              placeholder="Court paragraphe d'accroche (150-200 caractères)..."
              value={formData.excerpt || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, excerpt: e.target.value }))}
              className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-orange-500"
            />
          </div>

          {/* IMAGE UPLOAD & RECADRAGE SECTION */}
          <div className="p-4 bg-white rounded-2xl border border-slate-300 space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-orange-500" />
                <span>Image d'illustration & Recadrage de l'affichage</span>
              </label>
              <span className="text-[10px] text-slate-500">Téléversement local, URL & Réglage Cadrage</span>
            </div>

            {/* Live Image Framing Preview Box */}
            {formData.imageUrl && (
              <div className="space-y-3">
                <div className="relative rounded-2xl overflow-hidden h-52 bg-slate-950 border border-slate-300 group flex items-center justify-center">
                  <img
                    src={formData.imageUrl}
                    alt="Aperçu du recadrage"
                    className={`w-full h-full transition-all duration-300 ${
                      formData.imageFit === 'contain' ? 'object-contain bg-slate-950' : 'object-cover'
                    } ${
                      formData.imagePosition === 'top'
                        ? 'object-top'
                        : formData.imagePosition === 'bottom'
                        ? 'object-bottom'
                        : 'object-center'
                    }`}
                  />
                  <div className="absolute top-2 right-2 opacity-90 group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, imageUrl: '' }))}
                      className="px-2.5 py-1 bg-red-600/90 hover:bg-red-600 text-white rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer shadow-md"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Supprimer</span>
                    </button>
                  </div>

                  <div className="absolute bottom-2 left-2 bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-lg text-[10px] text-amber-300 font-bold border border-slate-700">
                    Aperçu du recadrage en direct
                  </div>
                </div>

                {/* Framing & Cropping Controls */}
                <div className="p-3 bg-slate-100/80 rounded-xl border border-slate-200 space-y-3">
                  <div className="text-[11px] font-extrabold text-slate-800 flex items-center gap-1">
                    <span>⚙️ Réglage du Recadrage & de la Position de la Photo :</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {/* Position Focus */}
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-1">
                        Alignment / Focus de l'image :
                      </label>
                      <div className="grid grid-cols-3 gap-1">
                        <button
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, imagePosition: 'top' }))}
                          className={`py-1.5 px-2 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                            formData.imagePosition === 'top' ? 'bg-orange-600 text-white shadow-xs' : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          ⬆️ Haut
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, imagePosition: 'center' }))}
                          className={`py-1.5 px-2 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                            (!formData.imagePosition || formData.imagePosition === 'center') ? 'bg-orange-600 text-white shadow-xs' : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          🎯 Centre
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, imagePosition: 'bottom' }))}
                          className={`py-1.5 px-2 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                            formData.imagePosition === 'bottom' ? 'bg-orange-600 text-white shadow-xs' : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          ⬇️ Bas
                        </button>
                      </div>
                    </div>

                    {/* Fit Mode */}
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-1">
                        Mode d'Ajustement :
                      </label>
                      <div className="grid grid-cols-2 gap-1">
                        <button
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, imageFit: 'cover' }))}
                          className={`py-1.5 px-2 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                            (!formData.imageFit || formData.imageFit === 'cover') ? 'bg-orange-600 text-white shadow-xs' : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          🖼️ Remplir (Rogné)
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, imageFit: 'contain' }))}
                          className={`py-1.5 px-2 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                            formData.imageFit === 'contain' ? 'bg-orange-600 text-white shadow-xs' : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          🔍 Entier (Sans rognage)
                        </button>
                      </div>
                    </div>

                    {/* Height / Format */}
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-1">
                        Hauteur de la photo :
                      </label>
                      <div className="grid grid-cols-4 gap-1">
                        <button
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, imageHeight: 'small' }))}
                          className={`py-1.5 px-1 rounded-lg text-[9px] font-bold transition-all cursor-pointer ${
                            formData.imageHeight === 'small' ? 'bg-orange-600 text-white shadow-xs' : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          Petit
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, imageHeight: 'medium' }))}
                          className={`py-1.5 px-1 rounded-lg text-[9px] font-bold transition-all cursor-pointer ${
                            (!formData.imageHeight || formData.imageHeight === 'medium') ? 'bg-orange-600 text-white shadow-xs' : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          Moyen
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, imageHeight: 'large' }))}
                          className={`py-1.5 px-1 rounded-lg text-[9px] font-bold transition-all cursor-pointer ${
                            formData.imageHeight === 'large' ? 'bg-orange-600 text-white shadow-xs' : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          Grand
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, imageHeight: 'auto' }))}
                          className={`py-1.5 px-1 rounded-lg text-[9px] font-bold transition-all cursor-pointer ${
                            formData.imageHeight === 'auto' ? 'bg-orange-600 text-white shadow-xs' : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          Naturel
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Upload Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Local File Upload Input */}
              <div>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageFileUpload}
                  accept="image/*"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl border border-slate-300 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Upload className="w-4 h-4 text-orange-600" />
                  <span>Téléverser depuis votre appareil</span>
                </button>
              </div>

              {/* Direct Image URL Input */}
              <div className="flex items-center gap-1.5">
                <LinkIcon className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  type="text"
                  placeholder="Ou collez une URL d'image (https://...)"
                  value={formData.imageUrl || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, imageUrl: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>

            {/* Presets Gallery */}
            <div>
              <p className="text-[11px] font-bold text-slate-600 mb-2">
                Ou choisissez une image du Sénégal dans la galerie :
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                {SENECAL_IMAGE_PRESETS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, imageUrl: preset.url }))}
                    className={`relative rounded-lg overflow-hidden h-16 border-2 transition-all cursor-pointer group ${
                      formData.imageUrl === preset.url ? 'border-orange-500 ring-2 ring-orange-400/30' : 'border-transparent hover:border-slate-300'
                    }`}
                  >
                    <img src={preset.url} alt={preset.label} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-slate-900/40 flex items-end p-1">
                      <span className="text-[9px] text-white font-bold truncate">{preset.label}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Content TextArea & Formatting Helpers */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-700">
                Contenu HTML de l'article *
              </label>
              <div className="flex items-center gap-1 text-[10px]">
                <button
                  type="button"
                  onClick={() => insertHtmlSnippet('<h3 class="text-xl font-bold text-slate-900 mt-8 mb-4">Titre de section</h3>')}
                  className="px-2 py-0.5 rounded bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold cursor-pointer"
                >
                  + Titre H3
                </button>
                <button
                  type="button"
                  onClick={() => insertHtmlSnippet('<p class="text-slate-600 leading-relaxed mb-4">\n  Votre paragraphe ici...\n</p>')}
                  className="px-2 py-0.5 rounded bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold cursor-pointer"
                >
                  + Paragraphe
                </button>
                <button
                  type="button"
                  onClick={() => insertHtmlSnippet('<ul class="list-disc pl-6 text-slate-600 space-y-2 mb-6">\n  <li>Élément 1</li>\n  <li>Élément 2</li>\n</ul>')}
                  className="px-2 py-0.5 rounded bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold cursor-pointer"
                >
                  + Liste
                </button>
              </div>
            </div>

            <textarea
              rows={10}
              required
              value={formData.content || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
              className="w-full bg-white border border-slate-300 rounded-xl p-3 text-xs text-slate-900 font-mono leading-relaxed focus:outline-none focus:border-orange-500"
            />
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Mots-Clés / Tags (séparés par des virgules)
            </label>
            <input
              type="text"
              placeholder="Dakar, Saly, Almadies, Location horaire"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-orange-500"
            />
          </div>

          {/* AUTHOR INFORMATION & PHOTO UPLOAD SECTION */}
          <div className="p-4 bg-white rounded-2xl border border-slate-300 space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                <User className="w-4 h-4 text-orange-500" />
                <span>Auteur & Photo de Profil</span>
              </label>
              <span className="text-[10px] text-slate-500">Nom, rôle & Téléversement de photo</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Nom de l'Auteur *
                </label>
                <input
                  type="text"
                  placeholder="Ex: Fatou Sow, Administrateur Waaxtu..."
                  value={formData.author?.name || ''}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    author: {
                      name: e.target.value,
                      role: prev.author?.role || 'Équipe Waaxtu',
                      avatar: prev.author?.avatar || AUTHOR_AVATAR_PRESETS[0].url
                    }
                  }))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Rôle ou Titre de l'Auteur
                </label>
                <input
                  type="text"
                  placeholder="Ex: Expert Immobilier Sénégal, Rédaction Waaxtu..."
                  value={formData.author?.role || ''}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    author: {
                      name: prev.author?.name || '',
                      role: e.target.value,
                      avatar: prev.author?.avatar || AUTHOR_AVATAR_PRESETS[0].url
                    }
                  }))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>

            {/* Author Avatar Upload & Preview */}
            <div className="pt-2 border-t border-slate-100 space-y-3">
              <label className="block text-[11px] font-bold text-slate-700">
                Photo de profil de l'Auteur :
              </label>

              <div className="flex items-center gap-4">
                {/* Avatar Preview Circle */}
                <div className="relative shrink-0">
                  <Avatar 
                    name={formData.author?.name || 'Auteur'} 
                    size="lg"
                    className="border-2 border-orange-500 shadow-sm" 
                  />
                  {formData.author?.avatar && (
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({
                        ...prev,
                        author: {
                          name: prev.author?.name || '',
                          role: prev.author?.role || 'Équipe Waaxtu',
                          avatar: AUTHOR_AVATAR_PRESETS[0].url
                        }
                      }))}
                      className="absolute -top-1 -right-1 p-1 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors shadow-sm cursor-pointer"
                      title="Réinitialiser la photo"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                {/* Upload Buttons & URL Input */}
                <div className="flex-1 space-y-2">
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <input
                      type="file"
                      ref={authorFileInputRef}
                      onChange={handleAuthorImageUpload}
                      accept="image/*"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => authorFileInputRef.current?.click()}
                      className="px-3 py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Téléverser une photo d'auteur</span>
                    </button>

                    <div className="flex-1 flex items-center gap-1.5">
                      <LinkIcon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <input
                        type="text"
                        placeholder="Ou collez l'URL d'une photo (https://...)"
                        value={formData.author?.avatar || ''}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          author: {
                            name: prev.author?.name || '',
                            role: prev.author?.role || 'Équipe Waaxtu',
                            avatar: e.target.value
                          }
                        }))}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>

                  {/* Preset Avatars Selection */}
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-[10px] font-bold text-slate-500">Ou choisir un profil type :</span>
                    <div className="flex items-center gap-1.5">
                      {AUTHOR_AVATAR_PRESETS.map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setFormData(prev => ({
                            ...prev,
                            author: {
                              name: prev.author?.name || '',
                              role: prev.author?.role || 'Équipe Waaxtu',
                              avatar: preset.url
                            }
                          }))}
                          className={`w-7 h-7 rounded-full overflow-hidden border-2 transition-all cursor-pointer ${
                            formData.author?.avatar === preset.url ? 'border-orange-500 ring-2 ring-orange-400/30' : 'border-slate-300 hover:border-slate-400'
                          }`}
                          title={preset.label}
                        >
                          <img src={preset.url} alt={preset.label} className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* SEO Metadata Fields */}
          <div className="p-4 bg-orange-50/50 rounded-2xl border border-orange-200 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-orange-900">
              <Globe className="w-4 h-4 text-orange-600" />
              <span>Optimisation Référencement Google Search (SEO)</span>
            </div>

            <div className="space-y-2">
              <input
                type="text"
                placeholder="Titre Méta SEO pour Google (max 65 caractères)"
                value={formData.metaTitle || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, metaTitle: e.target.value }))}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-orange-500"
              />

              <textarea
                rows={2}
                placeholder="Description Méta SEO pour Google (max 160 caractères)"
                value={formData.metaDescription || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, metaDescription: e.target.value }))}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-orange-500"
              />
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setView('list')}
              className="px-4 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs transition-all cursor-pointer"
            >
              Annuler
            </button>

            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              <span>{activeArticle ? 'Mettre à jour' : 'Publier l\'article'}</span>
            </button>
          </div>

        </form>
      )}

      {/* VIEW 3: FULL ARTICLE PREVIEW */}
      {view === 'preview' && activeArticle && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <button
              onClick={() => setView('list')}
              className="text-xs font-bold text-slate-600 hover:text-slate-900 flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Retour à la liste</span>
            </button>
            <button
              onClick={() => handleEdit(activeArticle)}
              className="px-3 py-1.5 rounded-xl bg-orange-100 text-orange-800 font-bold text-xs flex items-center gap-1 cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Éditer cet article</span>
            </button>
          </div>

          <div className="max-w-2xl mx-auto space-y-4 pt-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-orange-100 text-orange-800 text-xs font-bold">
                {activeArticle.categoryLabel}
              </span>
              <span className="text-xs text-slate-500 ml-auto">{activeArticle.date} • {activeArticle.readTime}</span>
            </div>

            <h2 className="text-2xl font-extrabold text-slate-900">{activeArticle.title}</h2>

            <div className="rounded-xl overflow-hidden max-h-64 bg-slate-100">
              <img src={activeArticle.imageUrl} alt={activeArticle.title} className="w-full h-full object-cover" />
            </div>

            <div
              className="prose prose-slate max-w-none text-slate-700 text-xs leading-relaxed"
              dangerouslySetInnerHTML={{ __html: activeArticle.content }}
            />
          </div>
        </div>
      )}

    </div>
  );
}
