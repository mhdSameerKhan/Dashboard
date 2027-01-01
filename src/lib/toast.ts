import { Toast } from '@base-ui/react/toast';
import { getErrorMessage } from './errors';

export const toastManager = Toast.createToastManager();

export const toast = {
  success: (title: string) => toastManager.add({ type: 'success', title }),
  error: (error: unknown) =>
    toastManager.add({ type: 'error', title: getErrorMessage(error), priority: 'high' }),
};
