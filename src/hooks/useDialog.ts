import { useState } from 'react';

/**
 * The state of a dialog that can be about one item. The item stays in place while the dialog
 * closes, so its content does not change during the closing animation.
 */
export function useDialog<T = undefined>() {
  const [state, setState] = useState<{ open: boolean; item?: T }>({ open: false });

  return {
    ...state,
    show: (item?: T) => setState({ open: true, item }),
    onOpenChange: (open: boolean) => setState((current) => ({ ...current, open })),
  };
}
