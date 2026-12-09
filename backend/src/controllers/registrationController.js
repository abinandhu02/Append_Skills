import { createRegistration } from '../services/registrationService.js';

export async function register(req, res, next) {
  try {
    const saved = await createRegistration(req.body);
    res.status(201).json({
      success: true,
      id: saved.id,
      message: 'Details collected, we will contact you shortly...',
    });
  } catch (err) {
    next(err);
  }
}
