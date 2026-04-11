'use client';

import { useState, useEffect, use } from 'react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';

export default function TeamPage({ params }) {
    const { id } = use(params);
    const [team, setTeam] = useState(null);
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);

    const [error, setError] = useState('');
    useEffect(() => {
        async function fetchTeamData() {
            if (!supabase.isConfigured) {
                setError('قاعدة البيانات غير متصلة. | Database not connected.');
                setLoading(false);
                return;
            }

            // Fetch team details
            const { data: teamData, error: teamError } = await supabase
                .from('teams')
                .select('*')
                .eq('id', id)
                .single();

            if (teamError) {
                setError('فشل الاتصال بقاعدة البيانات. | Database connection failed.');
            } else if (teamData) {
                setTeam(teamData);

                // Fetch members
                const { data: membersData, error: membersError } = await supabase
                    .from('participants')
                    .select('*')
                    .eq('team_id', id);

                if (membersData) {
                    setMembers(membersData);
                }
            }
            setLoading(false);
        }
        if (id) fetchTeamData();
    }, [id]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (!team) {
        return (
            <div className="max-w-2xl mx-auto px-4 py-32 text-center">
                <h1 className="text-3xl font-bold mb-4">Team Not Found</h1>
                <p className="text-secondary mb-8">The team you are looking for does not exist or has been removed.</p>
                <Link href="/" className="bg-primary text-white px-8 py-3 rounded-xl font-semibold hover:bg-primary/90 transition-all">
                    Go back Home
                </Link>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            {/* Permanent Photo Notice */}
            <div className="mb-8 p-5 md:p-6 glass-card border-cyan/20 rounded-2xl flex items-start gap-4 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-cyan/5 to-magenta/5 pointer-events-none"></div>
                <div className="text-3xl md:text-4xl flex-shrink-0 relative z-10">📸</div>
                <div className="relative z-10">
                    <p className="text-sm md:text-base font-bold text-cyan font-heading tracking-wide mb-1">
                        TEAM PHOTOS COMING SOON
                    </p>
                    <p className="text-xs md:text-sm text-foreground-muted font-tech leading-relaxed">
                        You will find your team photos on this page after the event ends. Please come back and check! 😁
                    </p>
                </div>
            </div>

            {error && (
                <div className="mb-12 p-6 bg-red-500/10 border border-red-500/20 text-red-500 rounded-3xl text-center font-bold animate-shake">
                    {error}
                </div>
            )}
            <div className="flex flex-col md:flex-row justify-between items-center mb-16 gap-8 text-white/100">
                <div className="text-center md:text-left">
                    <h1 className="text-5xl font-black mb-2 flex items-center gap-4">
                        Team <span className="text-primary italic">#{team.team_number}</span>
                    </h1>
                    <p className="text-secondary">Official Participants of Open Data Hackathon</p>
                </div>

                {team.drive_link && (
                    <a
                        href={team.drive_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-primary text-white px-10 py-5 rounded-2xl font-bold hover:bg-primary/90 transition-all shadow-xl shadow-primary/20 flex items-center gap-3 hover:scale-105"
                    >
                        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M19 13H13V19H11V13H5V11H11V5H13V11H19V13Z" />
                        </svg>
                        View Team Gallery
                    </a>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-white/100">
                {members.map((member) => (
                    <div key={member.id} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl overflow-hidden hover:shadow-xl transition-all group flex flex-row md:flex-col items-center p-4 md:p-0">
                        {/* Image Section */}
                        <div className="w-24 h-24 md:w-full md:h-48 shrink-0 rounded-2xl md:rounded-none overflow-hidden bg-gray-100 dark:bg-gray-800 relative">
                            {member.profile_image_url ? (
                                <img
                                    src={member.profile_image_url}
                                    alt={member.full_name}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-primary/30">
                                    {member.full_name.charAt(0)}
                                </div>
                            )}
                            {/* Desktop-only overlay/accent */}
                            <div className="hidden md:block absolute inset-0 bg-primary/5 group-hover:bg-primary/0 transition-colors"></div>
                        </div>

                        {/* Content Section */}
                        <div className="flex-1 md:w-full p-4 md:p-8 md:text-center">
                            <h2 className="text-lg md:text-2xl font-bold mb-1 leading-tight">{member.full_name}</h2>
                            <div className="text-primary text-[10px] md:text-sm font-bold mb-3 md:mb-4 uppercase tracking-wider">{member.university} — {member.specialty}</div>
                            <a href={`mailto:${member.email}`} className="text-secondary hover:text-primary transition-colors text-xs md:text-sm break-all font-medium opacity-80">
                                {member.email}
                            </a>
                        </div>
                    </div>
                ))}
            </div>

            {members.length === 0 && (
                <div className="text-center py-24 bg-accent rounded-3xl border border-dashed border-gray-300 dark:border-gray-700">
                    <p className="text-secondary italic">No members found for this team yet.</p>
                </div>
            )}
        </div>
    );
}
