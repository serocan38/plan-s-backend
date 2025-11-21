import userService from '../services/userService';

export async function initDatabase() {
  try {
    const adminEmail = 'admin@plansat.com';
    const existingAdmin = await userService.getUserByEmail(adminEmail);

    if (!existingAdmin) {
      await userService.createUser(adminEmail, 'admin123', 'admin');
    }
  } catch (error) {
    throw error;
  }
}
