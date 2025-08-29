import { z } from "zod";

export const salesPersonSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Invalid email format"),
  
  firstName: z
    .string()
    .min(1, "First name is required")
    .min(2, "First name must be at least 2 characters")
    .max(50, "First name must be less than 50 characters"),
  
  lastName: z
    .string()
    .min(1, "Last name is required")
    .min(2, "Last name must be at least 2 characters")
    .max(50, "Last name must be less than 50 characters"),
  
  role: z
    .string()
    .min(1, "Role is required"),
  
  userNumber: z
    .string()
    .min(1, "User number is required"),
  
  salesRepNumber: z
    .string()
    .min(1, "Sales rep number is required"),
  
  status: z.boolean(),
});

export type SalesPersonFormData = z.infer<typeof salesPersonSchema>;

// Dropdown options
export const roleOptions = [
  { label: "Sales Representative", value: "sales"}
];