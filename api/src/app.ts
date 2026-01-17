import express, { Application } from "express";
import cors from "cors";

import routes from './modules/v1/route-manager.js';

// Import the database connection to trigger it
import "@config/database.js"; // This will automatically connect to the database when the app starts

const app: Application = express();

// Enable CORS
app.use(cors());

// Configure CORS as needed for your environment
// Example:
// const allowedOrigins = ['http://localhost:3000'];
// app.use(cors({
//     origin: allowedOrigins,
//     methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
//     credentials: true,
// }));

// body
app.use(express.text());
app.use(express.urlencoded({ extended: false }));

//Routes
app.use('/api/v1', routes);

export default app;