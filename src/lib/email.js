/**
 * Generates a mailto link with the specified parameters.
 */
export const generateMailtoLink = (to, bcc, subject, body) => {
    const params = new URLSearchParams();
    if (bcc) params.append('bcc', bcc);
    if (subject) params.append('subject', subject);
    if (body) params.append('body', body);

    const toStr = Array.isArray(to) ? to.join(',') : to;
    return `mailto:${toStr}?${params.toString().replace(/\+/g, '%20')}`;
};

/**
 * Pre-formatted email templates.
 */
export const EMAIL_TEMPLATES = {
    INVITE_TEAM: (teamNumber, teamUrl) => ({
        subject: `Important: Your Team (#${teamNumber}) Participation in Open Data Hackathon`,
        body: `Hello Team #${teamNumber},

Welcome to the Open Data Hackathon! We are excited to have you with us.

You can view your team dashboard and member list here:
${teamUrl}

Please use this link to access all team-specific resources during the event.

Best regards,
EIC Club Organizing Team`
    }),

    FEEDBACK_REQUEST: (feedbackUrl) => ({
        subject: "We value your voice! Open Data Hackathon Feedback",
        body: `Dear Participant,

Thank you for being part of the Open Data Hackathon! 

We would love to hear about your experience. Please take a moment to fill out our feedback form:
${feedbackUrl}

Your input helps us improve future events organized by EIC Club.

Best regards,
EIC Club Organizing Team`
    })
};
