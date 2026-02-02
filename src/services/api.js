import { ProjectStatus, ItemStatus, UserRole } from '../models/Constants';
import { localDb } from './localDb';

// Mock Users
const USERS = [
    { id: '1', name: 'Manager Mike', email: 'manager@example.com', role: UserRole.MANAGER },
    { id: '2', name: 'Bob Video', email: 'video@example.com', role: UserRole.VIDEO_EDITOR },
    { id: '3', name: 'Alice Thumb', email: 'thumb@example.com', role: UserRole.THUMBNAIL_EDITOR },
    { id: '4', name: 'Charlie Content', email: 'content@example.com', role: UserRole.CONTENT_EDITOR }
];

const DB_KEY = 'social_spark_db';

const getDb = () => {
    const stored = localStorage.getItem(DB_KEY);
    return stored ? JSON.parse(stored) : { auth: {}, projects: [] };
};

const saveDb = (db) => {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
};

export const api = {
    getDb,
    saveDb,

    saveAuthToken: (tokenData) => {
        const db = getDb();
        if (!db.auth) db.auth = {};
        db.auth.youtube = tokenData;
        saveDb(db);
    },

    clearAuthToken: () => {
        const db = getDb();
        if (db.auth && db.auth.youtube) {
            delete db.auth.youtube;
            saveDb(db);
        }
    },

    getUsers: async () => {
        await new Promise(r => setTimeout(r, 500));
        return { success: true, data: USERS };
    },

    login: async (email) => {
        await new Promise(r => setTimeout(r, 500));
        let user = USERS.find(u => u.email === email);
        if (!user) {
            if (email.includes('manager')) user = USERS[0];
            else if (email.includes('video')) user = USERS[1];
            else if (email.includes('thumb')) user = USERS[2];
            else if (email.includes('content')) user = USERS[3];
        }
        if (user) {
            return { success: true, data: user };
        }
        return { success: false, error: 'User not found' };
    },

    getProjects: async () => {
        await new Promise(r => setTimeout(r, 500));
        const db = getDb();
        const projects = db.projects || [];

        // Resolve IndexedDB references
        const resolvedProjects = await Promise.all(projects.map(async (p) => {
            const pCopy = { ...p };
            if (pCopy.items) {
                pCopy.items = { ...pCopy.items };
                for (const type of ['video', 'thumbnail', 'copy']) {
                    if (pCopy.items[type] && pCopy.items[type].url) {
                        const url = pCopy.items[type].url;
                        if (typeof url === 'string' && url.startsWith('indexeddb://')) {
                            const key = url.replace('indexeddb://', '');
                            try {
                                const blobOrData = await localDb.getFile(key);
                                if (blobOrData) {
                                    pCopy.items[type] = { ...pCopy.items[type], url: blobOrData };
                                }
                            } catch (e) {
                                console.error("Failed to load file from DB", e);
                            }
                        }
                    }
                }
            }
            return pCopy;
        }));
        return { success: true, data: resolvedProjects };
    },

    createProject: async (projectData) => {
        await new Promise(r => setTimeout(r, 500));
        const db = getDb();
        const newProject = {
            id: Date.now().toString(),
            ...projectData,
            status: ProjectStatus.PENDING,
            createdAt: new Date().toISOString(),
            videoEditorId: projectData.videoEditorId,
            thumbnailEditorId: projectData.thumbnailEditorId,
            contentEditorId: projectData.contentEditorId,
            items: {
                video: { status: ItemStatus.AWAITING },
                thumbnail: { status: ItemStatus.AWAITING },
                copy: { status: ItemStatus.AWAITING }
            },
            youtube: { videoId: null, url: null }
        };
        if (!db.projects) db.projects = [];
        db.projects.unshift(newProject);
        saveDb(db);
        return { success: true, data: newProject };
    },

    deleteProject: async (id) => {
        await new Promise(r => setTimeout(r, 500));
        const db = getDb();
        if (db.projects) {
            db.projects = db.projects.filter(p => p.id !== id);
            saveDb(db);
        }
        return { success: true };
    },

    submitItem: async (projectId, type, data) => {
        await new Promise(r => setTimeout(r, 800));
        const db = getDb();
        if (!db.projects) db.projects = [];
        const index = db.projects.findIndex(p => p.id === projectId);

        if (index !== -1) {
            const project = db.projects[index];
            let storedUrl = data.url;

            if (data.url && data.url.length > 100000) {
                try {
                    const fileKey = `file_${projectId}_${type}_${Date.now()}`;
                    await localDb.setFile(fileKey, data.url);
                    storedUrl = `indexeddb://${fileKey}`;
                } catch (e) {
                    console.error("Failed to store in IndexedDB", e);
                }
            }

            if (!project.items) project.items = {};
            project.items[type] = {
                ...project.items[type],
                ...data,
                url: storedUrl,
                status: ItemStatus.REVIEW,
                version: (project.items[type]?.version || 0) + 1
            };

            if (project.status === ProjectStatus.PENDING) {
                project.status = ProjectStatus.REVIEW;
            }

            saveDb(db);
            return { success: true };
        }
        return { success: false, error: 'Project not found' };
    },

    updateItemStatus: async (projectId, type, status, feedback) => {
        await new Promise(r => setTimeout(r, 500));
        const db = getDb();
        if (!db.projects) db.projects = [];
        const index = db.projects.findIndex(p => p.id === projectId);

        if (index !== -1) {
            const project = db.projects[index];
            if (!project.items) project.items = {};
            if (!project.items[type]) project.items[type] = {};

            project.items[type].status = status;
            if (feedback) {
                project.items[type].feedback = feedback;
            }

            const types = ['video', 'thumbnail', 'copy'];
            const allApproved = types.every(t => project.items[t]?.status === ItemStatus.APPROVED);

            if (allApproved) {
                project.status = ProjectStatus.APPROVED;
            }

            saveDb(db);
            return { success: true };
        }
        return { success: false, error: 'Project not found' };
    },

    publishProject: async (projectId) => {
        const db = getDb();

        // 1. Check Auth
        if (!db.auth?.youtube?.accessToken) {
            return { success: false, error: 'YouTube not connected' };
        }

        const token = db.auth.youtube.accessToken;
        const projectIndex = db.projects.findIndex(p => p.id === projectId);
        if (projectIndex === -1) return { success: false, error: 'Project not found' };

        const project = db.projects[projectIndex];

        // 2. Prepare Data
        if (!project.items?.video?.url || !project.items?.copy?.content) {
            return { success: false, error: 'Missing video or title/description' };
        }

        // Update status to PUBLISHING
        project.status = ProjectStatus.PUBLISHING; // Assuming this status exists or we map to it
        saveDb(db);

        try {
            // 2.5 Delete existing video if republishing
            if (project.youtube?.videoId) {
                console.log("Republishing: Deleting old video", project.youtube.videoId);
                try {
                    await fetch(`https://www.googleapis.com/youtube/v3/videos?id=${project.youtube.videoId}`, {
                        method: 'DELETE',
                        headers: {
                            'Authorization': `Bearer ${token}`
                        }
                    });
                    // We don't throw here if delete fails (e.g. already deleted on YT), just proceed
                } catch (e) {
                    console.warn("Failed to delete old video", e);
                }
            }

            // 3. Resolve Video Blob
            let videoBlob = null;
            const videoUrl = project.items.video.url;
            if (typeof videoUrl === 'string' && videoUrl.startsWith('indexeddb://')) {
                const key = videoUrl.replace('indexeddb://', '');
                const base64 = await localDb.getFile(key);
                // Convert Base64 to Blob
                const res = await fetch(base64);
                videoBlob = await res.blob();
            } else {
                const res = await fetch(videoUrl);
                videoBlob = await res.blob();
            }

            // 4. Initial Resumable Upload Request
            const metadata = {
                snippet: {
                    title: project.items?.copy?.title || project.title,
                    description: project.items.copy.content,
                    categoryId: '22' // People & Blogs
                },
                status: {
                    privacyStatus: 'public' // or private for testing
                }
            };

            const initRes = await fetch('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                    'X-Upload-Content-Length': videoBlob.size
                },
                body: JSON.stringify(metadata)
            });

            if (!initRes.ok) throw new Error('Failed to initiate upload');

            const uploadUrl = initRes.headers.get('Location');

            // 5. Upload Video Bytes
            const uploadRes = await fetch(uploadUrl, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'video/mp4'
                },
                body: videoBlob
            });

            if (!uploadRes.ok) throw new Error('Video upload failed');
            const videoData = await uploadRes.json();
            const videoId = videoData.id;

            // 6. Upload Thumbnail (Optional but requested)
            let thumbnailWarning = null;
            if (project.items.thumbnail?.url && videoId) {
                try {
                    let thumbBlob = null;
                    const thumbUrl = project.items.thumbnail.url;
                    if (typeof thumbUrl === 'string' && thumbUrl.startsWith('indexeddb://')) {
                        const tKey = thumbUrl.replace('indexeddb://', '');
                        const tBase64 = await localDb.getFile(tKey);
                        const tRes = await fetch(tBase64);
                        thumbBlob = await tRes.blob();
                    } else {
                        const tRes = await fetch(thumbUrl);
                        thumbBlob = await tRes.blob();
                    }

                    const thumbRes = await fetch(`https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${videoId}&uploadType=media`, {
                        method: 'POST',
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': thumbBlob.type
                        },
                        body: thumbBlob
                    });

                    if (!thumbRes.ok) {
                        const errorData = await thumbRes.json();
                        if (thumbRes.status === 403) {
                            console.warn('Thumbnail permission denied (403). Account verification needed.');
                            thumbnailWarning = 'Video published, but thumbnail failed (Account verification needed at youtube.com/verify).';
                        } else {
                            console.warn('Thumbnail upload failed', errorData);
                            thumbnailWarning = 'Video published, but thumbnail upload failed.';
                        }
                    }
                } catch (e) {
                    console.error('Thumbnail upload error', e);
                    thumbnailWarning = 'Video published, but thumbnail upload failed.';
                }
            }

            // 7. Success
            project.status = ProjectStatus.PUBLISHED;
            project.youtube = {
                videoId: videoId,
                url: `https://youtube.com/watch?v=${videoId}`
            };
            saveDb(getDb());

            // Re-save modified db
            const finalDb = getDb();
            finalDb.projects[projectIndex] = project;
            saveDb(finalDb);

            return { success: true, data: project, warning: thumbnailWarning };

        } catch (error) {
            console.error(error);
            project.status = 'failed'; // Or back to APPROVED?
            saveDb(db);
            return { success: false, error: error.message };
        }
    }
};
