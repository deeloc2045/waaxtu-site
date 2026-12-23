import React, { useState, useEffect } from 'react';
import { X, Mail, CheckCircle, RefreshCw, AlertCircle } from 'lucide-react';
import { tonssbase } from '../lib/tonssbase';
import { useToast } from '../contexts/ToastContext';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ContactModal: React.FC<ContactModalProps> = ({ isOpen, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    phone: '',
    email: '',
    message: ''
  });

  const [errors, setErrors] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });

  const validateField = (field: string, value: string) => {
    let error = '';
    switch (field) {
      case 'name':
        if (value.trim().length > 0 && value.trim().length < 2) {
          error = 'Le nom doit contenir au moins 2 caractères.';
        }
        break;
      case 'email':
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (value.trim().length > 0 && !emailRegex.test(value.trim())) {
          error = 'Veuillez entrer une adresse email valide.';
        }
        break;
      case 'phone':
        const digits = value.replace(/\D/g, '');
        if (value.trim().length > 0 && digits.length < 9) {
          error = 'Le numéro doit contenir au moins 9 chiffres.';
        }
        break;
      case 'message':
        if (value.trim().length > 0 && value.trim().length < 10) {
          error = 'Le message doit contenir au moins 10 caractères.';
        }
        break;
    }
    setErrors(prev => ({ ...prev, [field]: error }));
    return error;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    validateField(name, value);
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    validateField(name, value);
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    
    const nameError = validateField('name', formData.name);
    const emailError = validateField('email', formData.email);
    const phoneError = validateField('phone', formData.phone);
    const messageError = validateField('message', formData.message);

    if (nameError || emailError || phoneError || messageError) {
      setErrorMsg('Veuillez corriger les erreurs dans le formulaire.');
      setLoading(false);
      return;
    }
    
    try {
      if (tonssbase) {
        const docId = `contact_${Date.now()}_${formData.name.replace(/\s+/g, '_').toLowerCase()}`;
        const { error: tbError } = await tonssbase.from('partnership_contacts').upsert({
          id: docId,
          name: formData.name,
          company: formData.company || '',
          phone: formData.phone,
          email: formData.email,
          message: formData.message,
          submitted_at: new Date().toISOString(),
          source: 'partnership_modal'
        });
        if (tbError) throw tbError;
      }

      // Send email via configured SMTP backend service
      try {
        fetch('/api/send-contact-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        }).catch((err) => console.warn('SMTP notification failed or skipped:', err));
      } catch (e) {
        console.warn('Could not dispatch SMTP email:', e);
      }
      
      setSuccess(true);
      setFormData({
        name: '',
        company: '',
        phone: '',
        email: '',
        message: ''
      });
      setErrors({ name: '', email: '', phone: '', message: '' });
      
      toast('Votre message a été envoyé avec succès !');
      
      setTimeout(() => {
        onClose();
        setSuccess(false);
      }, 3000);
      
    } catch (error: any) {
      console.error('Error submitting form:', error);
      setErrorMsg(error.message || 'Une erreur est survenue lors de l\'envoi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 overflow-y-auto">
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
        onClick={() => !loading && !success && onClose()}
      />
      
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden relative z-10 animate-fade-in-up">
        {/* Close Button */}
        <button 
          onClick={() => !loading && onClose()}
          className="absolute top-4 right-4 p-2 bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 rounded-full transition-colors z-20 focus:outline-none"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center space-y-2 p-6 border-b border-slate-100">
          <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-2xl mx-auto flex items-center justify-center shadow-md overflow-hidden">
            <Mail className="w-6 h-6 stroke-[2.5]" />
          </div>
          <h3 className="text-2xl font-black font-['Cabinet_Grotesk'] text-slate-900">
            Contact Partenariat
          </h3>
          <p className="text-sm text-slate-600">
            Remplissez le formulaire ci-dessous pour nous faire part de votre demande de partenariat.
          </p>
        </div>

        {/* Form Content */}
        <div className="p-6">
          {success ? (
            <div className="text-center space-y-4 py-8">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Message envoyé !</h4>
              <p className="text-sm text-slate-600">
                Nous avons bien reçu votre demande et vous recontacterons dans les plus brefs délais.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">Nom & Prénom :</label>
                  <input
                    type="text"
                    name="name"
                    required
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={`w-full bg-slate-50 border ${errors.name ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-300'} rounded-xl py-2 px-3 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-600`}
                  />
                  {errors.name && <p className="text-[10px] text-red-500 font-bold">{errors.name}</p>}
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">Société :</label>
                  <input
                    type="text"
                    name="company"
                    placeholder="Votre Entreprise"
                    value={formData.company}
                    onChange={handleChange}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl py-2 px-3 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">Email professionnel :</label>
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="contact@societe.com"
                  value={formData.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`w-full bg-slate-50 border ${errors.email ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-300'} rounded-xl py-2 px-3 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-600`}
                />
                {errors.email && <p className="text-[10px] text-red-500 font-bold">{errors.email}</p>}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">Téléphone (+221) :</label>
                <input
                  type="tel"
                  name="phone"
                  required
                  placeholder="77 800 00 00"
                  value={formData.phone}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`w-full bg-slate-50 border ${errors.phone ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-300'} rounded-xl py-2 px-3 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-600`}
                />
                {errors.phone && <p className="text-[10px] text-red-500 font-bold">{errors.phone}</p>}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">Message (Objectifs) :</label>
                <textarea
                  name="message"
                  required
                  rows={3}
                  placeholder="Expliquez-nous brièvement votre besoin de visibilité..."
                  value={formData.message}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`w-full bg-slate-50 border ${errors.message ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-300'} rounded-xl py-2 px-3 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-600 resize-none`}
                />
                {errors.message && <p className="text-[10px] text-red-500 font-bold">{errors.message}</p>}
              </div>

              {errorMsg && (
                <div className="bg-red-50 text-red-600 text-xs font-bold p-3 rounded-lg flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm py-3.5 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Envoi en cours...</span>
                  </>
                ) : (
                  <span>Envoyer la demande</span>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
