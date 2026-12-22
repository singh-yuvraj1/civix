const { z } = require('zod');

const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(80, 'Name cannot exceed 80 characters')
    .optional(),
  phone: z
    .string()
    .trim()
    .min(7, 'Phone number must be at least 7 digits')
    .max(20, 'Phone number cannot exceed 20 digits')
    .optional(),
  city: z
    .string()
    .trim()
    .min(2, 'City must be at least 2 characters')
    .max(60, 'City cannot exceed 60 characters')
    .optional(),
  address: z
    .string()
    .trim()
    .min(5, 'Address must be at least 5 characters')
    .max(200, 'Address cannot exceed 200 characters')
    .optional()
}).refine((data) => Object.keys(data).length > 0, {
  message: 'At least one field must be provided for update'
});

const updateUserRoleSchema = z.object({
  role: z.enum(['citizen', 'admin', 'department', 'field_worker'], {
    required_error: 'Role is required'
  })
});

const updateUserStatusSchema = z.object({
  isActive: z.boolean({
    required_error: 'isActive status boolean is required'
  })
});

module.exports = {
  updateProfileSchema,
  updateUserRoleSchema,
  updateUserStatusSchema
};
