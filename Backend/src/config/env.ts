import dotenv from 'dotenv'
import status from 'http-status';
import AppError from '../app/Error/AppError';

dotenv.config();

interface Dotenv {
    DATABASE_URL: string,
    PORT: string,
    BETTER_AUTH_SECRET: string,
    BETTER_AUTH_URL: string,
    FRONTEND_URL?: string,
    BACKEND_URL?: string,
    CLOUDINARY_CLOUD_NAME?: string,
    CLOUDINARY_API_KEY?: string,
    CLOUDINARY_API_SECRET?: string,
}

const LoadEnv = (): Dotenv => {
    const requireEnv = [
        "DATABASE_URL",
        "PORT",
        "BETTER_AUTH_SECRET",
        "BETTER_AUTH_URL",
        "CLOUDINARY_CLOUD_NAME",
        "CLOUDINARY_API_KEY",
        "CLOUDINARY_API_SECRET",

    ]
    requireEnv.forEach((variable) => {
        if (!process.env[variable]) {
            throw new AppError(status.BAD_REQUEST, "Enviroment variable is require!!")
        }
    })

    if (process.env.NODE_ENV === "production" && !process.env.FRONTEND_URL) {
        throw new AppError(status.BAD_REQUEST, "FRONTEND_URL is required in production")
    }

    return {
        DATABASE_URL: process.env.DATABASE_URL as string,
        PORT: process.env.PORT as string,
        BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET as string,
        BETTER_AUTH_URL: process.env.BETTER_AUTH_URL as string,
        FRONTEND_URL: process.env.FRONTEND_URL,
        BACKEND_URL: process.env.BACKEND_URL,
        CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME,
        CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY,
        CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET,
    }
}

export const EnvVars = LoadEnv();