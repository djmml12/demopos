import express from 'express';
import cors from 'cors';
import categoriesRoutes from './routes/categories.routes.js';
import productsRoutes from './routes/products.routes.js';
import reportsRoutes from './routes/reports.routes.js';
import authRoutes from './routes/auth.routes.js';
import salesRoutes from './routes/sales.routes.js';
import usersRoutes from "./routes/users.routes.js";
import rolesRoutes from "./routes/roles.routes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/categories', categoriesRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/sales', salesRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/roles", rolesRoutes);

export default app;
