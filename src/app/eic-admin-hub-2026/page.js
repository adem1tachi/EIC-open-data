'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { generateMailtoLink, EMAIL_TEMPLATES } from '@/lib/email';
import { verifyAdminPassword } from '@/app/actions/auth';

export default function AdminDashboard() {
    const [activeTab, setActiveTab] = useState('participants');
    const [participants, setParticipants] = useState([]);
    const [teams, setTeams] = useState([]);
    const [feedback, setFeedback] = useState([]);
    const [settings, setSettings] = useState({ feedback_enabled: false });
    const [loading, setLoading] = useState(true);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [passwordInput, setPasswordInput] = useState('');
    const [isLoggingIn, setIsLoggingIn] = useState(false);
    const [imageFile, setImageFile] = useState(null);
    const [isUploading, setIsUploading] = useState(false);

    // Form State for Manual Add
    const [newParticipant, setNewParticipant] = useState({
        full_name: '', university: 'ESI', specialty: '', email: '', phone: '', team_id: ''
    });
    const [customStartTime, setCustomStartTime] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const [error, setError] = useState('');
    const fetchData = async () => {
        if (!supabase.isConfigured) {
            setError('قاعدة البيانات غير متصلة. | Database not connected.');
            setLoading(false);
            return;
        }

        setLoading(true);
        setError('');
        const { data: pData, error: pError } = await supabase.from('participants').select('*').order('created_at', { ascending: false });
        const { data: tData, error: tError } = await supabase.from('teams').select('*').order('team_number', { ascending: true });
        const { data: fData, error: fError } = await supabase.from('feedback').select('*, participants(full_name)').order('created_at', { ascending: false });
        const { data: sData, error: sError } = await supabase.from('settings').select('*').single();

        if (pError || tError || fError || sError) {
            setError('حدث خطأ أثناء جلب البيانات. | Error fetching database data.');
        }

        if (pData) setParticipants(pData);
        if (tData) setTeams(tData);
        if (fData) setFeedback(fData);
        if (sData) {
            setSettings(sData);
            if (sData.mission_start_time) {
                const date = new Date(sData.mission_start_time);
                const offset = date.getTimezoneOffset() * 60000;
                const localISOTime = new Date(date - offset).toISOString().slice(0, 16);
                setCustomStartTime(localISOTime);
            }
        }
        setLoading(false);
    };

    const toggleFeedback = async () => {
        if (!settings?.id) {
            alert('Settings not loaded | الإعدادات لم يتم تحميلها');
            return;
        }
        const newVal = !settings.feedback_enabled;
        const { error } = await supabase.from('settings').update({ feedback_enabled: newVal }).eq('id', settings.id);
        if (!error) {
            setSettings({ ...settings, feedback_enabled: newVal });
        } else {
            console.error('Update Error:', error);
            alert(`Error: ${error.message} | حدث خطأ: ${error.message}`);
        }
    };

    const handleSetStartTime = async () => {
        if (!customStartTime || !settings?.id) {
            alert('Missing data or not connected | البيانات ناقصة أو لم يتم الاتصال');
            return;
        }

        const targetDate = new Date(customStartTime);
        const { error } = await supabase.from('settings').update({ mission_start_time: targetDate.toISOString() }).eq('id', settings.id);

        if (!error) {
            setSettings({ ...settings, mission_start_time: targetDate.toISOString() });
            alert('Mission Start Time Updated! | تم تحديث وقت بداية المهمة');
        } else {
            console.error('Update Error:', error);
            alert(`Error: ${error.message || 'Unknown error'} | حدث خطأ: ${error.message || 'غير معروف'}`);
        }
    };

    const handleAddParticipant = async (e) => {
        e.preventDefault();
        setError('');
        setIsUploading(true);

        try {
            let profile_image_url = null;

            if (imageFile) {
                const fileExt = imageFile.name.split('.').pop();
                const randomId = Math.random().toString(36).substring(2, 8);
                const safeName = newParticipant.full_name.trim().replace(/\s+/g, '_').toLowerCase();
                const fileName = `${safeName}_${randomId}.${fileExt}`;

                const { data: uploadData, error: uploadError } = await supabase.storage
                    .from('participants')
                    .upload(`avatars/${fileName}`, imageFile);

                if (uploadError) {
                    console.error('Upload Error:', uploadError);
                    alert(`Upload failed: ${uploadError.message} | فشل رفع الصورة`);
                    setIsUploading(false);
                    return;
                }

                const { data: { publicUrl } } = supabase.storage
                    .from('participants')
                    .getPublicUrl(`avatars/${fileName}`);

                profile_image_url = publicUrl;
            }

            const { error } = await supabase.from('participants').insert([{
                ...newParticipant,
                profile_image_url
            }]);

            if (!error) {
                setIsAddModalOpen(false);
                setNewParticipant({ full_name: '', university: 'ESI', specialty: '', email: '', phone: '', team_id: '' });
                setImageFile(null);
                fetchData();
            } else {
                setError(`Failed to save participant: ${error.message}`);
            }
        } catch (err) {
            console.error('Submit Error:', err);
            setError('An unexpected error occurred during registration.');
        } finally {
            setIsUploading(false);
        }
    };

    const updateDriveLink = async (teamId, link) => {
        await supabase.from('teams').update({ drive_link: link }).eq('id', teamId);
        setTeams(teams.map(t => t.id === teamId ? { ...t, drive_link: link } : t));
    };

    const emailAllFeedback = () => {
        const emails = participants.map(p => p.email);
        const template = EMAIL_TEMPLATES.FEEDBACK_REQUEST(`${window.location.origin}/feedback`);
        window.location.href = generateMailtoLink([], emails, template.subject, template.body);
    };

    const sendTeamInvite = (team) => {
        const teamMembers = participants.filter(p => p.team_id === team.id);
        const emails = teamMembers.map(p => p.email);
        const template = EMAIL_TEMPLATES.INVITE_TEAM(team.team_number, `${window.location.origin}/team/${team.id}`);
        window.location.href = generateMailtoLink(emails, null, template.subject, template.body);
    };

    if (!isAuthenticated) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-black p-6">
                <div className="glass-card p-12 max-w-md w-full text-center border-white/5">
                    <div className="w-20 h-20 bg-magenta/10 rounded-3xl flex items-center justify-center mx-auto mb-8 border border-magenta/20 shadow-[0_0_30px_rgba(236,72,153,0.2)]">
                        <span className="text-4xl">🔐</span>
                    </div>
                    <h2 className="text-3xl font-black font-heading mb-4 tracking-tighter">RESTRICTED <span className="text-magenta">ACCESS</span></h2>
                    <p className="text-foreground-muted mb-10 font-tech text-sm uppercase tracking-widest opacity-60">Authentication Required</p>

                    <form onSubmit={async (e) => {
                        e.preventDefault();
                        setIsLoggingIn(true);
                        const result = await verifyAdminPassword(passwordInput);
                        if (result.success) {
                            setIsAuthenticated(true);
                        } else {
                            alert(result.error || 'Access Denied | تم رفض الدخول');
                        }
                        setIsLoggingIn(false);
                    }} className="space-y-6">
                        <input
                            type="password"
                            placeholder="TERMINAL CODE"
                            className="w-full bg-white/5 border border-white/10 px-6 py-4 rounded-2xl outline-none focus:border-magenta transition-all text-center font-tech tracking-[0.5em] text-magenta"
                            value={passwordInput}
                            onChange={(e) => setPasswordInput(e.target.value)}
                            disabled={isLoggingIn}
                            autoFocus
                        />
                        <button
                            type="submit"
                            disabled={isLoggingIn}
                            className={`w-full bg-magenta text-white py-4 rounded-2xl font-black font-heading tracking-widest transition-all uppercase text-xs ${isLoggingIn ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-[0_10px_40px_rgba(236,72,153,0.4)] hover:-translate-y-1'}`}
                        >
                            {isLoggingIn ? 'Decrypting...' : 'Decrypt Access'}
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    if (loading) return <div className="p-24 text-center">Loading Admin Controls...</div>;

    return (
        <div className="max-w-7xl mx-auto px-4 py-12">
            <div className="flex justify-between items-end mb-12">
                <div>
                    <h1 className="text-4xl font-black mb-2">Admin <span className="text-primary italic">Dashboard</span></h1>
                    <p className="text-secondary font-medium">Hackathon Control & Management Hub</p>
                </div>

                <div className="flex gap-4">
                    <div className="flex flex-col md:flex-row gap-4 items-center bg-accent/50 p-4 rounded-3xl border border-white/5 shadow-inner">
                        <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-black uppercase tracking-widest text-secondary opacity-60 px-2">Mission Start Time</label>
                            <input
                                type="datetime-local"
                                value={customStartTime}
                                onChange={(e) => setCustomStartTime(e.target.value)}
                                className="bg-black/20 border border-white/10 px-4 py-2 rounded-xl outline-none focus:border-cyan transition-all font-tech text-xs text-cyan"
                            />
                        </div>
                        <button
                            onClick={handleSetStartTime}
                            className="h-fit mt-auto bg-cyan/10 border border-cyan/20 px-6 py-3 rounded-2xl font-bold hover:bg-cyan/20 transition-all flex items-center gap-2 text-cyan group"
                        >
                            <span className="group-hover:animate-spin">⚙️</span> Update Timer
                        </button>
                    </div>
                    <div className="flex items-center gap-3 bg-accent px-6 py-3 rounded-2xl border border-gray-200 dark:border-gray-800">
                        <span className="text-sm font-bold uppercase tracking-wider">Feedback Form</span>
                        <button
                            onClick={toggleFeedback}
                            className={`w-12 h-6 rounded-full transition-all relative ${settings.feedback_enabled ? 'bg-green-500' : 'bg-gray-400'}`}
                        >
                            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${settings.feedback_enabled ? 'right-1' : 'left-1'}`}></div>
                        </button>
                    </div>
                    <button
                        onClick={emailAllFeedback}
                        className="bg-primary text-white px-6 py-3 rounded-2xl font-bold hover:shadow-lg transition-all"
                    >
                        Email All (BCC)
                    </button>
                </div>
            </div>

            {error && (
                <div className="mb-8 p-6 bg-red-500/10 border border-red-500/20 text-red-500 rounded-3xl flex items-center justify-between">
                    <span className="font-bold">{error}</span>
                    <button onClick={fetchData} className="text-xs underline font-bold uppercase tracking-widest">Retry Connection</button>
                </div>
            )}

            {/* Tabs */}
            <div className="flex gap-2 mb-8 bg-gray-100 dark:bg-gray-900 p-1.5 rounded-2xl w-fit border border-gray-200 dark:border-gray-800">
                {['participants', 'teams', 'feedback'].map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-8 py-3 rounded-xl font-bold capitalize transition-all ${activeTab === tab ? 'bg-white dark:bg-gray-800 shadow-sm text-primary' : 'text-secondary hover:text-foreground'}`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div className="bg-white dark:bg-gray-900/50 rounded-3xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-sm">
                {activeTab === 'participants' && (
                    <div className="p-4">
                        <div className="flex justify-between items-center mb-6 px-4">
                            <h2 className="text-xl font-bold">Participant List ({participants.length})</h2>
                            <button
                                onClick={() => setIsAddModalOpen(true)}
                                className="bg-primary/10 text-primary border border-primary/20 px-6 py-2 rounded-xl font-bold hover:bg-primary/20 transition-all"
                            >
                                + Manual Add
                            </button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b border-gray-100 dark:border-gray-800 text-secondary text-sm uppercase tracking-wider">
                                        <th className="px-6 py-4 font-black">Name</th>
                                        <th className="px-6 py-4 font-black">University</th>
                                        <th className="px-6 py-4 font-black">Email</th>
                                        <th className="px-6 py-4 font-black">Team</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50 dark:divide-gray-800/50">
                                    {participants.map(p => (
                                        <tr key={p.id} className="hover:bg-accent/30 transition-colors">
                                            <td className="px-6 py-4 font-medium">{p.full_name}</td>
                                            <td className="px-6 py-4 text-secondary">{p.university}</td>
                                            <td className="px-6 py-4 text-xs text-secondary">{p.email}</td>
                                            <td className="px-6 py-4 text-primary font-bold">Team {teams.find(t => t.id === p.team_id)?.team_number || '-'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {activeTab === 'teams' && (
                    <div className="p-4">
                        <h2 className="text-xl font-bold mb-6 px-4">Team Coordination</h2>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b border-gray-100 dark:border-gray-800 text-secondary text-sm uppercase tracking-wider">
                                        <th className="px-6 py-4 font-black">Team</th>
                                        <th className="px-6 py-4 font-black">Drive Link</th>
                                        <th className="px-6 py-4 font-black">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50 dark:divide-gray-800/50">
                                    {teams.map(t => (
                                        <tr key={t.id} className="hover:bg-accent/30 transition-colors">
                                            <td className="px-6 py-4 font-black">#{t.team_number}</td>
                                            <td className="px-6 py-4">
                                                <input
                                                    type="text"
                                                    defaultValue={t.drive_link}
                                                    onBlur={(e) => updateDriveLink(t.id, e.target.value)}
                                                    placeholder="Paste Google Drive Link"
                                                    className="w-full max-w-xs px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-transparent text-xs outline-none focus:border-primary"
                                                />
                                            </td>
                                            <td className="px-6 py-4">
                                                <button
                                                    onClick={() => sendTeamInvite(t)}
                                                    className="text-xs bg-accent hover:bg-primary hover:text-white px-4 py-2 rounded-lg font-bold transition-all border border-gray-200 dark:border-gray-700"
                                                >
                                                    Send Invite
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {activeTab === 'feedback' && (
                    <div className="p-4">
                        <h2 className="text-xl font-bold mb-6 px-4">Feedback Submissions ({feedback.length})</h2>
                        <div className="grid gap-6 px-4">
                            {feedback.map(f => (
                                <div key={f.id} className="p-8 bg-accent/50 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm">
                                    <div className="flex justify-between items-start mb-6">
                                        <div>
                                            <span className="font-bold text-lg block">{f.participants?.full_name || 'Anonymous'}</span>
                                            <span className="text-[10px] text-gray-400 uppercase tracking-widest">Submitted: {new Date(f.created_at).toLocaleString()}</span>
                                        </div>
                                        <div className="flex flex-col items-end gap-2 text-right">
                                            <div className="flex items-center gap-4">
                                                <span className="text-[10px] font-bold uppercase tracking-tighter text-secondary">Experience:</span>
                                                <div className="flex gap-0.5">
                                                    {[...Array(5)].map((_, i) => (
                                                        <span key={i} className={`text-sm ${i < f.experience_rating ? 'text-yellow-400' : 'text-gray-300 opacity-30'}`}>★</span>
                                                    ))}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <span className="text-[10px] font-bold uppercase tracking-tighter text-secondary">Organization:</span>
                                                <div className="flex gap-0.5">
                                                    {[...Array(5)].map((_, i) => (
                                                        <span key={i} className={`text-sm ${i < f.organization_rating ? 'text-yellow-400' : 'text-gray-300 opacity-30'}`}>★</span>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-6">
                                        <div className="space-y-4">
                                            <div>
                                                <h4 className="text-[10px] font-black uppercase text-primary mb-1 tracking-widest">Favorite Part</h4>
                                                <p className="text-sm border-l-2 border-primary/20 pl-4 py-1 italic">"{f.favorite_part}"</p>
                                            </div>
                                            <div>
                                                <h4 className="text-[10px] font-black uppercase text-primary mb-1 tracking-widest">Added Value?</h4>
                                                <span className={`text-xs font-bold px-3 py-1 rounded-full ${f.added_value ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                                                    {f.added_value ? 'Yes, Valuable' : 'No Value Added'}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <div>
                                                <h4 className="text-[10px] font-black uppercase text-primary mb-1 tracking-widest">Improvements Needed</h4>
                                                <p className="text-sm border-l-2 border-primary/20 pl-4 py-1 italic">"{f.improvements}"</p>
                                            </div>
                                            {f.additional_feedback && (
                                                <div>
                                                    <h4 className="text-[10px] font-black uppercase text-secondary mb-1 tracking-widest">Additional Comments</h4>
                                                    <p className="text-sm opacity-60">"{f.additional_feedback}"</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {feedback.length === 0 && <p className="text-center py-12 text-secondary italic">No feedback received yet.</p>}
                        </div>
                    </div>
                )}
            </div>

            {/* Manual Add Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 glass">
                    <div className="bg-white dark:bg-gray-900 w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-gray-100 dark:border-gray-800">
                        <div className="p-8">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-2xl font-bold">Add Participant</h3>
                                <button onClick={() => setIsAddModalOpen(false)} className="text-secondary font-bold">✕</button>
                            </div>
                            <form onSubmit={handleAddParticipant} className="space-y-4">
                                <input
                                    required placeholder="Full Name"
                                    className="w-full px-4 py-3 rounded-xl border border-gray-100 dark:border-gray-800 bg-accent/30 outline-none focus:border-primary"
                                    onChange={e => setNewParticipant({ ...newParticipant, full_name: e.target.value })}
                                />
                                <div className="grid grid-cols-2 gap-4">
                                    <select
                                        className="px-4 py-3 rounded-xl border border-gray-100 dark:border-gray-800 bg-accent/30 outline-none focus:border-primary"
                                        onChange={e => setNewParticipant({ ...newParticipant, university: e.target.value })}
                                    >
                                        <option value="ESI">ESI</option>
                                        <option value="ENSSEA">ENSSEA</option>
                                        <option value="ENSIA">ENSIA</option>
                                        <option value="NHSM">NHSM</option>
                                    </select>
                                    <input
                                        required placeholder="Specialty"
                                        className="px-4 py-3 rounded-xl border border-gray-100 dark:border-gray-800 bg-accent/30 outline-none focus:border-primary"
                                        onChange={e => setNewParticipant({ ...newParticipant, specialty: e.target.value })}
                                    />
                                </div>
                                <input
                                    required type="email" placeholder="Email Address"
                                    className="w-full px-4 py-3 rounded-xl border border-gray-100 dark:border-gray-800 bg-accent/30 outline-none focus:border-primary"
                                    onChange={e => setNewParticipant({ ...newParticipant, email: e.target.value })}
                                />
                                <input
                                    placeholder="Phone Number"
                                    className="w-full px-4 py-3 rounded-xl border border-gray-100 dark:border-gray-800 bg-accent/30 outline-none focus:border-primary"
                                    onChange={e => setNewParticipant({ ...newParticipant, phone: e.target.value })}
                                />
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-secondary opacity-60 px-2">Profile Image (Optional)</label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="w-full px-4 py-2 text-xs rounded-xl border border-gray-100 dark:border-gray-800 bg-accent/30 outline-none focus:border-primary file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[10px] file:font-bold file:uppercase file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
                                        onChange={e => setImageFile(e.target.files[0])}
                                    />
                                </div>
                                <select
                                    className="w-full px-4 py-3 rounded-xl border border-gray-100 dark:border-gray-800 bg-accent/30 outline-none focus:border-primary"
                                    onChange={e => setNewParticipant({ ...newParticipant, team_id: e.target.value })}
                                >
                                    <option value="">No Team Assigned</option>
                                    {teams.map(t => (
                                        <option key={t.id} value={t.id}>Team #{t.team_number}</option>
                                    ))}
                                </select>
                                <button
                                    type="submit"
                                    disabled={isUploading}
                                    className={`w-full bg-primary text-white py-4 rounded-xl font-bold shadow-lg shadow-primary/20 transition-all ${isUploading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-primary/90 hover:shadow-primary/40'}`}
                                >
                                    {isUploading ? 'Registering...' : 'Register Participant'}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
