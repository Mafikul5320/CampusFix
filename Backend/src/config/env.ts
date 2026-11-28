import dotenv from 'dotenv'
import status from 'http-status';
import AppError from '../app/Error/AppError';

dotenv.config();

interface Dotenv {
    DATABASE_URL: string
    PORT: string
}

const LoadEnv = (): Dotenv => {
    const requireEnv = [
        "DATABASE_URL",
        "PORT",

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
        PORT: process.env.PORT as string

    }
}

export const EnvVars = LoadEnv();