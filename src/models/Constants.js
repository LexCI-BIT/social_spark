export const UserRole = {
    MANAGER: 'manager',
    VIDEO_EDITOR: 'video_editor',
    THUMBNAIL_EDITOR: 'thumbnail_editor',
    CONTENT_EDITOR: 'content_editor'
};

export const ProjectStatus = {
    PENDING: 'pending',     // No submission yet
    REVIEW: 'review',       // Submitted, awaiting manager
    REVISION: 'revision',   // Feedback given
    APPROVED: 'approved',   // All items approved, "Ready to Publish"
    PUBLISHING: 'publishing', // Intermediate state before published
    PUBLISHED: 'published'  // Final step completed
};

export const ItemStatus = {
    AWAITING: 'awaiting',
    REVIEW: 'review',
    APPROVED: 'approved',
    REVISION: 'revision'
};
