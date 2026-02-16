export type UserRole = "Admin" | "Staff";
export type UserStatus = "Active" | "Inactive";

export interface User {
    id: string;
    salutation: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    role: UserRole;
    roleId: string;
    status: UserStatus;
    address: string;
    city: string;
    state: string;
    pincode: string;
    createdAt: string;
}