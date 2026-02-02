import React, { createContext, useContext, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from './AuthContext';
import { UserRole } from '../models/Constants';

const ProjectContext = createContext();

export const ProjectProvider = ({ children }) => {
    const { user } = useAuth();
    const [searchParams, setSearchParams] = useSearchParams();
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    const activeTab = searchParams.get('tab') || (user?.role === UserRole.MANAGER ? 'all' : 'assigned');

    const setActiveTab = (tab) => {
        setSearchParams({ tab });
    };

    useEffect(() => {
        if (user) {
            fetchProjects();
        }
    }, [user]);

    const fetchProjects = async () => {
        setLoading(true);
        const res = await api.getProjects();
        if (res.success) {
            if (user.role === UserRole.MANAGER) {
                setProjects(res.data);
            } else if (user.role === UserRole.VIDEO_EDITOR) {
                setProjects(res.data.filter(p => p.videoEditorId === user.id));
            } else if (user.role === UserRole.THUMBNAIL_EDITOR) {
                // Thumbnail Editor projects are assigned when video is approved
                setProjects(res.data.filter(p => p.thumbnailEditorId === user.id && p.items?.video?.status === 'approved'));
            } else if (user.role === UserRole.CONTENT_EDITOR) {
                // Content Editor projects are assigned when video is approved
                setProjects(res.data.filter(p => p.contentEditorId === user.id && p.items?.video?.status === 'approved'));
            } else {
                setProjects([]);
            }
        }
        setLoading(false);
    };

    return (
        <ProjectContext.Provider value={{
            projects,
            loading,
            activeTab,
            setActiveTab,
            refreshProjects: fetchProjects
        }}>
            {children}
        </ProjectContext.Provider>
    );
};

export const useProjects = () => useContext(ProjectContext);
