/// <reference types="vite/client" />

import type * as React from 'react';

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        alt?: string;
        src?: string;
        poster?: string;
        exposure?: string;
        'shadow-intensity'?: string;
        'shadow-softness'?: string;
        'camera-controls'?: boolean | string;
        'disable-pan'?: boolean | string;
        'camera-target'?: string;
        'camera-orbit'?: string;
        'min-camera-orbit'?: string;
        'max-camera-orbit'?: string;
        'field-of-view'?: string;
        'interaction-prompt'?: string;
        'tone-mapping'?: string;
        'environment-image'?: string;
        'skybox-image'?: string;
        'skybox-height'?: string;
        'auto-rotate'?: boolean | string;
        'rotation-per-second'?: string;
        scale?: string;
        slot?: string;
      };
    }
  }
}

export {};