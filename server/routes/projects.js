const express = require('express');
const router = express.Router();

// Mock database for projects
let projects = [];

// Get all projects
router.get('/', (req, res) => {
    res.json({ success: true, data: projects });
});

// Create a new project
router.post('/', (req, res) => {
    const newProject = {
        id: Date.now().toString(),
        ...req.body,
        status: 'PENDING',
        createdAt: new Date().toISOString(),
        items: {
            video: { status: 'AWAITING' },
            thumbnail: { status: 'AWAITING' },
            copy: { status: 'AWAITING' }
        }
    };
    projects.unshift(newProject);
    res.status(201).json({ success: true, data: newProject });
});

// Update project item status
router.put('/:id/items/:type', (req, res) => {
    const { id, type } = req.params;
    const { status, feedback, url } = req.body;

    const project = projects.find(p => p.id === id);
    if (!project) return res.status(404).json({ success: false, error: 'Project not found' });

    if (!project.items[type]) project.items[type] = {};

    if (status) project.items[type].status = status;
    if (feedback) project.items[type].feedback = feedback;
    if (url) project.items[type].url = url;

    res.json({ success: true, data: project });
});

// Delete project
router.delete('/:id', (req, res) => {
    projects = projects.filter(p => p.id !== req.params.id);
    res.json({ success: true });
});

module.exports = router;
