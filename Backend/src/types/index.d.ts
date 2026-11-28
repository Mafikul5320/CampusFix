import { IJwtPayload } from "../app/shared/jwt";

declare global {
    namespace Express {
        interface Request {
            user?: IJwtPayload;
        }
    }
}
