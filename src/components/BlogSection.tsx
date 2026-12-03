import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  BookOpen,
  Clock,
  Calendar,
  ArrowRight,
  RefreshCw,
  X,
  Share2,
  Check,
  Tag,
  Newspaper,
  Compass,
} from 'lucide-react';
import { Language } from '../types';
import { fetchBlogArticlesClient, generateBlogArticleClient } from '../lib/blog-client';
import { Avatar } from './Avatar';

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: 'tourisme' | 'location' | 'conseils' | 'evenements';
  categoryLabel: string;
  readTime: string;
  date: string;
  author: {
    name: string;
    role: string;
    avatar: string;
  };
  imageUrl: string;
  imagePosition?: 'center' | 'top' | 'bottom';
  imageFit?: 'cover' | 'contain';
  imageHeight?: 'auto' | 'small' | 'medium' | 'large';
  tags: string[];
  metaTitle: string;
  metaDescription: string;
  generatedByAi?: boolean;
  createdAt?: string;
}

interface BlogSectionProps {
  currentLang?: Language;
}

export function BlogSection({ currentLang = 'fr' }: BlogSectionProps) {
  const [articles, setArticles] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [generating, setGenerating] = useState<boolean>(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedArticle, setSelectedArticle] = useState<BlogPost | null>(null);
  const [customTopic, setCustomTopic] = useState<string>('');
  const [showGeneratorInput, setShowGeneratorInput] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [notification, setNotification] = useState<string | null>(null);

  // Fetch blog articles
  const fetchArticles = async () => {
    setLoading(true);
    try {
      const data = await fetchBlogArticlesClient();
      setArticles(data);
    } catch (err) {
      console.error('Error loading blog articles:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, []);

  // Generate new article via Gemini AI
  const handleGenerateArticle = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setGenerating(true);
    setNotification(null);
    try {
      const article = await generateBlogArticleClient(customTopic);
      setArticles(prev => [article, ...prev.filter(a => a.id !== article.id)]);
      setSelectedArticle(article);
      setCustomTopic('');
      setShowGeneratorInput(false);
      setNotification('✨ Nouvel article généré avec succès par Google AI (Gemini) !');
      setTimeout(() => setNotification(null), 5000);
    } catch (err) {
      console.error('Error generating article:', err);
      setNotification('⚠️ Erreur lors de la génération. Veuillez réessayer.');
    } finally {
      setGenerating(false);
    }
  };

  const categories = [
    { id: 'all', label: 'Tous les articles' },
    { id: 'tourisme', label: 'Tourisme & Découverte' },
    { id: 'location', label: 'Location & Flexibilité' },
    { id: 'conseils', label: 'Conseils & Guide' },
  ];

  const filteredArticles = selectedCategory === 'all'
    ? articles
    : articles.filter(a => a.category === selectedCategory || a.categoryLabel.toLowerCase().includes(selectedCategory));

  const handleShareArticle = (article: BlogPost) => {
    const url = `${window.location.origin}/#blog-${article.slug}`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3000);
  };

  return (
    <section id="blog" className="py-20 bg-slate-900 text-white relative overflow-hidden">
      {/* Background decoration grid & glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(249,115,22,0.12),transparent_50%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(217,70,239,0.08),transparent_50%)] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-semibold uppercase tracking-wider mb-4 shadow-sm">
            <Sparkles className="w-4 h-4 text-orange-400 animate-pulse" />
            <span>Blog, Actualités & SEO Sénégal</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
            Explorez le Sénégal & la <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-300 to-orange-500">Location Courte Durée</span>
          </h2>

          <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed">
            Conseils de voyage, opportunités d'investissement et guides régionaux à Dakar, Saly & Thiès — alimentés dynamiquement par l'IA Google Gemini.
          </p>

          {/* AI Generation Trigger Header Button */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => setShowGeneratorInput(!showGeneratorInput)}
              disabled={generating}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-sm shadow-lg shadow-orange-500/25 transition-all transform hover:-translate-y-0.5 cursor-pointer disabled:opacity-60"
            >
              {generating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Génération AI en cours...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-200" />
                  <span>Générer un article avec Google AI</span>
                </>
              )}
            </button>
          </div>

          {/* Generator Input Form */}
          {showGeneratorInput && (
            <form onSubmit={handleGenerateArticle} className="mt-6 p-4 rounded-2xl bg-slate-800/90 border border-slate-700 max-w-xl mx-auto shadow-2xl animate-fade-in">
              <label className="block text-left text-xs font-semibold text-slate-300 mb-2">
                Sujet de l'article (laissez vide pour un sujet automatique) :
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="ex: Les plus beaux studios meublés de Ngor Virage..."
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-orange-500"
                />
                <button
                  type="submit"
                  disabled={generating}
                  className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm rounded-xl transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
                >
                  {generating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  <span>Créer</span>
                </button>
              </div>
            </form>
          )}

          {notification && (
            <div className="mt-4 p-3 rounded-xl bg-orange-500/20 border border-orange-500/30 text-orange-200 text-xs sm:text-sm font-medium animate-fade-in max-w-lg mx-auto">
              {notification}
            </div>
          )}
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Articles Grid */}
        {loading ? (
          <div className="py-20 text-center">
            <RefreshCw className="w-8 h-8 text-orange-500 animate-spin mx-auto mb-3" />
            <p className="text-slate-400 text-sm">Chargement des articles SEO...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredArticles.map((article) => (
              <article
                key={article.id}
                onClick={() => setSelectedArticle(article)}
                className="bg-slate-800/80 rounded-3xl border border-slate-700/80 overflow-hidden hover:border-orange-500/50 hover:shadow-2xl hover:shadow-orange-500/10 transition-all duration-300 group cursor-pointer flex flex-col"
              >
                {/* Article Banner Image */}
                <div className="relative h-48 overflow-hidden bg-slate-950">
                  <img
                    src={article.imageUrl}
                    alt={article.title}
                    className={`w-full h-full ${
                      article.imageFit === 'contain' ? 'object-contain bg-slate-950' : 'object-cover'
                    } ${
                      article.imagePosition === 'top' ? 'object-top' : article.imagePosition === 'bottom' ? 'object-bottom' : 'object-center'
                    } group-hover:scale-105 transition-transform duration-500`}
                    loading="lazy"
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className="px-3 py-1 rounded-full bg-slate-900/80 backdrop-blur-md text-orange-400 text-[11px] font-bold uppercase tracking-wider border border-slate-700/60">
                      {article.categoryLabel}
                    </span>
                    {article.generatedByAi && (
                      <span className="px-2.5 py-1 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 text-white text-[10px] font-extrabold flex items-center gap-1 shadow-sm">
                        <Sparkles className="w-3 h-3 text-amber-200" />
                        <span>Google AI</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Article Content Preview */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Meta Info */}
                    <div className="flex items-center gap-4 text-xs text-slate-400 mb-3">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-500" />
                        {article.date}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-500" />
                        {article.readTime}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-white group-hover:text-orange-400 transition-colors line-clamp-2 leading-snug mb-3">
                      {article.title}
                    </h3>

                    <p className="text-slate-300 text-sm line-clamp-3 leading-relaxed mb-4">
                      {article.excerpt}
                    </p>
                  </div>

                  <div>
                    {/* Tags list */}
                    <div className="flex flex-wrap gap-1.5 mb-5">
                      {article.tags.slice(0, 3).map((tag, idx) => (
                        <span key={idx} className="text-[10px] px-2 py-0.5 rounded-md bg-slate-900/80 text-slate-400 border border-slate-700/50">
                          #{tag}
                        </span>
                      ))}
                    </div>

                    {/* Author & Action */}
                    <div className="pt-4 border-t border-slate-700/60 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <Avatar 
                          name={article.author.name} 
                          size="sm"
                          className="border border-slate-600" 
                        />
                        <div className="text-xs">
                          <p className="font-semibold text-slate-200">{article.author.name}</p>
                        </div>
                      </div>

                      <span className="text-xs font-bold text-orange-400 group-hover:text-orange-300 flex items-center gap-1 transition-transform group-hover:translate-x-1">
                        <span>Lire</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

      </div>

      {/* Full Article Reader Modal */}
      {selectedArticle && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in overflow-y-auto">
          <div className="bg-white text-slate-900 rounded-3xl max-w-3xl w-full shadow-2xl relative border border-slate-200 p-6 sm:p-10 my-auto">
            {/* Close Button */}
            <button
              onClick={() => setSelectedArticle(null)}
              className="absolute top-5 right-5 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Header */}
            <div className="mb-6">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="px-3 py-1 rounded-full bg-orange-100 text-orange-800 text-xs font-bold uppercase tracking-wider">
                  {selectedArticle.categoryLabel}
                </span>
                {selectedArticle.generatedByAi && (
                  <span className="px-3 py-1 rounded-full bg-slate-900 text-amber-300 text-xs font-bold flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    <span>Généré par Google AI</span>
                  </span>
                )}
                <span className="text-xs text-slate-500 flex items-center gap-1 ml-auto">
                  <Clock className="w-3.5 h-3.5" />
                  {selectedArticle.readTime}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight mb-4">
                {selectedArticle.title}
              </h1>

              <div className="flex items-center justify-between border-b border-slate-100 pb-4 text-xs text-slate-500">
                <div className="flex items-center gap-3">
                  <Avatar 
                    name={selectedArticle.author.name} 
                    className="border border-slate-200" 
                  />
                  <div>
                    <p className="font-bold text-slate-800">{selectedArticle.author.name}</p>
                    <p className="text-slate-400">{selectedArticle.author.role}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleShareArticle(selectedArticle)}
                    className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors flex items-center gap-1 text-xs font-semibold cursor-pointer"
                  >
                    {copiedLink ? <Check className="w-4 h-4 text-green-600" /> : <Share2 className="w-4 h-4" />}
                    <span>{copiedLink ? 'Lien copié' : 'Partager'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Article Image */}
            <div className="rounded-2xl overflow-hidden mb-8 bg-slate-100 flex items-center justify-center">
              <img
                src={selectedArticle.imageUrl}
                alt={selectedArticle.title}
                className={`w-full ${
                  selectedArticle.imageHeight === 'large'
                    ? 'h-[480px]'
                    : selectedArticle.imageHeight === 'small'
                    ? 'h-[240px]'
                    : selectedArticle.imageHeight === 'auto'
                    ? 'h-auto max-h-[600px]'
                    : 'h-[360px]'
                } ${
                  selectedArticle.imageFit === 'contain' ? 'object-contain bg-slate-900' : 'object-cover'
                } ${
                  selectedArticle.imagePosition === 'top'
                    ? 'object-top'
                    : selectedArticle.imagePosition === 'bottom'
                    ? 'object-bottom'
                    : 'object-center'
                } transition-all duration-300`}
              />
            </div>

            {/* Article Body Content */}
            <div
              className="prose prose-slate max-w-none text-slate-700 leading-relaxed space-y-4"
              dangerouslySetInnerHTML={{ __html: selectedArticle.content }}
            />

            {/* Footer Tags */}
            <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-2">
              <Tag className="w-4 h-4 text-slate-400" />
              {selectedArticle.tags.map((tag, idx) => (
                <span key={idx} className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-xs font-medium">
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
