export interface AdminModel {
  username: string;
  password: string;
  role: "admin";
}

declare global {
  namespace Express {
    interface Request {
      admin?: Pick<AdminModel, "username" | "role">;
    }
  }
}
