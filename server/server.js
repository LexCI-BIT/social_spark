const express = require('express');
const cors = require('cors');
const projectRoutes = require('./routes/projects');
const userRoutes = require('./routes/users');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/projects', projectRoutes);
app.use('/api/users', userRoutes);

app.get('/', (req, res) => {
    res.send('Social Spark API is running...');
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
