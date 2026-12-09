import { toast } from 'sonner';

/**
 * Centralised toast API. Every toast gets a stable id so identical messages
 * (e.g. repeated failed requests) replace each other instead of stacking.
 */
const idFor = (kind: string, message: string) => `${kind}:${message}`;

export const notify = {
  success: (message: string) => toast.success(message, { id: idFor('success', message) }),
  error: (message = 'Something went wrong') =>
    toast.error(message, { id: idFor('error', message) }),
  warning: (message: string) => toast.warning(message, { id: idFor('warning', message) }),
  info: (message: string) => toast.info(message, { id: idFor('info', message) }),
};
