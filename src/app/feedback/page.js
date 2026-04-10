'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';

export default function FeedbackPage() {
    const [enabled, setEnabled] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [formData, setFormData] = useState({
        email: '',
        experience_rating: 5,
        organization_rating: 5,
        favorite_part: '',
        added_value: true,
        improvements: '',
        additional_feedback: ''
    });
    const [error, setError] = useState('');

    useEffect(() => {
        async function checkSettings() {
            if (!supabase.isConfigured) {
                setError('قاعدة البيانات غير متصلة. يرجى مراجعة الإعدادات. | Database not connected. Please check settings.');
                setLoading(false);
                return;
            }

            const { data, error } = await supabase
                .from('settings')
                .select('feedback_enabled')
                .single();

            if (error) {
                setError('فشل الاتصال بقاعدة البيانات. | Database connection failed.');
            } else if (data) {
                setEnabled(data.feedback_enabled);
            }
            setLoading(false);
        }
        checkSettings();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');

        const { data: participant, error: pError } = await supabase
            .from('participants')
            .select('id')
            .eq('email', formData.email)
            .single();

        if (pError || !participant) {
            setError('خطأ: لم يتم العثور على بريدك الإلكتروني في قائمة المسجلين. | Error: Email not found in registration list.');
            setSubmitting(false);
            return;
        }

        const { error: fError } = await supabase
            .from('feedback')
            .insert([
                {
                    participant_id: participant.id,
                    experience_rating: parseInt(formData.experience_rating),
                    organization_rating: parseInt(formData.organization_rating),
                    favorite_part: formData.favorite_part,
                    added_value: formData.added_value,
                    improvements: formData.improvements,
                    additional_feedback: formData.additional_feedback
                }
            ]);

        if (fError) {
            setError('حدث خطأ أثناء الإرسال، يرجى المحاولة مرة أخرى. | Error transmitting data, please try again.');
        } else {
            setSubmitted(true);
        }
        setSubmitting(false);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan shadow-[0_0_15px_rgba(6,182,212,0.5)]"></div>
            </div>
        );
    }

    if (!enabled && !error) {
        return (
            <div className="max-w-2xl mx-auto px-6 py-32 text-center font-arabic">
                <div className="glass-card p-16 border-white/5">
                    <h1 className="text-4xl font-black font-heading mb-6 tracking-tight">بوابة الآراء مغلقة</h1>
                    <h2 className="text-xl font-bold mb-10 opacity-60">Feedback is Closed</h2>
                    <p className="text-foreground-muted mb-10 font-tech">
                        النموذج موقوف مؤقتاً من قبل الإدارة، سيتم فتحه لاحقاً. 
                    </p>
                    <Link href="/" className="text-cyan font-heading font-bold hover:glow-text transition-all tracking-widest text-xs uppercase">
                        Return to Home
                    </Link>
                </div>
            </div>
        );
    }

    if (submitted) {
        return (
            <div className="max-w-2xl mx-auto px-6 py-32 text-center font-arabic">
                <div className="glass-card p-16 border-cyan/20">
                    <div className="text-6xl mb-8 animate-bounce">✨</div>
                    <h1 className="text-4xl font-black font-heading mb-6 text-white tracking-tight">شكراً لك!</h1>
                    <h2 className="text-xl font-bold mb-10 opacity-60">Thank You!</h2>
                    <p className="text-cyan/60 font-tech mb-10 uppercase tracking-widest text-sm">
                        تم استلام رأيك بنجاح. نحن نقدر مساهمتك.
                    </p>
                    <button
                        onClick={() => setSubmitted(false)}
                        className="btn-neon !text-xs !py-3 !rounded-xl"
                    >
                        إرسال رأي آخر | Submit Another
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto px-6 py-20 relative font-arabic">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-cyan/5 blur-[120px] pointer-events-none"></div>

            <div className="text-center mb-16 relative">
                <div className="w-12 h-1 bg-cyan mx-auto mb-6 shadow-[0_0_10px_var(--cyan)]"></div>
                <h1 className="text-5xl font-black font-heading mb-4 tracking-tighter italic">بوابة الآراء</h1>
                <h2 className="text-2xl font-bold font-heading text-cyan opacity-80 uppercase tracking-widest">Feedback Portal</h2>
                <p className="text-foreground-muted font-tech italic text-sm tracking-wide opacity-60 mt-4">ساعدنا في تحسين فعالياتنا القادمة | Help us improve future events</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8 glass-card p-10 md:p-14 border-white/5 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none overflow-hidden h-full">
                    {"01".repeat(500)}
                </div>

                {error && (
                    <div className="p-4 bg-red-500/10 text-red-400 rounded-xl text-xs font-tech border border-red-500/20 animate-shake">
                        {error}
                    </div>
                )}

                <div className="space-y-4 text-right">
                    <label className="block text-sm font-bold text-cyan tracking-widest uppercase ml-1">البريد الإلكتروني | EMAIL*</label>
                    <input
                        type="email"
                        required
                        className="w-full px-6 py-4 rounded-2xl border border-white/10 bg-white/5 font-tech focus:border-cyan/50 focus:ring-2 focus:ring-cyan/5 outline-none transition-all placeholder:opacity-20 text-left"
                        placeholder="user@example.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                </div>

                <div className="space-y-4 text-right">
                    <label className="block text-sm font-bold text-cyan tracking-widest uppercase ml-1">تجربتك الإجمالية | OVERALL EXPERIENCE*</label>
                    <div className="flex gap-3">
                        {[1, 2, 3, 4, 5].map((num) => (
                            <button
                                key={num}
                                type="button"
                                onClick={() => setFormData({ ...formData, experience_rating: num })}
                                className={`flex-1 py-4 rounded-xl border font-black font-heading transition-all duration-300 text-sm ${formData.experience_rating === num
                                    ? 'bg-cyan border-cyan text-bg-midnight shadow-[0_0_20px_rgba(6,182,212,0.4)] scale-105'
                                    : 'border-white/10 hover:border-cyan/50 text-white/40'
                                    }`}
                            >
                                {num}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="space-y-4 text-right">
                    <label className="block text-sm font-bold text-cyan tracking-widest uppercase ml-1">تنظيم الفعالية | EVENT ORGANIZATION*</label>
                    <div className="flex gap-3">
                        {[1, 2, 3, 4, 5].map((num) => (
                            <button
                                key={num}
                                type="button"
                                onClick={() => setFormData({ ...formData, organization_rating: num })}
                                className={`flex-1 py-4 rounded-xl border font-black font-heading transition-all duration-300 text-sm ${formData.organization_rating === num
                                    ? 'bg-cyan border-cyan text-bg-midnight shadow-[0_0_20px_rgba(6,182,212,0.4)] scale-105'
                                    : 'border-white/10 hover:border-cyan/50 text-white/40'
                                    }`}
                            >
                                {num}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="space-y-4 text-right">
                    <label className="block text-sm font-bold text-cyan tracking-widest uppercase ml-1">أفضل جزء في الفعالية | FAVORITE PART*</label>
                    <input
                        type="text"
                        required
                        className="w-full px-6 py-4 rounded-2xl border border-white/10 bg-white/5 font-tech focus:border-cyan/50 focus:ring-2 focus:ring-cyan/5 outline-none transition-all placeholder:opacity-20 text-right font-arabic"
                        placeholder="ماذا أعجبك أكثر؟"
                        value={formData.favorite_part}
                        onChange={(e) => setFormData({ ...formData, favorite_part: e.target.value })}
                    />
                </div>

                <div className="space-y-4 text-right">
                    <label className="block text-sm font-bold text-cyan tracking-widest uppercase ml-1">قيمة مضافة لمسارك؟ | ADDED VALUE?*</label>
                    <div className="flex gap-4">
                        <button
                            type="button"
                            onClick={() => setFormData({ ...formData, added_value: true })}
                            className={`flex-1 py-4 rounded-xl border font-bold transition-all ${formData.added_value === true ? 'bg-cyan border-cyan text-bg-midnight' : 'border-white/10 text-white/40'}`}
                        >
                            نعم | Yes
                        </button>
                        <button
                            type="button"
                            onClick={() => setFormData({ ...formData, added_value: false })}
                            className={`flex-1 py-4 rounded-xl border font-bold transition-all ${formData.added_value === false ? 'bg-cyan border-cyan text-bg-midnight' : 'border-white/10 text-white/40'}`}
                        >
                            لا | No
                        </button>
                    </div>
                </div>

                <div className="space-y-4 text-right">
                    <label className="block text-sm font-bold text-cyan tracking-widest uppercase ml-1">مقترحات للتحسين | IMPROVEMENTS*</label>
                    <textarea
                        required
                        rows="4"
                        className="w-full px-6 py-4 rounded-2xl border border-white/10 bg-white/5 font-tech focus:border-cyan/50 focus:ring-2 focus:ring-cyan/5 outline-none transition-all placeholder:opacity-20 resize-none text-right font-arabic"
                        placeholder="ماذا يمكننا أن نحسن في المرة القادمة؟"
                        value={formData.improvements}
                        onChange={(e) => setFormData({ ...formData, improvements: e.target.value })}
                    ></textarea>
                </div>

                <div className="space-y-4 text-right">
                    <label className="block text-sm font-bold text-cyan tracking-widest uppercase ml-1">ملاحظات إضافية | ADDITIONAL FEEDBACK</label>
                    <textarea
                        rows="3"
                        className="w-full px-6 py-4 rounded-2xl border border-white/10 bg-white/5 font-tech focus:border-cyan/50 focus:ring-2 focus:ring-cyan/5 outline-none transition-all placeholder:opacity-20 resize-none text-right font-arabic"
                        placeholder="أي تعليقات أخرى؟"
                        value={formData.additional_feedback}
                        onChange={(e) => setFormData({ ...formData, additional_feedback: e.target.value })}
                    ></textarea>
                </div>

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full btn-neon !py-5 flex items-center justify-center gap-3 group/btn"
                >
                    <span className="group-hover/btn:tracking-[0.2em] transition-all duration-500 font-arabic">
                        {submitting ? 'جاري الإرسال...' : 'إرسال التقييم | Submit Feedback'}
                    </span>
                </button>
            </form>
        </div>
    );
}
